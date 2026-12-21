import {
  deleteRequest,
  getRequest,
  patchRequest,
  postRequest,
} from '../api/apiRequest'

const ACHIEVEMENTS_ENDPOINT = '/achievements'

export const getAchievements = () => getRequest(ACHIEVEMENTS_ENDPOINT)

export const createAchievement = (achievementData) =>
  postRequest(ACHIEVEMENTS_ENDPOINT, achievementData)

export const updateAchievement = (id, achievementData) =>
  patchRequest(
    `${ACHIEVEMENTS_ENDPOINT}/${encodeURIComponent(id)}`,
    achievementData,
  )

export const deleteAchievement = (id) =>
  deleteRequest(`${ACHIEVEMENTS_ENDPOINT}/${encodeURIComponent(id)}`)
