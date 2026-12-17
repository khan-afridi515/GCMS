import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import {
  createActivity as createActivityRequest,
  deleteActivity as deleteActivityRequest,
  getActivities as getActivitiesRequest,
  updateActivity as updateActivityRequest,
} from '../../services/activityService'

export const getActivities = createAsyncThunk(
  'activity/getActivities',
  async (_, { rejectWithValue }) => {
    try {
      const response = await getActivitiesRequest()
      const payload = response.data
      const activities = Array.isArray(payload)
        ? payload
        : payload?.activities || payload?.data?.activities || payload?.data

      if (!Array.isArray(activities)) {
        return rejectWithValue(
          payload?.message || 'The activities response was not a valid list.',
        )
      }

      return activities.map((activity) => ({
        ...activity,
        id: activity._id || activity.id,
        details: activity.details || activity.description || '',
        imageUrl: activity.imageUrl || activity.image || '',
      }))
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message ||
          error.message ||
          'Unable to load activities. Please try again.',
      )
    }
  },
)

export const createActivity = createAsyncThunk(
  'activity/createActivity',
  async (activityData, { rejectWithValue }) => {
    try {
      const response = await createActivityRequest(activityData)
      return response.data
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message ||
          error.message ||
          'Unable to create activity. Please try again.',
      )
    }
  },
)

export const updateActivity = createAsyncThunk(
  'activity/updateActivity',
  async ({ id, activityData }, { rejectWithValue }) => {
    try {
      const response = await updateActivityRequest(id, activityData)
      return response.data
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message ||
          error.message ||
          'Unable to update activity. Please try again.',
      )
    }
  },
)

export const deleteActivity = createAsyncThunk(
  'activity/deleteActivity',
  async (id, { rejectWithValue }) => {
    try {
      const response = await deleteActivityRequest(id)
      return response.data
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message ||
          error.message ||
          'Unable to delete activity. Please try again.',
      )
    }
  },
)

const activitySlice = createSlice({
  name: 'activity',
  initialState: {
    items: [],
    fetchLoading: true,
    fetchError: null,
    loading: false,
    error: null,
    success: null,
    updateLoading: false,
    updateError: null,
    updateSuccess: null,
    deleteLoadingId: null,
    deleteError: null,
    deleteSuccess: null,
  },
  reducers: {
    addActivityLocally: (state, action) => {
      state.items.push(action.payload)
    },
    updateActivityLocally: (state, action) => {
      const activity = state.items.find((item) => item.id === action.payload.id)
      if (activity) Object.assign(activity, action.payload.changes)
    },
    clearActivityError: (state) => {
      state.error = null
      state.updateError = null
    },
    clearActivitySuccess: (state) => {
      state.success = null
      state.updateSuccess = null
    },
    clearActivityFetchError: (state) => {
      state.fetchError = null
    },
    clearActivityDeleteError: (state) => {
      state.deleteError = null
    },
    clearActivityDeleteSuccess: (state) => {
      state.deleteSuccess = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getActivities.pending, (state) => {
        state.fetchLoading = true
        state.fetchError = null
      })
      .addCase(getActivities.fulfilled, (state, action) => {
        state.fetchLoading = false
        state.items = action.payload
      })
      .addCase(getActivities.rejected, (state, action) => {
        state.fetchLoading = false
        state.fetchError =
          action.payload ||
          action.error.message ||
          'Unable to load activities. Please try again.'
      })
      .addCase(createActivity.pending, (state) => {
        state.loading = true
        state.error = null
        state.success = null
        state.updateError = null
        state.updateSuccess = null
      })
      .addCase(createActivity.fulfilled, (state, action) => {
        state.loading = false
        state.success = action.payload?.message || 'Activity created successfully.'
      })
      .addCase(createActivity.rejected, (state, action) => {
        state.loading = false
        state.error =
          action.payload ||
          action.error.message ||
          'Unable to create activity. Please try again.'
      })
      .addCase(updateActivity.pending, (state) => {
        state.updateLoading = true
        state.updateError = null
        state.updateSuccess = null
        state.error = null
        state.success = null
      })
      .addCase(updateActivity.fulfilled, (state, action) => {
        state.updateLoading = false
        state.updateSuccess =
          action.payload?.message || 'Activity updated successfully.'
      })
      .addCase(updateActivity.rejected, (state, action) => {
        state.updateLoading = false
        state.updateError =
          action.payload ||
          action.error.message ||
          'Unable to update activity. Please try again.'
      })
      .addCase(deleteActivity.pending, (state, action) => {
        state.deleteLoadingId = action.meta.arg
        state.deleteError = null
        state.deleteSuccess = null
      })
      .addCase(deleteActivity.fulfilled, (state, action) => {
        state.deleteLoadingId = null
        state.deleteSuccess =
          action.payload?.message || 'Activity deleted successfully.'
        state.items = state.items.filter(
          (item) => item.id !== action.meta.arg,
        )
      })
      .addCase(deleteActivity.rejected, (state, action) => {
        state.deleteLoadingId = null
        state.deleteError =
          action.payload ||
          action.error.message ||
          'Unable to delete activity. Please try again.'
      })
  },
})

export const {
  addActivityLocally,
  clearActivityError,
  clearActivityFetchError,
  clearActivitySuccess,
  clearActivityDeleteError,
  clearActivityDeleteSuccess,
  updateActivityLocally,
} = activitySlice.actions

export default activitySlice.reducer
