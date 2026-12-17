import api from './api'

export const deleteRequest = (url, config) => api.delete(url, config)
export const getRequest = (url, config) => api.get(url, config)
export const patchRequest = (url, data, config) => api.patch(url, data, config)
export const postRequest = (url, data, config) => api.post(url, data, config)
