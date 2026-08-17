import { format, formatDistanceToNow, isPast } from 'date-fns'

export const statusColors = {
  OPEN: 'bg-blue-100 text-blue-800',
  ASSIGNED: 'bg-purple-100 text-purple-800',
  IN_PROGRESS: 'bg-yellow-100 text-yellow-800',
  PENDING: 'bg-orange-100 text-orange-800',
  RESOLVED: 'bg-green-100 text-green-800',
  CLOSED: 'bg-gray-100 text-gray-800',
}

export const priorityColors = {
  LOW: 'bg-gray-100 text-gray-800',
  MEDIUM: 'bg-blue-100 text-blue-800',
  HIGH: 'bg-orange-100 text-orange-800',
  CRITICAL: 'bg-red-100 text-red-800',
}

export const typeColors = {
  INCIDENT: 'bg-red-100 text-red-800',
  REQUEST: 'bg-cyan-100 text-cyan-800',
}

export const formatDate = (date) => date ? format(new Date(date), 'dd MMM yyyy HH:mm') : '-'
export const timeAgo = (date) => date ? formatDistanceToNow(new Date(date), { addSuffix: true }) : '-'
export const isOverdue = (date) => date ? isPast(new Date(date)) : false

export const slaStatus = (resolutionDueAt, status) => {
  if (status === 'RESOLVED' || status === 'CLOSED') return 'completed'
  if (!resolutionDueAt) return 'on-track'
  const due = new Date(resolutionDueAt)
  const now = new Date()
  const hoursLeft = (due - now) / (1000 * 60 * 60)
  if (hoursLeft < 0) return 'breached'
  if (hoursLeft < 4) return 'warning'
  return 'on-track'
}

export const slaStatusColors = {
  'on-track': 'text-green-600',
  'warning': 'text-orange-600',
  'breached': 'text-red-600',
  'completed': 'text-gray-500',
}

export const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}
