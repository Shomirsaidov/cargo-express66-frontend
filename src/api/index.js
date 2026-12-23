import axios from 'axios'

// Use environment variable with fallback to production URL
const baseURL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api'

console.log('[API] Connecting to:', baseURL)

const api = axios.create({
  baseURL: baseURL,
  timeout: 20000, // Increased timeout to handle slow Render instances
  headers: {
    'Content-Type': 'application/json',
    'Cache-Control': 'no-cache'
  }
})

// Request interceptor - attach JWT token
api.interceptors.request.use(
  (config) => {
    const requestId = window.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(16).slice(2)}`
    config.headers['X-Request-Id'] = requestId
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Response interceptor - handle 401 and log errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status
    const message = error.response?.data?.error || error.message

    // Log all errors for debugging
    console.error('[API ERROR]', {
      status,
      message,
      url: error.config?.url,
      method: error.config?.method,
      timestamp: new Date().toISOString()
    })

    if (status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')

      const hash = window.location.hash || ''
      const isProtected = hash.startsWith('#/dashboard') ||
                          hash.startsWith('#/admin') ||
                          hash.startsWith('#/warehouse') ||
                          hash.startsWith('#/profile') ||
                          hash.startsWith('#/shipments') ||
                          hash.startsWith('#/tracking-numbers') ||
                          hash.startsWith('#/notifications') ||
                          hash.startsWith('#/settings')

      if (isProtected) {
        window.location.hash = '/login'
      }
    }

    // Log network errors separately
    if (!error.response) {
      console.error('[NETWORK ERROR] No response received:', {
        message: error.message,
        code: error.code,
        url: error.config?.url
      })
    }

    return Promise.reject(error)
  }
)

export default api

// Auth endpoints
export const authAPI = {
  login: (data) => api.post('/auth/login', data),
  register: (data) => api.post('/auth/register', data),
  forgotPassword: (data) => api.post('/auth/forgot-password', data, { timeout: 45000 }),
  resetPassword: (data) => api.post('/auth/reset-password', data),
  me: () => api.get('/auth/me'),
  updateProfile: (data) => api.put('/auth/me', data),
  changePassword: (data) => api.put('/auth/change-password', data)
}

// Parcels endpoints
export const parcelsAPI = {
  getAll: (params) => api.get('/parcels', { params }),
  getOne: (id) => api.get(`/parcels/${id}`),
  getByTracking: (trackingNumber) => api.get(`/parcels/track/${trackingNumber}`),
  lookup: (trackingNumber) => api.get(`/parcels/lookup/${encodeURIComponent(trackingNumber)}`),
  update: (id, data) => api.put(`/parcels/${id}`, data),
  create: (data) => api.post('/parcels', data),
  delete: (id) => api.delete(`/parcels/${id}`),
  updateStatus: (id, status) => api.put(`/parcels/${id}/status`, { status }),
  addPhoto: (id, data) => api.post(`/parcels/${id}/photos`, data)
}

// Tracking numbers endpoints
export const trackingAPI = {
  getAll: (params = {}) => api.get('/tracking', { params: { limit: 1000, ...params } }),
  create: (data) => api.post('/tracking', data),
  update: (id, data) => api.put(`/tracking/${id}`, data),
  delete: (id) => api.delete(`/tracking/${id}`)
}

// Notifications endpoints
export const notificationsAPI = {
  getAll: (params) => api.get('/notifications', { params }),
  markRead: (id) => api.put(`/notifications/${id}/read`),
  markAllRead: () => api.put('/notifications/read-all'),
  getUnreadCount: () => api.get('/notifications/unread-count')
}

// Admin users endpoints
export const usersAPI = {
  getAll: (params = {}) => {
    // If caller doesn't provide pagination, return a larger default page so admin UI sees all users
    if (!('limit' in params) && !('page' in params)) {
      params.limit = 1000
    }
    return api.get('/customers', { params })
  },
  getOne: (id) => api.get(`/customers/${id}`),
  update: (id, data) => api.put(`/customers/${id}`, data),
  updateRole: (id, role) => api.put(`/customers/${id}`, { role }),
  toggleActive: (id, isActive) => api.put(`/customers/${id}`, { is_active: isActive }),
  delete: (id) => api.delete(`/customers/${id}`)
}

// Warehouses endpoints
export const warehousesAPI = {
  getAll: () => api.get('/warehouses'),
  getOne: (id) => api.get(`/warehouses/${id}`),
  create: (data) => api.post('/warehouses', data),
  update: (id, data) => api.put(`/warehouses/${id}`, data),
  delete: (id) => api.delete(`/warehouses/${id}`)
}

// Tariffs endpoints
export const tariffsAPI = {
  getAll: () => api.get('/tariffs'),
  getPublic: () => api.get('/tariffs/public'),
  create: (data) => api.post('/tariffs', data),
  update: (id, data) => api.put(`/tariffs/${id}`, data),
  delete: (id) => api.delete(`/tariffs/${id}`)
}

// Services endpoints
export const servicesAPI = {
  getPublic: () => api.get('/services/public'),
  getAll: () => api.get('/services'),
  create: (data) => api.post('/services', data),
  update: (id, data) => api.put(`/services/${id}`, data),
  delete: (id) => api.delete(`/services/${id}`)
}

// AWB endpoints
export const awbAPI = {
  getAll: (params) => api.get('/airwaybills', { params }),
  getOne: (id) => api.get(`/airwaybills/${id}`),
  create: (data) => api.post('/airwaybills', data),
  update: (id, data) => api.put(`/airwaybills/${id}`, data),
  delete: (id) => api.delete(`/airwaybills/${id}`),
  updateStatus: (id, status) => api.put(`/airwaybills/${id}/status`, { status }),
  assignParcel: (awbId, parcelId) => api.post(`/airwaybills/${awbId}/parcels`, { parcel_id: parcelId }),
  removeParcel: (awbId, parcelId) => api.delete(`/airwaybills/${awbId}/parcels/${parcelId}`)
}

// Reports endpoints
export const reportsAPI = {
  generate: (params) => api.get('/reports/weekly', { params, responseType: 'blob' }),
  getStats: (params) => api.get('/reports/weekly', { params }), // Weekly report has stats metadata
  generateAwb: (awbId, params) => api.get(`/reports/awb/${awbId}`, { params, responseType: 'blob' }),
  dushanbeReceived: (params) => api.get('/reports/dushanbe-received', { params }),
  downloadDushanbeReceived: (params) => api.get('/reports/dushanbe-received', { params, responseType: 'blob' })
}

// CMS endpoints
export const cmsAPI = {
  getPages: () => api.get('/cms'),
  getPage: (slug) => api.get(`/cms/${slug}`),
  updatePage: (slug, data) => api.put(`/cms/${slug}`, data)
}

// Settings endpoints
export const settingsAPI = {
  // Public site content (contacts, addresses, FAQ, About, footer) — no auth
  getPublic: () => api.get('/settings/public'),
  getAll: () => api.get('/settings'),
  getOne: (key) => api.get(`/settings/${key}`),
  update: (key, data) => api.put(`/settings/${key}`, data)
}

// Admin dashboard
export const adminAPI = {
  getDashboard: () => api.get('/admin/dashboard'),
  getStats: () => api.get('/admin/stats')
}

// Warehouse scanner endpoints
export const scannerAPI = {
  scanParcel: (trackingNumber) => api.get(`/parcels/scan/${trackingNumber}`),
  receiveParcel: (data) => api.post('/parcels', data),
  getParcels: (params) => api.get('/parcels', { params }),
  assignCustomer: (parcelId, customerId) => api.put(`/parcels/${parcelId}`, { customer_id: customerId }),
  searchCustomers: (query) => api.get('/customers', { params: { search: query, role: 'customer' } })
}

// Calculator
export const calculatorAPI = {
  calculate: (data) => api.post('/calculator/calculate', data)
}

// Destination countries
export const destinationCountriesAPI = {
  getAll: () => api.get('/destination-countries'),
  getOne: (id) => api.get(`/destination-countries/${id}`),
  create: (data) => api.post('/destination-countries', data),
  update: (id, data) => api.put(`/destination-countries/${id}`, data),
  delete: (id) => api.delete(`/destination-countries/${id}`)
}
