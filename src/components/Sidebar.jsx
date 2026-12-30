import { NavLink } from 'react-router-dom'

const menuItems = [
  { label: 'Dashboard', to: '/' },
  { label: 'Shinning Star', to: '/shinestar' },
  { label: 'Faculty', to: '/faculty' },
  { label: 'Departments', to: '/departments' },
  { label: 'Programs', to: '/programs' },
  { label: 'Sports Activities', to: '/sports-activities' },
  { label: 'Sports Achievements', to: '/sports-achievements' },
  { label: 'Sports Facilities', to: '/facilities' },
  { label: 'Training Schedule', to: '/training-schedule' },
  { label: 'Gallery', to: '/gallery' },
]

function Sidebar({ onNavigate }) {
  const handleLogout = () => {
    localStorage.removeItem('accessToken')
    onNavigate?.()
  }

  return (
    <aside className="min-h-screen w-[210px] shrink-0 bg-[#096142] px-[10px] py-[18px] font-sans text-white md:fixed md:inset-y-0 md:left-0 md:z-30 md:h-screen md:overflow-y-auto max-md:px-[3px]">
      <h2 className="mb-[50px] ml-[8px] mt-0 text-md font-bold max-md:ml-[3px]">GCMS Admin</h2>

      <nav aria-label="Admin navigation" className="flex flex-col gap-[2px]">
        {menuItems.map(({ label, to }) => (
          <NavLink
            key={to}
            to={to}
            onClick={onNavigate}
            className={({ isActive }) =>
              `block w-full rounded-[6px] px-[8px] py-[7px] text-left text-[14px] max-md:px-[3px] ${
                isActive
                  ? 'bg-white font-semibold text-[#096142]'
                  : 'bg-transparent font-medium text-white hover:bg-white/10'
              }`
            }
          >
            {label}
          </NavLink>
        ))}
      </nav>

      <NavLink
        to="/login"
        onClick={handleLogout}
        className="mt-[14px] block w-full rounded-[6px] px-[8px] py-[7px] text-left text-[14px] font-medium text-white hover:bg-white/10 max-md:px-[3px]"
      >
        Log out
      </NavLink>
    </aside>
  )
}

export default Sidebar
