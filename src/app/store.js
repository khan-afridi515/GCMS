import { configureStore } from '@reduxjs/toolkit'
import achievementReducer from '../features/achievement/achievementSlice'
import activityReducer from '../features/activity/activitySlice'
import authReducer from '../features/auth/authSlice'
import departmentReducer from '../features/department/departmentSlice'
import dashboardReducer from '../features/dashboard/dashboardSlice'
import facilityReducer from '../features/facility/facilitySlice'
import facultyReducer from '../features/faculty/facultySlice'
import galleryReducer from '../features/gallery/gallerySlice'
import programReducer from '../features/program/programSlice'
import shineStarReducer from '../features/shineStar/shineStarSlice'
import trainingScheduleReducer from '../features/trainingSchedule/trainingScheduleSlice'

const store = configureStore({
  reducer: {
    auth: authReducer,
    achievement: achievementReducer,
    activity: activityReducer,
    department: departmentReducer,
    dashboard: dashboardReducer,
    facility: facilityReducer,
    faculty: facultyReducer,
    gallery: galleryReducer,
    program: programReducer,
    shineStar: shineStarReducer,
    trainingSchedule: trainingScheduleReducer,
  },
})

export default store
