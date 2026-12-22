import axios from 'axios'

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL

console.info('[API config] VITE_API_BASE_URL:', apiBaseUrl || '(not set)')

if (!apiBaseUrl && !import.meta.env.DEV) {
  throw new Error('Missing VITE_API_BASE_URL. Set it in the deployment environment and rebuild.')
}

const api = axios.create({
  baseURL: apiBaseUrl || 'http://localhost:5000/api/v1',
  headers: {
    'Content-Type': 'application/json',
  },
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken')

  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }

  return config
})

export default api
