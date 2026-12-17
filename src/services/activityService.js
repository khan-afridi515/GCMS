import {
  deleteRequest,
  getRequest,
  patchRequest,
  postRequest,
} from '../api/apiRequest'

const ACTIVITIES_ENDPOINT = '/activities'

export const getActivities = () => getRequest(ACTIVITIES_ENDPOINT)

export const createActivity = (activityData) =>
  postRequest(ACTIVITIES_ENDPOINT, activityData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  })

export const updateActivity = (id, activityData) =>
  patchRequest(
    `${ACTIVITIES_ENDPOINT}/${encodeURIComponent(id)}`,
    activityData,
    {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    },
  )

export const deleteActivity = (id) =>
  deleteRequest(`${ACTIVITIES_ENDPOINT}/${encodeURIComponent(id)}`)
