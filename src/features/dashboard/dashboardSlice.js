import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { getDashboard as getDashboardRequest } from '../../services/dashboardService'

const emptyDashboard = {
  totalFaculty: 0,
  totalPrograms: 0,
  totalDepartments: 0,
  facultyByDepartment: [],
  facultyByJobTitle: [],
  programsByDuration: [],
}

const toCount = (value) => {
  const count = Number(value)
  return Number.isFinite(count) && count >= 0 ? count : 0
}

const toChartData = (value, labelKey) =>
  Array.isArray(value)
    ? value
        .filter((item) => item && typeof item === 'object')
        .map((item) => ({
          label: String(item[labelKey] ?? ''),
          count: toCount(item.count),
        }))
        .filter((item) => item.label)
    : []

export const getDashboard = createAsyncThunk(
  'dashboard/getDashboard',
  async (_, { rejectWithValue }) => {
    try {
      const response = await getDashboardRequest()

      console.log("response of dishboard", response);
      const payload = response.data
      const data = payload?.data ?? {}

      return {
        totalFaculty: toCount(data.totalFaculty),
        totalPrograms: toCount(data.totalPrograms),
        totalDepartments: toCount(data.totalDepartments),
        facultyByDepartment: toChartData(data.facultyByDepartment, 'department'),
        facultyByJobTitle: toChartData(data.facultyByJobTitle, 'jobTitle'),
        programsByDuration: toChartData(data.programsByDuration, 'duration'),
      }
    } catch (error) {
      return rejectWithValue({
        type: error.response ? 'server' : 'network',
      })
    }
  },
)

const dashboardSlice = createSlice({
  name: 'dashboard',
  initialState: {
    data: emptyDashboard,
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(getDashboard.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(getDashboard.fulfilled, (state, action) => {
        state.loading = false
        state.data = action.payload
      })
      .addCase(getDashboard.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload || { type: 'server' }
      })
  },
})

export default dashboardSlice.reducer
