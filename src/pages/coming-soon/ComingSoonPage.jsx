import { useLocation } from 'react-router-dom'
import AdminLayout from '../../components/AdminLayout'

const sectionTitles = {
  departments: 'Departments',
  programs: 'Programs',
  'sports-activities': 'Sports Activities',
  'sports-achievements': 'Sports Achievements',
  facilities: 'Facilities',
  'training-schedule': 'Training Schedule',
  gallery: 'Gallery',
}

function ComingSoonPage() {
  const { pathname } = useLocation()
  const section = pathname.split('/').pop()
  const title = sectionTitles[section] || 'Page not found'

  return (
    <AdminLayout>
      <main className="min-h-screen flex-1 bg-[#f7f5f0] px-[25px] py-[24px] font-sans text-[#17231f] max-[640px]:px-4 max-[640px]:py-5">
        <h1 className="mb-3 mt-0 text-[28px] font-semibold">{title}</h1>
        <p className="text-sm text-[#555]">This section is coming soon.</p>
      </main>
    </AdminLayout>
  )
}

export default ComingSoonPage
