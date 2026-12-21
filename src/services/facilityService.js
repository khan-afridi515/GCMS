import {
  deleteRequest,
  getRequest,
  patchRequest,
  postRequest,
} from '../api/apiRequest'

const FACILITIES_ENDPOINT = '/sports-facilities'

export const getFacilities = () => getRequest(FACILITIES_ENDPOINT)

export const createFacility = (facilityData) =>
  postRequest(FACILITIES_ENDPOINT, facilityData)

export const updateFacility = (id, facilityData) =>
  patchRequest(
    `${FACILITIES_ENDPOINT}/${encodeURIComponent(id)}`,
    facilityData,
  )

export const deleteFacility = (id) =>
  deleteRequest(`${FACILITIES_ENDPOINT}/${encodeURIComponent(id)}`)
