import { postRequest } from '../api/apiRequest'

const LOGIN_ENDPOINT = '/login'

export const loginUser = async ({ email, password }) => {
  const response = await postRequest(LOGIN_ENDPOINT, { email, password })
  return response.data
}
