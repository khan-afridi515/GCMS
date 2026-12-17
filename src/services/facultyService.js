import { deleteRequest, getRequest, patchRequest, postRequest } from '../api/apiRequest'

const FACULTY_ENDPOINT = '/faculty'

export const getFaculty = () => getRequest(FACULTY_ENDPOINT)

export const deleteFaculty = (id) =>
  deleteRequest(`${FACULTY_ENDPOINT}/${encodeURIComponent(id)}`)

export const updateFaculty = (id, facultyData) =>
  patchRequest(`${FACULTY_ENDPOINT}/${encodeURIComponent(id)}`, facultyData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  })

export const createFaculty = (facultyData) =>
  postRequest(FACULTY_ENDPOINT, facultyData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  })
