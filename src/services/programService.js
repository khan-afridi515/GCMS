import {
  deleteRequest,
  getRequest,
  patchRequest,
  postRequest,
} from '../api/apiRequest'

const PROGRAMS_ENDPOINT = '/programs'

export const getPrograms = () => getRequest(PROGRAMS_ENDPOINT)

export const createProgram = (programData) =>
  postRequest(PROGRAMS_ENDPOINT, programData)

export const updateProgram = (id, programData) =>
  patchRequest(`${PROGRAMS_ENDPOINT}/${encodeURIComponent(id)}`, programData)

export const deleteProgram = (id) =>
  deleteRequest(`${PROGRAMS_ENDPOINT}/${encodeURIComponent(id)}`)
