import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import {
  createShineStar as createShineStarRequest,
  deleteShineStar as deleteShineStarRequest,
  getShineStars as getShineStarsRequest,
  updateShineStar as updateShineStarRequest,
} from '../../services/shineStarService'

const normalizeStar = (star) => {
  if (!star || typeof star !== 'object') return null

  return {
    ...star,
    id: star._id || star.id,
    imageUrl: star.imageUrl || star.image || '',
  }
}

export const getShineStars = createAsyncThunk(
  'shineStar/getShineStars',
  async (_, { rejectWithValue }) => {
    try {
      const response = await getShineStarsRequest()
      const payload = response.data
      const stars = Array.isArray(payload) ? payload : payload?.data

      if (!Array.isArray(stars)) {
        return rejectWithValue(
          payload?.message || 'The shine stars response was not a valid list.',
        )
      }

      return stars.map(normalizeStar).filter(Boolean)
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message ||
          error.message ||
          'Unable to load shine stars. Please try again.',
      )
    }
  },
)

const getCreatedStar = (payload) => {
  const responseData = payload?.data
  const candidate =
    responseData?.shineStar ||
    responseData?.star ||
    (Array.isArray(responseData) ? responseData[0] : responseData) ||
    payload?.shineStar ||
    payload?.star ||
    payload

  if (!candidate || typeof candidate !== 'object') {
    return null
  }

  return {
    ...candidate,
    id: candidate._id || candidate.id,
    imageUrl: candidate.imageUrl || candidate.image || '',
  }
}

export const createShineStar = createAsyncThunk(
  'shineStar/createShineStar',
  async (shineStarData, { rejectWithValue }) => {
    try {
      const response = await createShineStarRequest(shineStarData)
      return response.data
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message ||
          error.message ||
          'Unable to add shine star. Please try again.',
      )
    }
  },
)

export const updateShineStar = createAsyncThunk(
  'shineStar/updateShineStar',
  async ({ id, shineStarData }, { rejectWithValue }) => {
    try {
      const response = await updateShineStarRequest(id, shineStarData)
      return response.data
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message ||
          error.message ||
          'Unable to update shine star. Please try again.',
      )
    }
  },
)

export const deleteShineStar = createAsyncThunk(
  'shineStar/deleteShineStar',
  async (id, { rejectWithValue }) => {
    try {
      const response = await deleteShineStarRequest(id)
      return response.data
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message ||
          error.message ||
          'Unable to delete shine star. Please try again.',
      )
    }
  },
)

const initialState = {
  data: [],
  loading: false,
  error: null,
  success: null,
  fetchLoading: false,
  fetchError: null,
  updateLoading: false,
  updateError: null,
  updateSuccess: null,
  deleteLoadingId: null,
  deleteError: null,
  deleteSuccess: null,
}

const shineStarSlice = createSlice({
  name: 'shineStar',
  initialState,
  reducers: {
    clearStatus: (state) => {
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
      .addCase(getShineStars.pending, (state) => {
        state.fetchLoading = true
        state.fetchError = null
      })
      .addCase(getShineStars.fulfilled, (state, action) => {
        state.fetchLoading = false
        state.data = action.payload
      })
      .addCase(getShineStars.rejected, (state, action) => {
        state.fetchLoading = false
        state.fetchError =
          action.payload ||
          action.error.message ||
          'Unable to load shine stars. Please try again.'
      })
      .addCase(createShineStar.pending, (state) => {
        state.loading = true
        state.error = null
        state.success = null
        state.updateError = null
        state.updateSuccess = null
      })
      .addCase(createShineStar.fulfilled, (state, action) => {
        const createdStar = getCreatedStar(action.payload)

        state.loading = false
        state.success =
          action.payload?.message || 'Shine star added successfully.'

        if (createdStar) {
          state.data.unshift(createdStar)
        }
      })
      .addCase(createShineStar.rejected, (state, action) => {
        state.loading = false
        state.error =
          action.payload ||
          action.error.message ||
          'Unable to add shine star. Please try again.'
      })
      .addCase(updateShineStar.pending, (state) => {
        state.updateLoading = true
        state.updateError = null
        state.updateSuccess = null
        state.error = null
        state.success = null
      })
      .addCase(updateShineStar.fulfilled, (state, action) => {
        const updatedStar = getCreatedStar(action.payload)

        state.updateLoading = false
        state.updateSuccess =
          action.payload?.message || 'Shine star updated successfully.'

        if (updatedStar?.id) {
          state.data = state.data.map((item) =>
            item.id === updatedStar.id ? { ...item, ...updatedStar } : item,
          )
        }
      })
      .addCase(updateShineStar.rejected, (state, action) => {
        state.updateLoading = false
        state.updateError =
          action.payload ||
          action.error.message ||
          'Unable to update shine star. Please try again.'
      })
      .addCase(deleteShineStar.pending, (state, action) => {
        state.deleteLoadingId = action.meta.arg
        state.deleteError = null
        state.deleteSuccess = null
      })
      .addCase(deleteShineStar.fulfilled, (state, action) => {
        state.deleteLoadingId = null
        state.deleteSuccess =
          action.payload?.message || 'Shine star deleted successfully.'
        state.data = state.data.filter((item) => item.id !== action.meta.arg)
      })
      .addCase(deleteShineStar.rejected, (state, action) => {
        state.deleteLoadingId = null
        state.deleteError =
          action.payload ||
          action.error.message ||
          'Unable to delete shine star. Please try again.'
      })
  },
})

export const { clearStatus } = shineStarSlice.actions

export default shineStarSlice.reducer
