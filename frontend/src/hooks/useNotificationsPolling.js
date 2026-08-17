import { useRef, useCallback, useEffect, useState } from 'react'

export function useNotificationSound(options = {}) {
  const { volume = 0.3, frequency = 800, duration = 150 } = options
  const audioContextRef = useRef(null)
  const lastPlayRef = useRef(0)
  const [userInteracted, setUserInteracted] = useState(false)
  const timeoutRef = useRef(null)

  useEffect(() => {
    const handleInteraction = () => {
      setUserInteracted(true)
      document.removeEventListener('click', handleInteraction)
      document.removeEventListener('keydown', handleInteraction)
    }

    document.addEventListener('click', handleInteraction, { once: true })
    document.addEventListener('keydown', handleInteraction, { once: true })

    return () => {
      document.removeEventListener('click', handleInteraction)
      document.removeEventListener('keydown', handleInteraction)
      if (timeoutRef.current) clearTimeout(timeoutRef.current)
    }
  }, [])

  const getAudioContext = useCallback(() => {
    if (!audioContextRef.current) {
      try {
        audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)()
      } catch {
        return null
      }
    }
    return audioContextRef.current
  }, [])

  const playTingTung = useCallback(() => {
    if (!userInteracted) return false

    const now = Date.now()
    if (now - lastPlayRef.current < 800) return false
    lastPlayRef.current = now

    const ctx = getAudioContext()
    if (!ctx) return false

    if (ctx.state === 'suspended') {
      ctx.resume()
    }

    try {
      const oscillator1 = ctx.createOscillator()
      const oscillator2 = ctx.createOscillator()
      const gainNode = ctx.createGain()

      oscillator1.type = 'sine'
      oscillator1.frequency.setValueAtTime(frequency, ctx.currentTime)
      oscillator2.type = 'sine'
      oscillator2.frequency.setValueAtTime(frequency * 1.5, ctx.currentTime)

      gainNode.gain.setValueAtTime(0, ctx.currentTime)
      gainNode.gain.linearRampToValueAtTime(volume, ctx.currentTime + 0.01)
      gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration / 1000)

      oscillator1.connect(gainNode)
      oscillator2.connect(gainNode)
      gainNode.connect(ctx.destination)

      oscillator1.start(ctx.currentTime)
      oscillator2.start(ctx.currentTime + 0.08)
      oscillator1.stop(ctx.currentTime + duration / 1000)
      oscillator2.stop(ctx.currentTime + duration / 1000 + 0.1)

      return true
    } catch {
      return false
    }
  }, [userInteracted, volume, frequency, duration, getAudioContext])

  return { playSound: playTingTung, userInteracted }
}

export function useNotificationsPolling(options = {}) {
  const {
    pollInterval = 30000,
    onNewNotifications,
    soundEnabled = true,
    soundOptions = {},
  } = options

  const [notifications, setNotifications] = useState([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [isLoading, setIsLoading] = useState(true)
  const previousIdsRef = useRef(new Set())
  const { playSound } = useNotificationSound(soundOptions)

  const fetchNotifications = useCallback(async () => {
    try {
      const token = localStorage.getItem('token')
      if (!token) return []

      const res = await fetch('/api/notifications', {
        headers: {
          'Accept': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      })

      if (!res.ok) throw new Error('Failed to fetch')
      const data = await res.json()
      return data.data || data || []
    } catch {
      return []
    }
  }, [])

  const loadNotifications = useCallback(async () => {
    setIsLoading(true)
    const list = await fetchNotifications()
    list.forEach((n) => previousIdsRef.current.add(n.id))
    setNotifications(list)
    setUnreadCount(list.filter((n) => !n.read_at).length)
    setIsLoading(false)
    return list
  }, [fetchNotifications])

  useEffect(() => {
    loadNotifications()
  }, [loadNotifications])

  useEffect(() => {
    if (!pollInterval) return

    const interval = setInterval(async () => {
      const list = await fetchNotifications()
      const prevIds = previousIdsRef.current
      const newNotifications = list.filter((n) => !prevIds.has(n.id))

      if (newNotifications.length > 0) {
        newNotifications.forEach((n) => prevIds.add(n.id))
        if (soundEnabled) playSound()
        if (onNewNotifications) onNewNotifications(newNotifications)
      }

      setNotifications(list)
      setUnreadCount(list.filter((n) => !n.read_at).length)
    }, pollInterval)

    return () => clearInterval(interval)
  }, [pollInterval, fetchNotifications, soundEnabled, playSound, onNewNotifications])

  const markAsRead = useCallback(async (id) => {
    try {
      const token = localStorage.getItem('token')
      await fetch(`/api/notifications/${id}/read`, {
        method: 'PUT',
        headers: {
          'Accept': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      })
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, read_at: n.read_at || new Date().toISOString() } : n))
      )
      setUnreadCount((prev) => Math.max(0, prev - 1))
    } catch {
    }
  }, [])

  const markAllAsRead = useCallback(async () => {
    try {
      const token = localStorage.getItem('token')
      await fetch('/api/notifications/read-all', {
        method: 'PUT',
        headers: {
          'Accept': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      })
      setNotifications((prev) =>
        prev.map((n) => ({ ...n, read_at: n.read_at || new Date().toISOString() }))
      )
      setUnreadCount(0)
    } catch {
    }
  }, [])

  return {
    notifications,
    unreadCount,
    isLoading,
    markAsRead,
    markAllAsRead,
    refresh: loadNotifications,
  }
}
