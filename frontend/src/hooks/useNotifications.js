import { useRef, useCallback, useEffect, useState } from 'react'

const SOUND_URL = '/sounds/notification.mp3'

export function useNotificationSound() {
  const audioRef = useRef(null)
  const lastPlayRef = useRef(0)
  const [userInteracted, setUserInteracted] = useState(false)

  useEffect(() => {
    audioRef.current = new Audio(SOUND_URL)
    audioRef.current.preload = 'auto'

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
      if (audioRef.current) {
        audioRef.current.pause()
        audioRef.current = null
      }
    }
  }, [])

  const playSound = useCallback(() => {
    if (!userInteracted || !audioRef.current) return

    const now = Date.now()
    if (now - lastPlayRef.current < 1000) return
    lastPlayRef.current = now

    try {
      audioRef.current.currentTime = 0
      audioRef.current.play().catch(() => {})
    } catch {}
  }, [userInteracted])

  return { playSound, userInteracted }
}

export function useNotifications(options = {}) {
  const {
    pollInterval = 30000,
    onNewNotification,
    soundEnabled = true,
  } = options

  const [notifications, setNotifications] = useState([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [isLoading, setIsLoading] = useState(false)
  const previousIdsRef = useRef(new Set())
  const { playSound } = useNotificationSound()

  const fetchNotifications = useCallback(async () => {
    try {
      const res = await fetch('/api/notifications', {
        headers: {
          'Accept': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      })
      if (!res.ok) throw new Error('Failed to fetch')
      const data = await res.json()
      const list = data.data || data || []
      setNotifications(list)
      setUnreadCount(list.filter((n) => !n.read_at).length)
      return list
    } catch {
      return []
    }
  }, [])

  const loadNotifications = useCallback(async () => {
    setIsLoading(true)
    const list = await fetchNotifications()
    list.forEach((n) => previousIdsRef.current.add(n.id))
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
      const newNotifications = list.filter((n) => !previousIdsRef.current.has(n.id))

      if (newNotifications.length > 0) {
        newNotifications.forEach((n) => previousIdsRef.current.add(n.id))
        if (soundEnabled) playSound()
        if (onNewNotification) onNewNotification(newNotifications)
      }
    }, pollInterval)

    return () => clearInterval(interval)
  }, [pollInterval, fetchNotifications, soundEnabled, playSound, onNewNotification])

  const markAsRead = useCallback(async (id) => {
    try {
      await fetch(`/api/notifications/${id}/read`, {
        method: 'PUT',
        headers: {
          'Accept': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      })
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, read_at: new Date().toISOString() } : n))
      )
      setUnreadCount((prev) => Math.max(0, prev - 1))
    } catch {}
  }, [])

  const markAllAsRead = useCallback(async () => {
    try {
      await fetch('/api/notifications/read-all', {
        method: 'PUT',
        headers: {
          'Accept': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      })
      setNotifications((prev) =>
        prev.map((n) => ({ ...n, read_at: n.read_at || new Date().toISOString() }))
      )
      setUnreadCount(0)
    } catch {}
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
