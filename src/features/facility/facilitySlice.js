import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import {
  createFacility as createFacilityRequest,
  deleteFacility as deleteFacilityRequest,
  getFacilities as getFacilitiesRequest,
  updateFacility as updateFacilityRequest,
} from '../../services/facilityService'

const isEmptyFacilitiesMessage = (message) =>
  typeof message === 'string' &&
  (/no\s+(?:sports\s+)?facilities/i.test(message) ||
    /facilities?\s+(?:data\s+)?not found/i.test(message) ||
    /(?:no\s+data|data\s+(?:was\s+)?not found)/i.test(message))

const normalizeFacilities = (facilities) =>
  facilities.map((facility, index) => ({
    ...facility,
    id: facility._id || facility.id || `facility-${index}`,
    title: facility.title || '',
    details: facility.details || facility.description || '',
    facilities: Array.isArray(facility.facilities)
      ? facility.facilities
      : typeof facility.facilities === 'string'
        ? facility.facilities
            .split(/[,\n]+/)
            .map((item) => item.trim())
            .filter(Boolean)
        : [],
  }))

export const getFacilities = createAsyncThunk(
  'facility/getFacilities',
  async (_, { rejectWithValue }) => {
    try {
      const response = await getFacilitiesRequest()
      const payload = response.data
      const facilities = Array.isArray(payload)
        ? payload
        : payload?.facilities ||
          payload?.data?.facilities ||
          payload?.data?.data ||
          payload?.data

      if (!Array.isArray(facilities)) {
        if (isEmptyFacilitiesMessage(payload?.message)) return []
        return rejectWithValue({
          type: 'server',
          message:
            (typeof payload?.message === 'string' && payload.message) ||
            'The facilities response was not a valid list.',
        })
      }

      return normalizeFacilities(
        facilities.filter(
          (facility) => facility && typeof facility === 'object',
        ),
      )
    } catch (error) {
      const message = error.response?.data?.message
      if (error.response?.status === 404 && isEmptyFacilitiesMessage(message)) {
        return []
      }

      return rejectWithValue({
        type: error.response ? 'server' : 'network',
        message:
          (typeof message === 'string' && message) ||
          error.message ||
          'Unable to load facilities. Please try again.',
      })
    }
  },
)

export const createFacility = createAsyncThunk(
  'facility/createFacility',
  async (facilityData, { rejectWithValue }) => {
    try {
      const response = await createFacilityRequest(facilityData)
      return response.data
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message ||
          error.message ||
          'Unable to create facility. Please try again.',
      )
    }
  },
)

export const updateFacility = createAsyncThunk(
  'facility/updateFacility',
  async ({ id, facilityData }, { rejectWithValue }) => {
    try {
      const response = await updateFacilityRequest(id, facilityData)
      return response.data
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message ||
          error.message ||
          'Unable to update facility. Please try again.',
      )
    }
  },
)

export const deleteFacility = createAsyncThunk(
  'facility/deleteFacility',
  async (id, { rejectWithValue }) => {
    try {
      const response = await deleteFacilityRequest(id)
      return response.data
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message ||
          error.message ||
          'Unable to delete facility. Please try again.',
      )
    }
  },
)

const facilitySlice = createSlice({
  name: 'facility',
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
    addFacilityLocally: (state, action) => {
      state.items.push(action.payload)
    },
    updateFacilityLocally: (state, action) => {
      const facility = state.items.find(
        (item) => item.id === action.payload.id,
      )
      if (facility) Object.assign(facility, action.payload.changes)
    },
    clearFacilityMessages: (state) => {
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
      .addCase(getFacilities.pending, (state) => {
        state.fetchLoading = true
        state.fetchError = null
      })
      .addCase(getFacilities.fulfilled, (state, action) => {
        state.fetchLoading = false
        state.items = action.payload
      })
      .addCase(getFacilities.rejected, (state, action) => {
        state.fetchLoading = false
        state.fetchError =
          action.payload || {
            type: 'server',
            message:
              action.error.message ||
              'Unable to load facilities. Please try again.',
          }
      })
      .addCase(createFacility.pending, (state) => {
        state.loading = true
        state.error = null
        state.success = null
        state.updateError = null
        state.updateSuccess = null
      })
      .addCase(createFacility.fulfilled, (state, action) => {
        state.loading = false
        state.success =
          action.payload?.message ||
          action.payload?.data?.message ||
          'Facility created successfully.'
      })
      .addCase(createFacility.rejected, (state, action) => {
        state.loading = false
        state.error =
          action.payload ||
          action.error.message ||
          'Unable to create facility. Please try again.'
      })
      .addCase(updateFacility.pending, (state) => {
        state.updateLoading = true
        state.updateError = null
        state.updateSuccess = null
        state.error = null
        state.success = null
      })
      .addCase(updateFacility.fulfilled, (state, action) => {
        state.updateLoading = false
        state.updateSuccess =
          action.payload?.message ||
          action.payload?.data?.message ||
          'Facility updated successfully.'
      })
      .addCase(updateFacility.rejected, (state, action) => {
        state.updateLoading = false
        state.updateError =
          action.payload ||
          action.error.message ||
          'Unable to update facility. Please try again.'
      })
      .addCase(deleteFacility.pending, (state, action) => {
        state.deleteLoadingId = action.meta.arg
        state.deleteError = null
        state.deleteSuccess = null
      })
      .addCase(deleteFacility.fulfilled, (state, action) => {
        state.deleteLoadingId = null
        state.deleteSuccess =
          action.payload?.message ||
          action.payload?.data?.message ||
          'Facility deleted successfully.'
        state.items = state.items.filter(
          (item) => item.id !== action.meta.arg,
        )
      })
      .addCase(deleteFacility.rejected, (state, action) => {
        state.deleteLoadingId = null
        state.deleteError =
          action.payload ||
          action.error.message ||
          'Unable to delete facility. Please try again.'
      })
  },
})

export const {
  addFacilityLocally,
  clearDeleteError,
  clearDeleteSuccess,
  clearFacilityMessages,
  updateFacilityLocally,
} = facilitySlice.actions

export default facilitySlice.reducer
