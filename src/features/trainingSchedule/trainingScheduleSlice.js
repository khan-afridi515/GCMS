import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import {
  createTrainingSchedule as createTrainingScheduleRequest,
  deleteTrainingSchedule as deleteTrainingScheduleRequest,
  getTrainingSchedules as getTrainingSchedulesRequest,
  updateTrainingSchedule as updateTrainingScheduleRequest,
} from '../../services/trainingScheduleService'

const isEmptyTrainingSchedulesMessage = (message) =>
  typeof message === 'string' &&
  /(?:no\s+(?:training\s+)?schedules?|(?:training\s+)?schedules?\s+(?:data\s+)?not found|no\s+data|data\s+(?:was\s+)?not found)/i.test(
    message,
  )

export const getTrainingSchedules = createAsyncThunk(
  'trainingSchedule/getTrainingSchedules',
  async (_, { rejectWithValue }) => {
    try {
      const response = await getTrainingSchedulesRequest()
      const payload = response.data
      const schedules = Array.isArray(payload)
        ? payload
        : payload?.trainingSchedules ||
          payload?.schedules ||
          payload?.data?.trainingSchedules ||
          payload?.data?.schedules ||
          payload?.data?.data ||
          payload?.data

      if (!Array.isArray(schedules)) {
        if (isEmptyTrainingSchedulesMessage(payload?.message)) return []
        return rejectWithValue({
          type: 'server',
          message:
            (typeof payload?.message === 'string' && payload.message) ||
            'The training schedules response was not a valid list.',
        })
      }

      return schedules
        .filter((schedule) => schedule && typeof schedule === 'object')
        .map((schedule, index) => ({
          ...schedule,
          id: schedule._id || schedule.id || `training-schedule-${index}`,
          day: schedule.day || '',
          startTime: schedule.startTime || '',
          endTime: schedule.endTime || '',
          sport: schedule.sport || '',
          venue: schedule.venue || '',
        }))
    } catch (error) {
      const message = error.response?.data?.message
      if (
        error.response?.status === 404 &&
        isEmptyTrainingSchedulesMessage(message)
      ) {
        return []
      }

      return rejectWithValue({
        type: error.response ? 'server' : 'network',
        message:
          (typeof message === 'string' && message) ||
          error.message ||
          'Unable to load training schedules. Please try again.',
      })
    }
  },
)

export const createTrainingSchedule = createAsyncThunk(
  'trainingSchedule/createTrainingSchedule',
  async (scheduleData, { rejectWithValue }) => {
    try {
      const response = await createTrainingScheduleRequest(scheduleData)
      return response.data
    } catch (error) {
      const message = error.response?.data?.message
      return rejectWithValue(
        (typeof message === 'string' && message) ||
          error.message ||
          'Unable to create training schedule. Please try again.',
      )
    }
  },
)

export const updateTrainingSchedule = createAsyncThunk(
  'trainingSchedule/updateTrainingSchedule',
  async ({ id, scheduleData }, { rejectWithValue }) => {
    try {
      const response = await updateTrainingScheduleRequest(id, scheduleData)
      return response.data
    } catch (error) {
      const message = error.response?.data?.message
      return rejectWithValue(
        (typeof message === 'string' && message) ||
          error.message ||
          'Unable to update training schedule. Please try again.',
      )
    }
  },
)

export const deleteTrainingSchedule = createAsyncThunk(
  'trainingSchedule/deleteTrainingSchedule',
  async (id, { rejectWithValue }) => {
    try {
      const response = await deleteTrainingScheduleRequest(id)
      return response.data
    } catch (error) {
      const message = error.response?.data?.message
      return rejectWithValue(
        (typeof message === 'string' && message) ||
          error.message ||
          'Unable to delete training schedule. Please try again.',
      )
    }
  },
)

const trainingScheduleSlice = createSlice({
  name: 'trainingSchedule',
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
    addTrainingScheduleLocally: (state, action) => {
      state.items.push(action.payload)
      state.fetchError = null
    },
    updateTrainingScheduleLocally: (state, action) => {
      const schedule = state.items.find((item) => item.id === action.payload.id)
      if (schedule) Object.assign(schedule, action.payload.changes)
    },
    clearTrainingScheduleMessages: (state) => {
      state.error = null
      state.success = null
      state.updateError = null
      state.updateSuccess = null
      state.deleteError = null
      state.deleteSuccess = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getTrainingSchedules.pending, (state) => {
        state.fetchLoading = true
        state.fetchError = null
      })
      .addCase(getTrainingSchedules.fulfilled, (state, action) => {
        state.fetchLoading = false
        state.items = action.payload
      })
      .addCase(getTrainingSchedules.rejected, (state, action) => {
        state.fetchLoading = false
        state.fetchError =
          action.payload || {
            type: 'server',
            message:
              action.error.message ||
              'Unable to load training schedules. Please try again.',
          }
      })
      .addCase(createTrainingSchedule.pending, (state) => {
        state.loading = true
        state.error = null
        state.success = null
        state.updateError = null
        state.updateSuccess = null
      })
      .addCase(createTrainingSchedule.fulfilled, (state, action) => {
        state.loading = false
        const message =
          action.payload?.message || action.payload?.data?.message
        state.success =
          typeof message === 'string'
            ? message
            : 'Training schedule created successfully.'
      })
      .addCase(createTrainingSchedule.rejected, (state, action) => {
        state.loading = false
        state.error =
          action.payload ||
          action.error.message ||
          'Unable to create training schedule. Please try again.'
      })
      .addCase(updateTrainingSchedule.pending, (state) => {
        state.updateLoading = true
        state.updateError = null
        state.updateSuccess = null
        state.error = null
        state.success = null
      })
      .addCase(updateTrainingSchedule.fulfilled, (state, action) => {
        state.updateLoading = false
        const message =
          action.payload?.message || action.payload?.data?.message
        state.updateSuccess =
          typeof message === 'string'
            ? message
            : 'Training schedule updated successfully.'
      })
      .addCase(updateTrainingSchedule.rejected, (state, action) => {
        state.updateLoading = false
        state.updateError =
          action.payload ||
          action.error.message ||
          'Unable to update training schedule. Please try again.'
      })
      .addCase(deleteTrainingSchedule.pending, (state, action) => {
        state.deleteLoadingId = action.meta.arg
        state.deleteError = null
        state.deleteSuccess = null
      })
      .addCase(deleteTrainingSchedule.fulfilled, (state, action) => {
        state.deleteLoadingId = null
        const message =
          action.payload?.message || action.payload?.data?.message
        state.deleteSuccess =
          typeof message === 'string'
            ? message
            : 'Training schedule deleted successfully.'
        state.items = state.items.filter(
          (item) => item.id !== action.meta.arg,
        )
      })
      .addCase(deleteTrainingSchedule.rejected, (state, action) => {
        state.deleteLoadingId = null
        state.deleteError =
          action.payload ||
          action.error.message ||
          'Unable to delete training schedule. Please try again.'
      })
  },
})

export const {
  addTrainingScheduleLocally,
  clearTrainingScheduleMessages,
  updateTrainingScheduleLocally,
} = trainingScheduleSlice.actions

export default trainingScheduleSlice.reducer
