import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import {
  createDepartment as createDepartmentRequest,
  deleteDepartment as deleteDepartmentRequest,
  getDepartments as getDepartmentsRequest,
  updateDepartment as updateDepartmentRequest,
} from '../../services/departmentService'

export const getDepartments = createAsyncThunk(
  'department/getDepartments',
  async (_, { rejectWithValue }) => {
    try {
      const response = await getDepartmentsRequest()
      const payload = response.data
      const departments = Array.isArray(payload) ? payload : payload?.data

      if (!Array.isArray(departments)) {
        return rejectWithValue(
          payload?.message || 'The departments response was not a valid list.',
        )
      }

      return departments.map((department) => ({
        ...department,
        id: department._id || department.id,
      }))
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message ||
          error.message ||
          'Unable to load departments. Please try again.',
      )
    }
  },
)

export const createDepartment = createAsyncThunk(
  'department/createDepartment',
  async (departmentData, { rejectWithValue }) => {
    try {
      const response = await createDepartmentRequest(departmentData)
      return response.data
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message ||
          error.message ||
          'Unable to create department. Please try again.',
      )
    }
  },
)

export const updateDepartment = createAsyncThunk(
  'department/updateDepartment',
  async ({ id, departmentData }, { rejectWithValue }) => {
    try {
      const response = await updateDepartmentRequest(id, departmentData)
      return response.data
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message ||
          error.message ||
          'Unable to update department. Please try again.',
      )
    }
  },
)

export const deleteDepartment = createAsyncThunk(
  'department/deleteDepartment',
  async (id, { rejectWithValue }) => {
    try {
      const response = await deleteDepartmentRequest(id)
      return response.data
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message ||
          error.message ||
          'Unable to delete department. Please try again.',
      )
    }
  },
)

const departmentSlice = createSlice({
  name: 'department',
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
      state.fetchError = null
      state.updateError = null
      state.updateSuccess = null
      state.deleteError = null
      state.deleteSuccess = null
    },
    addDepartmentLocally: (state, action) => {
      state.items.push(action.payload)
    },
    updateDepartmentLocally: (state, action) => {
      const index = state.items.findIndex((item) => item.id === action.payload.id)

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
      .addCase(getDepartments.pending, (state) => {
        state.fetchLoading = true
        state.fetchError = null
      })
      .addCase(getDepartments.fulfilled, (state, action) => {
        state.fetchLoading = false
        state.items = action.payload
      })
      .addCase(getDepartments.rejected, (state, action) => {
        state.fetchLoading = false
        state.fetchError =
          action.payload ||
          action.error.message ||
          'Unable to load departments. Please try again.'
      })
      .addCase(createDepartment.pending, (state) => {
        state.loading = true
        state.error = null
        state.success = null
      })
      .addCase(createDepartment.fulfilled, (state, action) => {
        state.loading = false
        state.success =
          action.payload?.message || 'Department created successfully.'
      })
      .addCase(createDepartment.rejected, (state, action) => {
        state.loading = false
        state.error =
          action.payload ||
          action.error.message ||
          'Unable to create department. Please try again.'
      })
      .addCase(updateDepartment.pending, (state) => {
        state.updateLoading = true
        state.updateError = null
        state.updateSuccess = null
        state.error = null
        state.success = null
      })
      .addCase(updateDepartment.fulfilled, (state, action) => {
        state.updateLoading = false
        state.updateSuccess =
          action.payload?.message || 'Department updated successfully.'
      })
      .addCase(updateDepartment.rejected, (state, action) => {
        state.updateLoading = false
        state.updateError =
          action.payload ||
          action.error.message ||
          'Unable to update department. Please try again.'
      })
      .addCase(deleteDepartment.pending, (state, action) => {
        state.deleteLoadingId = action.meta.arg
        state.deleteError = null
        state.deleteSuccess = null
      })
      .addCase(deleteDepartment.fulfilled, (state, action) => {
        state.items = state.items.filter(
          (item) => item.id !== action.meta.arg,
        )
        state.deleteLoadingId = null
        state.deleteSuccess =
          action.payload?.message || 'Department deleted successfully.'
      })
      .addCase(deleteDepartment.rejected, (state, action) => {
        state.deleteLoadingId = null
        state.deleteError =
          action.payload ||
          action.error.message ||
          'Unable to delete department. Please try again.'
      })
  },
})

export const {
  clearStatus,
  addDepartmentLocally,
  updateDepartmentLocally,
} = departmentSlice.actions

export default departmentSlice.reducer
