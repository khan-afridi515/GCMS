import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { loginUser as loginUserRequest } from '../../services/authService'

export const loginUser = createAsyncThunk(
  'auth/loginUser',
  async (credentials, { rejectWithValue }) => {
    try {
      const response = await loginUserRequest(credentials)
      const role = response?.data?.role
      const token = response?.data?.accessToken

      if (role !== 'admin') {
        return rejectWithValue('only admin can login')
      }

      if (!token) {
        return rejectWithValue(response?.message || 'Login response did not include an access token.')
      }

      localStorage.setItem('accessToken', token)

      return response
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || error.message || 'Unable to sign in. Please try again.',
      )
    }
  },
)

const initialState = {
  user: null,
  token: null,
  loading: false,
  error: null,
  isAuthenticated: false,
}

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(loginUser.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading = false
        state.token = action.payload.data.accessToken
        state.isAuthenticated = true
        state.user = null
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload || action.error.message || 'Unable to sign in. Please try again.'
      })
  },
})

export default authSlice.reducer
