import { useState } from 'react'
import Sidebar from './Sidebar'

function AdminLayout({ children }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)
  const closeSidebar = () => setIsSidebarOpen(false)

  return (
    <div className="relative flex min-h-screen">
      <div className="hidden w-[210px] shrink-0 md:block">
        <Sidebar onNavigate={closeSidebar} />
      </div>

      <div className="relative min-w-0 flex-1">
        <div className="border-b border-[#e7e4dc] bg-white px-4 py-3 md:hidden">
          <button
            type="button"
            aria-controls="mobile-sidebar"
            aria-expanded={isSidebarOpen}
            // onClick={() => setIsSidebarOpen((open) => !open)}
            onClick={()=>setIsSidebarOpen(!isSidebarOpen)}
            className="rounded-md bg-[#096142] px-3 py-2 text-sm font-medium text-white hover:bg-[#074e36] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#096142]"
          >
            {isSidebarOpen ? 'Close menu' : 'Open menu'}
          </button>
        </div>

        <div
          id="mobile-sidebar"
          className={`absolute left-0 top-[55px] z-20 shadow-lg md:hidden ${
            isSidebarOpen ? 'block' : 'hidden'
          }`}
        >
          <Sidebar onNavigate={closeSidebar} />
        </div>

        {children}
      </div>
    </div>
  )
}

export default AdminLayout
