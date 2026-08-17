export function formatRelativeTime(dateString) {
  if (!dateString) return ''

  const date = new Date(dateString)
  const now = new Date()
  const diffMs = now - date
  const diffSecs = Math.floor(diffMs / 1000)
  const diffMins = Math.floor(diffSecs / 60)
  const diffHours = Math.floor(diffMins / 60)
  const diffDays = Math.floor(diffHours / 24)

  if (diffSecs < 5) return 'Just now'
  if (diffSecs < 60) return `${diffSecs}s ago`
  if (diffMins < 60) return diffMins === 1 ? '1 min ago' : `${diffMins} mins ago`
  if (diffHours < 24) return diffHours === 1 ? '1 hour ago' : `${diffHours} hours ago`
  if (diffDays === 1) return 'Yesterday'

  const yesterday = new Date(now)
  yesterday.setDate(yesterday.getDate() - 1)
  if (date.toDateString() === yesterday.toDateString()) {
    return 'Yesterday'
  }

  if (diffDays < 7) return `${diffDays} days ago`

  const options = { day: 'numeric', month: 'short' }
  return date.toLocaleDateString('en-US', options)
}

export function formatTime(dateString) {
  if (!dateString) return ''
  const date = new Date(dateString)
  const now = new Date()

  if (date.toDateString() === now.toDateString()) {
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false })
  }

  const yesterday = new Date(now)
  yesterday.setDate(yesterday.getDate() - 1)
  if (date.toDateString() === yesterday.toDateString()) {
    return 'Yesterday'
  }

  return date.toLocaleDateString('en-US', { day: 'numeric', month: 'short' })
}

export function getNotificationIcon(type, data) {
  if (!type) return 'Bell'

  const iconMap = {
    'App.Notifications.TicketCreatedNotification': 'Plus',
    'App.Notifications.TicketAssignedNotification': 'UserCheck',
    'App.Notifications.TicketStatusChangedNotification': 'RefreshCw',
    'App.Notifications.CommentAddedNotification': 'MessageSquare',
  }

  return iconMap[type] || 'Bell'
}
