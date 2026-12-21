import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import {
  createAchievement as createAchievementRequest,
  deleteAchievement as deleteAchievementRequest,
  getAchievements as getAchievementsRequest,
  updateAchievement as updateAchievementRequest,
} from '../../services/achievementService'

const isEmptyAchievementsMessage = (message) =>
  typeof message === 'string' &&
  /(?:no\s+(?:achievements?|data)|(?:achievements?|data)\s+(?:was\s+)?not found)/i.test(
    message,
  )

export const getAchievements = createAsyncThunk(
  'achievement/getAchievements',
  async (_, { rejectWithValue }) => {
    try {
      const response = await getAchievementsRequest()
      const payload = response.data
      const achievements = Array.isArray(payload)
        ? payload
        : payload?.achievements ||
          payload?.data?.achievements ||
          payload?.data

      if (!Array.isArray(achievements)) {
        if (isEmptyAchievementsMessage(payload?.message)) return []
        return rejectWithValue(
          {
            type: 'server',
            message:
              (typeof payload?.message === 'string' && payload.message) ||
              'The achievements response was not a valid list.',
          },
        )
      }

      return achievements
        .filter((achievement) => achievement && typeof achievement === 'object')
        .map((achievement, index) => ({
          ...achievement,
          id: achievement._id || achievement.id || `achievement-${index}`,
          name: achievement.name || '',
          success: achievement.success || '',
          details: achievement.details || achievement.description || '',
        }))
    } catch (error) {
      const message = error.response?.data?.message
      if (error.response?.status === 404 && isEmptyAchievementsMessage(message)) {
        return []
      }

      return rejectWithValue(
        {
          type: error.response ? 'server' : 'network',
          message:
            (typeof message === 'string' && message) ||
            error.message ||
            'Unable to load achievements. Please try again.',
        },
      )
    }
  },
)

export const createAchievement = createAsyncThunk(
  'achievement/createAchievement',
  async (achievementData, { rejectWithValue }) => {
    try {
      const response = await createAchievementRequest(achievementData)
      return response.data
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message ||
          error.message ||
          'Unable to create achievement. Please try again.',
      )
    }
  },
)

export const updateAchievement = createAsyncThunk(
  'achievement/updateAchievement',
  async ({ id, achievementData }, { rejectWithValue }) => {
    try {
      const response = await updateAchievementRequest(id, achievementData)
      return response.data
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message ||
          error.message ||
          'Unable to update achievement. Please try again.',
      )
    }
  },
)

export const deleteAchievement = createAsyncThunk(
  'achievement/deleteAchievement',
  async (id, { rejectWithValue }) => {
    try {
      const response = await deleteAchievementRequest(id)
      return response.data
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message ||
          error.message ||
          'Unable to delete achievement. Please try again.',
      )
    }
  },
)

const achievementSlice = createSlice({
  name: 'achievement',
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
    addAchievementLocally: (state, action) => {
      state.items.unshift(action.payload)
    },
    updateAchievementLocally: (state, action) => {
      const achievement = state.items.find(
        (item) => item.id === action.payload.id,
      )
      if (achievement) Object.assign(achievement, action.payload.changes)
    },
    clearMessages: (state) => {
      state.error = null
      state.success = null
      state.updateError = null
      state.updateSuccess = null
    },
    clearDeleteError: (state) => {
      state.deleteError = null
    },
    clearDeleteSuccess: (state) => {
      state.deleteSuccess = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getAchievements.pending, (state) => {
        state.fetchLoading = true
        state.fetchError = null
      })
      .addCase(getAchievements.fulfilled, (state, action) => {
        state.fetchLoading = false
        state.items = action.payload
      })
      .addCase(getAchievements.rejected, (state, action) => {
        state.fetchLoading = false
        state.fetchError =
          action.payload || {
            type: 'server',
            message:
              action.error.message ||
              'Unable to load achievements. Please try again.',
          }
      })
      .addCase(createAchievement.pending, (state) => {
        state.loading = true
        state.error = null
        state.success = null
        state.updateError = null
        state.updateSuccess = null
      })
      .addCase(createAchievement.fulfilled, (state, action) => {
        state.loading = false
        state.success =
          action.payload?.message ||
          action.payload?.data?.message ||
          'Achievement created successfully.'
      })
      .addCase(createAchievement.rejected, (state, action) => {
        state.loading = false
        state.error =
          action.payload ||
          action.error.message ||
          'Unable to create achievement. Please try again.'
      })
      .addCase(updateAchievement.pending, (state) => {
        state.updateLoading = true
        state.updateError = null
        state.updateSuccess = null
        state.error = null
        state.success = null
      })
      .addCase(updateAchievement.fulfilled, (state, action) => {
        state.updateLoading = false
        state.updateSuccess =
          action.payload?.message ||
          action.payload?.data?.message ||
          'Achievement updated successfully.'
      })
      .addCase(updateAchievement.rejected, (state, action) => {
        state.updateLoading = false
        state.updateError =
          action.payload ||
          action.error.message ||
          'Unable to update achievement. Please try again.'
      })
      .addCase(deleteAchievement.pending, (state, action) => {
        state.deleteLoadingId = action.meta.arg
        state.deleteError = null
        state.deleteSuccess = null
      })
      .addCase(deleteAchievement.fulfilled, (state, action) => {
        state.deleteLoadingId = null
        state.deleteSuccess =
          action.payload?.message ||
          action.payload?.data?.message ||
          'Achievement deleted successfully.'
        state.items = state.items.filter(
          (item) => item.id !== action.meta.arg,
        )
      })
      .addCase(deleteAchievement.rejected, (state, action) => {
        state.deleteLoadingId = null
        state.deleteError =
          action.payload ||
          action.error.message ||
          'Unable to delete achievement. Please try again.'
      })
  },
})

export const {
  addAchievementLocally,
  clearDeleteError,
  clearDeleteSuccess,
  clearMessages,
  updateAchievementLocally,
} = achievementSlice.actions

export default achievementSlice.reducer
