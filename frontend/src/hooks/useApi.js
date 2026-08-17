import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { ticketAPI, userAPI, roleAPI, departmentAPI, categoryAPI, dashboardAPI, notificationAPI } from '../services/api'

// Tickets
export const useTickets = (params) => useQuery({ queryKey: ['tickets', params], queryFn: () => ticketAPI.list(params).then(r => r.data) })
export const useTicket = (id) => useQuery({ queryKey: ['ticket', id], queryFn: () => ticketAPI.get(id).then(r => r.data) })
export const useCreateTicket = () => {
  const qc = useQueryClient()
  return useMutation({ mutationFn: ticketAPI.create, onSuccess: () => qc.invalidateQueries({ queryKey: ['tickets'] }) })
}
export const useUpdateTicketStatus = () => {
  const qc = useQueryClient()
  return useMutation({ mutationFn: ({ id, data }) => ticketAPI.updateStatus(id, data), onSuccess: (_, { id }) => qc.invalidateQueries({ queryKey: ['ticket', id] }) })
}
export const useAssignTicket = () => {
  const qc = useQueryClient()
  return useMutation({ mutationFn: ({ id, data }) => ticketAPI.assign(id, data), onSuccess: (_, { id }) => qc.invalidateQueries({ queryKey: ['ticket', id] }) })
}
export const useUpdatePriority = () => {
  const qc = useQueryClient()
  return useMutation({ mutationFn: ({ id, data }) => ticketAPI.updatePriority(id, data), onSuccess: (_, { id }) => qc.invalidateQueries({ queryKey: ['ticket', id] }) })
}
export const useUpdateDeadline = () => {
  const qc = useQueryClient()
  return useMutation({ mutationFn: ({ id, data }) => ticketAPI.updateDeadline(id, data), onSuccess: (_, { id }) => qc.invalidateQueries({ queryKey: ['ticket', id] }) })
}
export const useDeleteTicket = () => {
  const qc = useQueryClient()
  return useMutation({ mutationFn: ticketAPI.delete, onSuccess: () => qc.invalidateQueries({ queryKey: ['tickets'] }) })
}

// Comments
export const useComments = (ticketId) => useQuery({ queryKey: ['comments', ticketId], queryFn: () => ticketAPI.getComments(ticketId).then(r => r.data) })
export const useAddComment = () => {
  const qc = useQueryClient()
  return useMutation({ mutationFn: ({ ticketId, data }) => ticketAPI.addComment(ticketId, data), onSuccess: (_, { ticketId }) => qc.invalidateQueries({ queryKey: ['comments', ticketId] }) })
}

// Attachments
export const useUploadAttachment = () => {
  const qc = useQueryClient()
  return useMutation({ mutationFn: ({ ticketId, formData }) => ticketAPI.uploadAttachment(ticketId, formData), onSuccess: (_, { ticketId }) => qc.invalidateQueries({ queryKey: ['ticket', ticketId] }) })
}
export const useDeleteAttachment = () => {
  const qc = useQueryClient()
  return useMutation({ mutationFn: ticketAPI.deleteAttachment, onSuccess: () => qc.invalidateQueries({ queryKey: ['ticket'] }) })
}

// History & Work Logs
export const useTicketHistory = (ticketId) => useQuery({ queryKey: ['history', ticketId], queryFn: () => ticketAPI.getHistory(ticketId).then(r => r.data) })
export const useWorkLogs = (ticketId) => useQuery({ queryKey: ['workLogs', ticketId], queryFn: () => ticketAPI.getWorkLogs(ticketId).then(r => r.data) })
export const useAddWorkLog = () => {
  const qc = useQueryClient()
  return useMutation({ mutationFn: ({ ticketId, data }) => ticketAPI.addWorkLog(ticketId, data), onSuccess: (_, { ticketId }) => qc.invalidateQueries({ queryKey: ['workLogs', ticketId] }) })
}

// Users
export const useUsers = (params) => useQuery({ queryKey: ['users', params], queryFn: () => userAPI.list(params).then(r => r.data) })
export const useUser = (id) => useQuery({ queryKey: ['user', id], queryFn: () => userAPI.get(id).then(r => r.data) })
export const useCreateUser = () => {
  const qc = useQueryClient()
  return useMutation({ mutationFn: userAPI.create, onSuccess: () => qc.invalidateQueries({ queryKey: ['users'] }) })
}
export const useUpdateUser = () => {
  const qc = useQueryClient()
  return useMutation({ mutationFn: ({ id, data }) => userAPI.update(id, data), onSuccess: () => qc.invalidateQueries({ queryKey: ['users'] }) })
}
export const useDeleteUser = () => {
  const qc = useQueryClient()
  return useMutation({ mutationFn: userAPI.delete, onSuccess: () => qc.invalidateQueries({ queryKey: ['users'] }) })
}

// Master data
export const useRoles = () => useQuery({ queryKey: ['roles'], queryFn: () => roleAPI.list().then(r => r.data) })
export const useDepartments = (params) => useQuery({ queryKey: ['departments', params], queryFn: () => departmentAPI.list(params).then(r => r.data) })
export const useCreateDepartment = () => {
  const qc = useQueryClient()
  return useMutation({ mutationFn: departmentAPI.create, onSuccess: () => qc.invalidateQueries({ queryKey: ['departments'] }) })
}
export const useDeleteDepartment = () => {
  const qc = useQueryClient()
  return useMutation({ mutationFn: departmentAPI.delete, onSuccess: () => qc.invalidateQueries({ queryKey: ['departments'] }) })
}
export const useUpdateDepartment = () => {
  const qc = useQueryClient()
  return useMutation({ mutationFn: ({ id, data }) => departmentAPI.update(id, data), onSuccess: () => qc.invalidateQueries({ queryKey: ['departments'] }) })
}
export const useCategories = (params) => useQuery({ queryKey: ['categories', params], queryFn: () => categoryAPI.list(params).then(r => r.data) })
export const useCreateCategory = () => {
  const qc = useQueryClient()
  return useMutation({ mutationFn: categoryAPI.create, onSuccess: () => qc.invalidateQueries({ queryKey: ['categories'] }) })
}
export const useDeleteCategory = () => {
  const qc = useQueryClient()
  return useMutation({ mutationFn: categoryAPI.delete, onSuccess: () => qc.invalidateQueries({ queryKey: ['categories'] }) })
}
export const useUpdateCategory = () => {
  const qc = useQueryClient()
  return useMutation({ mutationFn: ({ id, data }) => categoryAPI.update(id, data), onSuccess: () => qc.invalidateQueries({ queryKey: ['categories'] }) })
}

// Dashboard & Notifications
export const useDashboard = (params) => useQuery({ queryKey: ['dashboard', params], queryFn: () => dashboardAPI.get(params).then(r => r.data) })
export const useNotifications = () => useQuery({ queryKey: ['notifications'], queryFn: () => notificationAPI.list().then(r => r.data) })
export const useMarkNotificationRead = () => {
  const qc = useQueryClient()
  return useMutation({ mutationFn: notificationAPI.markAsRead, onSuccess: () => qc.invalidateQueries({ queryKey: ['notifications'] }) })
}
