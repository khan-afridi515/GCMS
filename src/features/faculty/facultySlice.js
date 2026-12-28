import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import {
  createFaculty as createFacultyRequest,
  deleteFaculty as deleteFacultyRequest,
  getFaculty as getFacultyRequest,
  updateFaculty as updateFacultyRequest,
} from '../../services/facultyService'

export const getFaculty = createAsyncThunk(
  'faculty/getFaculty',
  async (_, { rejectWithValue }) => {
    try {
      const response = await getFacultyRequest()
      const payload = response.data
      const facultyList = Array.isArray(payload) ? payload : payload?.data

      if (!Array.isArray(facultyList)) {
        return rejectWithValue(payload?.message || 'The faculty response was not a valid list.')
      }

      return facultyList.map((item) => ({
        ...item,
        id: item._id || item.id,
        imageUrl: item.imageUrl || item.image || '',
      }))
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || error.message || 'Unable to load faculty. Please try again.',
      )
    }
  },
)

export const createFaculty = createAsyncThunk(
  'faculty/createFaculty',
  async (facultyData, { rejectWithValue }) => {
    try {
      const response = await createFacultyRequest(facultyData)
      return response.data
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || error.message || 'Unable to add faculty. Please try again.',
      )
    }
  },
)

export const deleteFaculty = createAsyncThunk(
  'faculty/deleteFaculty',
  async (id, { rejectWithValue }) => {
    try {
      const response = await deleteFacultyRequest(id)
      return response.data
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || error.message || 'Unable to delete faculty. Please try again.',
      )
    }
  },
)

export const updateFaculty = createAsyncThunk(
  'faculty/updateFaculty',
  async ({ id, facultyData }, { rejectWithValue }) => {
    try {
      const response = await updateFacultyRequest(id, facultyData)
      return response.data
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || error.message || 'Unable to update faculty. Please try again.',
      )
    }
  },
)

const facultySlice = createSlice({
  name: 'faculty',
  initialState: {
    items: [],
    fetchLoading: false,
    fetchError: null,
    loading: false,
    error: null,
    success: null,
    deleteLoadingId: null,
    deleteError: null,
    deleteSuccess: null,
    updateLoading: false,
    updateError: null,
    updateSuccess: null,
  },
  reducers: {
    clearSuccess: (state) => {
      state.success = null
      state.updateSuccess = null
    },
    clearError: (state) => {
      state.error = null
      state.updateError = null
    },
    clearFetchError: (state) => {
      state.fetchError = null
    },
    clearDeleteError: (state) => {
      state.deleteError = null
    },
    clearDeleteSuccess: (state) => {
      state.deleteSuccess = null
    },
    addFacultyLocally: (state, action) => {
      state.items.push(action.payload)
    },
    updateFacultyLocally: (state, action) => {
      const index = state.items.findIndex((item) => item.id === action.payload.id)
      if (index !== -1) {
        state.items[index] = { ...state.items[index], ...action.payload.changes }
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getFaculty.pending, (state) => {
        state.fetchLoading = true
        state.fetchError = null
      })
      .addCase(getFaculty.fulfilled, (state, action) => {
        state.fetchLoading = false
        state.items = action.payload
      })
      .addCase(getFaculty.rejected, (state, action) => {
        state.fetchLoading = false
        state.fetchError = action.payload || action.error.message || 'Unable to load faculty. Please try again.'
      })
      .addCase(createFaculty.pending, (state) => {
        state.loading = true
        state.error = null
        state.success = null
        state.updateError = null
        state.updateSuccess = null
      })
      .addCase(createFaculty.fulfilled, (state, action) => {
        state.loading = false
        state.success = action.payload?.message || 'Faculty added successfully.'
      })
      .addCase(createFaculty.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload || action.error.message || 'Unable to add faculty. Please try again.'
      })
      .addCase(deleteFaculty.pending, (state, action) => {
        state.deleteLoadingId = action.meta.arg
        state.deleteError = null
        state.deleteSuccess = null
      })
      .addCase(deleteFaculty.fulfilled, (state, action) => {
        state.items = state.items.filter((item) => item.id !== action.meta.arg)
        state.deleteLoadingId = null
        state.deleteSuccess = action.payload?.message || 'Faculty deleted successfully.'
      })
      .addCase(deleteFaculty.rejected, (state, action) => {
        state.deleteLoadingId = null
        state.deleteError = action.payload || action.error.message || 'Unable to delete faculty. Please try again.'
      })
      .addCase(updateFaculty.pending, (state) => {
        state.updateLoading = true
        state.updateError = null
        state.updateSuccess = null
        state.error = null
        state.success = null
      })
      .addCase(updateFaculty.fulfilled, (state, action) => {
        state.updateLoading = false
        state.updateSuccess = action.payload?.message || 'Faculty updated successfully.'
      })
      .addCase(updateFaculty.rejected, (state, action) => {
        state.updateLoading = false
        state.updateError = action.payload || action.error.message || 'Unable to update faculty. Please try again.'
      })
  },
})

export const {
  clearSuccess,
  clearError,
  clearFetchError,
  clearDeleteError,
  clearDeleteSuccess,
  addFacultyLocally,
  updateFacultyLocally,
} = facultySlice.actions

export default facultySlice.reducer
