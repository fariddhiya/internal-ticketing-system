import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
})

export const healthCheck = async () => {
  const startTime = Date.now()
  try {
    const { data, status } = await axios.get('/up', { timeout: 5000 })
    const duration = Date.now() - startTime
    console.groupCollapsed(
      `%c[HEALTH] Backend Connection: OK (${duration}ms)`,
      'color: #4CAF50; font-weight: bold;'
    )
    console.log('Status:', status)
    console.log('Backend:', data)
    console.log('Duration:', `${duration}ms`)
    console.log('URL:', `${window.location.origin}/up`)
    console.groupEnd()
    return { ok: true, status, duration, data }
  } catch (err) {
    const duration = Date.now() - startTime
    console.groupCollapsed(
      `%c[HEALTH] Backend Connection: FAILED (${duration}ms)`,
      'color: #F44336; font-weight: bold;'
    )
    console.log('Status:', err.response?.status || 'Network Error')
    console.log('Message:', err.message)
    console.log('Duration:', `${duration}ms`)
    console.log('URL:', `${window.location.origin}/up`)
    console.groupEnd()
    return { ok: false, error: err.message, duration }
  }
}

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`

  const method = config.method?.toUpperCase() || 'UNKNOWN'
  const url = config.baseURL + config.url
  const headers = { ...config.headers }
  delete headers.Authorization
  const payload = config.data || null

  console.groupCollapsed(
    `%c>>> Request [${method}] ${url}`,
    'color: #2196F3; font-weight: bold;'
  )
  console.log('URL:', url)
  console.log('Method:', method)
  console.log('Headers:', headers)
  if (payload) console.log('Payload:', payload)
  console.groupEnd()

  config.metadata = { startTime: Date.now() }
  return config
})

api.interceptors.response.use(
  (response) => {
    const duration = Date.now() - response.config.metadata.startTime
    const method = response.config.method?.toUpperCase()
    const url = response.config.baseURL + response.config.url
    const status = response.status

    console.groupCollapsed(
      `%c<<< Response [${status}] [${method}] ${url} (${duration}ms)`,
      `color: ${status >= 200 && status < 300 ? '#4CAF50' : '#FF9800'}; font-weight: bold;`
    )
    console.log('Status:', status)
    console.log('Duration:', `${duration}ms`)
    console.log('Data:', response.data)
    console.groupEnd()

    return response
  },
  (error) => {
    const duration = error.config?.metadata
      ? Date.now() - error.config.metadata.startTime
      : 0
    const method = error.config?.method?.toUpperCase() || 'UNKNOWN'
    const url = error.config ? error.config.baseURL + error.config.url : 'UNKNOWN'
    const status = error.response?.status || 'Network Error'

    console.groupCollapsed(
      `%c<<< Error [${status}] [${method}] ${url} (${duration}ms)`,
      'color: #F44336; font-weight: bold;'
    )
    console.log('Status:', status)
    console.log('Duration:', `${duration}ms`)
    console.log('Message:', error.message)
    if (error.response?.data) console.log('Response Data:', error.response.data)
    console.groupEnd()

    if (error.response?.status === 401) {
      localStorage.removeItem('token')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

// Auth
export const authAPI = {
  login: (data) => api.post('/auth/login', data),
  logout: () => api.post('/auth/logout'),
  me: () => api.get('/auth/me'),
}

// Tickets
export const ticketAPI = {
  list: (params) => api.get('/tickets', { params }),
  get: (id) => api.get(`/tickets/${id}`),
  create: (data) => api.post('/tickets', data),
  updateStatus: (id, data) => api.put(`/tickets/${id}/status`, data),
  assign: (id, data) => api.post(`/tickets/${id}/assign`, data),
  updatePriority: (id, data) => api.put(`/tickets/${id}/priority`, data),
  updateDeadline: (id, data) => api.put(`/tickets/${id}/deadline`, data),
  delete: (id) => api.delete(`/tickets/${id}`),
  getComments: (id) => api.get(`/tickets/${id}/comments`),
  addComment: (id, data) => api.post(`/tickets/${id}/comments`, data),
  uploadAttachment: (id, formData) => api.post(`/tickets/${id}/attachments`, formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  deleteAttachment: (id) => api.delete(`/attachments/${id}`),
  getHistory: (id) => api.get(`/tickets/${id}/history`),
  getWorkLogs: (id) => api.get(`/tickets/${id}/work-logs`),
  addWorkLog: (id, data) => api.post(`/tickets/${id}/work-logs`, data),
}

// Users
export const userAPI = {
  list: (params) => api.get('/users', { params }),
  get: (id) => api.get(`/users/${id}`),
  create: (data) => api.post('/users', data),
  update: (id, data) => api.put(`/users/${id}`, data),
  delete: (id) => api.delete(`/users/${id}`),
}

// Roles, Departments, Categories
export const roleAPI = { list: () => api.get('/roles') }
export const departmentAPI = {
  list: () => api.get('/departments'),
  create: (data) => api.post('/departments', data),
  update: (id, data) => api.put(`/departments/${id}`, data),
  delete: (id) => api.delete(`/departments/${id}`),
}
export const categoryAPI = {
  list: () => api.get('/categories'),
  create: (data) => api.post('/categories', data),
  update: (id, data) => api.put(`/categories/${id}`, data),
  delete: (id) => api.delete(`/categories/${id}`),
}

// Dashboard & Notifications
export const dashboardAPI = { get: (params) => api.get('/dashboard', { params }) }
export const notificationAPI = {
  list: () => api.get('/notifications'),
  markAsRead: (id) => api.put(`/notifications/${id}/read`),
  markAllAsRead: () => api.put('/notifications/read-all'),
}

export default api
