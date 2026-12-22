import { BrowserRouter, Route, Routes } from 'react-router-dom'
import Login from './pages/Login'
import ComingSoonPage from './pages/coming-soon/ComingSoonPage'
import DepartmentsPage from './pages/departments/DepartmentsPage'
import FacultyPage from './pages/faculty/FacultyPage'
import ProgramsPage from './pages/programs/ProgramsPage'
import Shine from './pages/shinestart/shine'
import SportsActivitiesPage from './pages/sports-activities/SportsActivitiesPage'
import SportsAchievementsPage from './pages/sports-achievements/SportsAchievementsPage'
import FacilitiesPage from './pages/facilities/FacilitiesPage'
import TrainingSchedulePage from './pages/training-schedule/TrainingSchedulePage'
import GalleryPage from './pages/gallery/GalleryPage'
import DashboardPage from './pages/dashboard/DashboardPage'
import ProtectedRoute from './protectedRoute'


function App() {

  console.log("deployed url", import.meta.env.VITE_API_BASE_URL );
  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <DashboardPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <DashboardPage />
            </ProtectedRoute>
          }
        />
        <Route path="/login" element={<Login />} />
        <Route
          path="/shinestar"
          element={
            <ProtectedRoute>
              <Shine />
            </ProtectedRoute>
          }
        />
        <Route
          path="/faculty"
          element={
            <ProtectedRoute>
              <FacultyPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/departments"
          element={
            <ProtectedRoute>
              <DepartmentsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/programs"
          element={
            <ProtectedRoute>
              <ProgramsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/sports-activities"
          element={
            <ProtectedRoute>
              <SportsActivitiesPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/sports-achievements"
          element={
            <ProtectedRoute>
              <SportsAchievementsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/facilities"
          element={
            <ProtectedRoute>
              <FacilitiesPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/training-schedule"
          element={
            <ProtectedRoute>
              <TrainingSchedulePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/gallery"
          element={
            <ProtectedRoute>
              <GalleryPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="*"
          element={
            <ProtectedRoute>
              <ComingSoonPage />
            </ProtectedRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  )
}

export default App
