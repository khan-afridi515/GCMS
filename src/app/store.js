import { configureStore } from '@reduxjs/toolkit'
import activityReducer from '../features/activity/activitySlice'
import authReducer from '../features/auth/authSlice'
import departmentReducer from '../features/department/departmentSlice'
import facultyReducer from '../features/faculty/facultySlice'
import programReducer from '../features/program/programSlice'
import shineStarReducer from '../features/shineStar/shineStarSlice'

const store = configureStore({
  reducer: {
    auth: authReducer,
    activity: activityReducer,
    department: departmentReducer,
    faculty: facultyReducer,
    program: programReducer,
    shineStar: shineStarReducer,
  },
})

export default store
