import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import {
  createProgram as createProgramRequest,
  deleteProgram as deleteProgramRequest,
  getPrograms as getProgramsRequest,
  updateProgram as updateProgramRequest,
} from '../../services/programService'

export const getPrograms = createAsyncThunk(
  'program/getPrograms',
  async (_, { rejectWithValue }) => {
    try {
      const response = await getProgramsRequest()
      const payload = response.data
      const programs = Array.isArray(payload)
        ? payload
        : Array.isArray(payload?.data)
          ? payload.data
          : Array.isArray(payload?.programs)
            ? payload.programs
            : Array.isArray(payload?.data?.programs)
              ? payload.data.programs
              : null

      if (!programs) {
        return rejectWithValue(
          payload?.message || 'The programs response was not a valid list.',
        )
      }

      return programs.map((program) => ({
        ...program,
        id: program._id || program.id,
      }))
    } catch (error) {
      const message = error.response?.data?.message
      return rejectWithValue(
        (typeof message === 'string' && message) ||
          error.message ||
          'Unable to load programs. Please try again.',
      )
    }
  },
)

export const createProgram = createAsyncThunk(
  'program/createProgram',
  async (programData, { rejectWithValue }) => {
    try {
      const response = await createProgramRequest(programData)
      return response.data
    } catch (error) {
      const message = error.response?.data?.message
      return rejectWithValue(
        (typeof message === 'string' && message) ||
          error.message ||
          'Unable to create program. Please try again.',
      )
    }
  },
)

export const updateProgram = createAsyncThunk(
  'program/updateProgram',
  async ({ id, programData }, { rejectWithValue }) => {
    try {
      const response = await updateProgramRequest(id, programData)
      return response.data
    } catch (error) {
      const message = error.response?.data?.message
      return rejectWithValue(
        (typeof message === 'string' && message) ||
          error.message ||
          'Unable to update program. Please try again.',
      )
    }
  },
)

export const deleteProgram = createAsyncThunk(
  'program/deleteProgram',
  async (id, { rejectWithValue }) => {
    try {
      const response = await deleteProgramRequest(id)
      return response.data
    } catch (error) {
      const message = error.response?.data?.message
      return rejectWithValue(
        (typeof message === 'string' && message) ||
          error.message ||
          'Unable to delete program. Please try again.',
      )
    }
  },
)

const programSlice = createSlice({
  name: 'program',
  initialState: {
    items: [],
    fetchLoading: false,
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
    clearStatus: (state) => {
      state.error = null
      state.success = null
      state.updateError = null
      state.updateSuccess = null
      state.deleteError = null
      state.deleteSuccess = null
    },
    clearFetchError: (state) => {
      state.fetchError = null
    },
    addProgramLocally: (state, action) => {
      state.items.push(action.payload)
    },
    updateProgramLocally: (state, action) => {
      const index = state.items.findIndex(
        (program) => program.id === action.payload.id,
      )

      if (index !== -1) {
        state.items[index] = {
          ...state.items[index],
          ...action.payload.changes,
        }
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getPrograms.pending, (state) => {
        state.fetchLoading = true
        state.fetchError = null
      })
      .addCase(getPrograms.fulfilled, (state, action) => {
        state.fetchLoading = false
        state.items = action.payload
      })
      .addCase(getPrograms.rejected, (state, action) => {
        state.fetchLoading = false
        state.fetchError =
          action.payload ||
          action.error.message ||
          'Unable to load programs. Please try again.'
      })
      .addCase(createProgram.pending, (state) => {
        state.loading = true
        state.error = null
        state.success = null
        state.updateError = null
        state.updateSuccess = null
        state.deleteError = null
        state.deleteSuccess = null
      })
      .addCase(createProgram.fulfilled, (state, action) => {
        state.loading = false
        state.success =
          (typeof action.payload?.message === 'string' &&
            action.payload.message) ||
          'Program created successfully.'
      })
      .addCase(createProgram.rejected, (state, action) => {
        state.loading = false
        state.error =
          action.payload ||
          action.error.message ||
          'Unable to create program. Please try again.'
      })
      .addCase(updateProgram.pending, (state) => {
        state.updateLoading = true
        state.updateError = null
        state.updateSuccess = null
        state.error = null
        state.success = null
        state.deleteError = null
        state.deleteSuccess = null
      })
      .addCase(updateProgram.fulfilled, (state, action) => {
        state.updateLoading = false
        state.updateSuccess =
          (typeof action.payload?.message === 'string' &&
            action.payload.message) ||
          'Program updated successfully.'
      })
      .addCase(updateProgram.rejected, (state, action) => {
        state.updateLoading = false
        state.updateError =
          action.payload ||
          action.error.message ||
          'Unable to update program. Please try again.'
      })
      .addCase(deleteProgram.pending, (state, action) => {
        state.deleteLoadingId = action.meta.arg
        state.deleteError = null
        state.deleteSuccess = null
        state.error = null
        state.success = null
        state.updateError = null
        state.updateSuccess = null
      })
      .addCase(deleteProgram.fulfilled, (state, action) => {
        state.items = state.items.filter(
          (program) => program.id !== action.meta.arg,
        )
        state.deleteLoadingId = null
        state.deleteSuccess =
          (typeof action.payload?.message === 'string' &&
            action.payload.message) ||
          'Program deleted successfully.'
      })
      .addCase(deleteProgram.rejected, (state, action) => {
        state.deleteLoadingId = null
        state.deleteError =
          action.payload ||
          action.error.message ||
          'Unable to delete program. Please try again.'
      })
  },
})

export const {
  addProgramLocally,
  clearFetchError,
  clearStatus,
  updateProgramLocally,
} = programSlice.actions

export default programSlice.reducer
