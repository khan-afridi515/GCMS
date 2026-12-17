import {
  deleteRequest,
  getRequest,
  patchRequest,
  postRequest,
} from '../api/apiRequest'

const DEPARTMENT_ENDPOINT = '/departments'

export const getDepartments = () => getRequest(DEPARTMENT_ENDPOINT)

export const createDepartment = (departmentData) =>
  postRequest(DEPARTMENT_ENDPOINT, departmentData)

export const updateDepartment = (id, departmentData) =>
  patchRequest(`${DEPARTMENT_ENDPOINT}/${encodeURIComponent(id)}`, departmentData)

export const deleteDepartment = (id) =>
  deleteRequest(`${DEPARTMENT_ENDPOINT}/${encodeURIComponent(id)}`)
