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

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/shinestar" element={<Shine />} />
        <Route path="/faculty" element={<FacultyPage />} />
        <Route path="/departments" element={<DepartmentsPage />} />
        <Route path="/programs" element={<ProgramsPage />} />
        <Route path="/sports-activities" element={<SportsActivitiesPage />} />
        <Route path="/sports-achievements" element={<SportsAchievementsPage />} />
        <Route path="/facilities" element={<FacilitiesPage />} />
        <Route path="/training-schedule" element={<TrainingSchedulePage />} />
        <Route path="/gallery" element={<GalleryPage />} />
        <Route path="*" element={<ComingSoonPage />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
