import { useState, useRef, useEffect, useCallback } from 'react'
import {
  Bell,
  Check,
  CheckCheck,
  X,
  Plus,
  UserCheck,
  RefreshCw,
  MessageSquare,
  Inbox,
  Loader2,
} from 'lucide-react'
import { formatRelativeTime } from '../../utils/timeUtils'

const ICON_MAP = {
  'App.Notifications.TicketCreatedNotification': Plus,
  'App.Notifications.TicketAssignedNotification': UserCheck,
  'App.Notifications.TicketStatusChangedNotification': RefreshCw,
  'App.Notifications.CommentAddedNotification': MessageSquare,
}

function NotificationItem({ notification, onNotificationClick, isNew }) {
  const Icon = ICON_MAP[notification.type] || Bell
  const isUnread = !notification.read_at
  const hasTicket = !!notification.data?.ticket_id

  return (
    <button
      onClick={() => onNotificationClick(notification)}
      className={`w-full text-left px-4 py-3.5 transition-all duration-200 border-b border-gray-100 last:border-b-0 group relative ${
        hasTicket ? 'cursor-pointer hover:bg-blue-50/60' : 'cursor-default hover:bg-gray-50'
      } ${isUnread ? 'bg-blue-50/40' : ''} ${isNew ? 'animate-slideDown' : ''}`}
    >
      <div className="flex items-start gap-3">
        <div
          className={`w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 transition-colors ${
            isUnread ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-500 group-hover:bg-gray-200'
          }`}
        >
          <Icon className="w-4 h-4" />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <p className={`text-sm leading-snug ${isUnread ? 'font-semibold text-gray-900' : 'text-gray-700'}`}>
              {notification.data?.title || 'Notification'}
            </p>
            {isUnread && (
              <span className="w-2 h-2 bg-blue-500 rounded-full mt-1.5 flex-shrink-0" />
            )}
          </div>

          <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">
            {notification.data?.message || notification.message || ''}
          </p>

          {notification.data?.ticket_number && (
            <p className="text-xs text-blue-600 font-medium mt-1">
              {notification.data.ticket_number}
            </p>
          )}

          <p className="text-[11px] text-gray-400 mt-1.5">
            {formatRelativeTime(notification.created_at)}
          </p>
        </div>
      </div>
    </button>
  )
}

function EmptyState() {
  return (
    <div className="py-12 px-4 text-center">
      <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
        <Inbox className="w-8 h-8 text-gray-300" />
      </div>
      <p className="text-sm font-medium text-gray-700">No notifications yet</p>
      <p className="text-xs text-gray-400 mt-1">We'll let you know when something arrives.</p>
    </div>
  )
}

function LoadingState() {
  return (
    <div className="py-8 px-4 text-center">
      <Loader2 className="w-6 h-6 text-gray-300 animate-spin mx-auto" />
      <p className="text-xs text-gray-400 mt-2">Loading...</p>
    </div>
  )
}

export default function NotificationDropdown({
  notifications = [],
  unreadCount = 0,
  onNotificationClick,
  onMarkAllAsRead,
  isLoading = false,
}) {
  const [isOpen, setIsOpen] = useState(false)
  const [newIds, setNewIds] = useState(new Set())
  const dropdownRef = useRef(null)
  const bellRef = useRef(null)
  const prevCountRef = useRef(unreadCount)
  const prevNotificationsRef = useRef(notifications)

  useEffect(() => {
    const currentIds = new Set(notifications.map((n) => n.id))
    const prevIds = new Set(prevNotificationsRef.current.map((n) => n.id))

    const newlyAdded = notifications.filter((n) => !prevIds.has(n.id) && n.id !== undefined)
    if (newlyAdded.length > 0) {
      setNewIds(new Set(newlyAdded.map((n) => n.id)))
      setTimeout(() => setNewIds(new Set()), 500)
    }

    prevNotificationsRef.current = notifications
  }, [notifications])

  useEffect(() => {
    if (unreadCount > prevCountRef.current && bellRef.current) {
      bellRef.current.classList.add('animate-bell-shake')
      setTimeout(() => bellRef.current?.classList.remove('animate-bell-shake'), 500)
    }
    prevCountRef.current = unreadCount
  }, [unreadCount])

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false)
      }
    }

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside)
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [isOpen])

  const handleNotificationClick = useCallback(
    (notification) => {
      onNotificationClick(notification)
    },
    [onNotificationClick]
  )

  const handleMarkAllAsRead = useCallback(() => {
    onMarkAllAsRead()
  }, [onMarkAllAsRead])

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        ref={bellRef}
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
        aria-label={`Notifications ${unreadCount > 0 ? `(${unreadCount} unread)` : ''}`}
      >
        <Bell className="w-5 h-5" />
        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 flex items-center justify-center min-w-[18px] h-[18px] px-1 bg-red-500 text-white text-[10px] font-bold rounded-full border-2 border-white shadow-sm">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-[360px] max-h-[480px] bg-white rounded-2xl shadow-2xl border border-gray-200 overflow-hidden z-50 animate-dropdownIn">
          <div className="px-4 py-3.5 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <h3 className="font-semibold text-gray-900 text-sm">Notifications</h3>
                {unreadCount > 0 && (
                  <span className="px-2 py-0.5 bg-blue-100 text-blue-700 text-[11px] font-semibold rounded-full">
                    {unreadCount} new
                  </span>
                )}
              </div>
              <div className="flex items-center gap-1">
                {unreadCount > 0 && (
                  <button
                    onClick={handleMarkAllAsRead}
                    className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                    title="Mark all as read"
                  >
                    <CheckCheck className="w-4 h-4" />
                  </button>
                )}
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                  title="Close"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          <div className="max-h-[380px] overflow-y-auto scrollbar-thin">
            {isLoading ? (
              <LoadingState />
            ) : notifications.length === 0 ? (
              <EmptyState />
            ) : (
              notifications.slice(0, 20).map((notification) => (
                <NotificationItem
                  key={notification.id}
                  notification={notification}
                  onNotificationClick={handleNotificationClick}
                  isNew={newIds.has(notification.id)}
                />
              ))
            )}
          </div>

          {notifications.length > 0 && (
            <div className="px-4 py-3 border-t border-gray-100 bg-gray-50/50">
              <button
                onClick={() => {
                  setIsOpen(false)
                }}
                className="w-full text-center text-xs font-medium text-blue-600 hover:text-blue-700 hover:bg-blue-50 py-1.5 px-3 rounded-lg transition-colors"
              >
                View all notifications
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
