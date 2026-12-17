import {
  deleteRequest,
  getRequest,
  patchRequest,
  postRequest,
} from '../api/apiRequest'

const SHINE_STARS_ENDPOINT = '/shine-stars'

export const getShineStars = () => getRequest(SHINE_STARS_ENDPOINT)

export const createShineStar = (shineStarData) =>
  postRequest(SHINE_STARS_ENDPOINT, shineStarData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  })

export const updateShineStar = (id, shineStarData) =>
  patchRequest(`${SHINE_STARS_ENDPOINT}/${encodeURIComponent(id)}`, shineStarData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  })

export const deleteShineStar = (id) =>
  deleteRequest(`${SHINE_STARS_ENDPOINT}/${encodeURIComponent(id)}`)
