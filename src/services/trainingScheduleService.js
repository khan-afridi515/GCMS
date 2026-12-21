import {
  deleteRequest,
  getRequest,
  patchRequest,
  postRequest,
} from '../api/apiRequest'

const TRAINING_SCHEDULES_ENDPOINT = '/training-schedules'

export const getTrainingSchedules = () =>
  getRequest(TRAINING_SCHEDULES_ENDPOINT)

export const createTrainingSchedule = (scheduleData) =>
  postRequest(TRAINING_SCHEDULES_ENDPOINT, scheduleData)

export const updateTrainingSchedule = (id, scheduleData) =>
  patchRequest(
    `${TRAINING_SCHEDULES_ENDPOINT}/${encodeURIComponent(id)}`,
    scheduleData,
  )

export const deleteTrainingSchedule = (id) =>
  deleteRequest(`${TRAINING_SCHEDULES_ENDPOINT}/${encodeURIComponent(id)}`)
