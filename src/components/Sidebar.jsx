import { NavLink } from 'react-router-dom'
import { useSidebar } from '../hooks/useSidebar'
import useAuth from '../hooks/useAuth'
import { IconHome, IconCalendar, IconFolder, IconClose, IconSettings } from './Icons'

const navItems = [
  { to: '/', label: 'Dashboard', icon: IconHome },
  { to: '/schedule', label: 'Schedule', icon: IconCalendar },
  { to: '/files', label: 'Files', icon: IconFolder },
]

export default function Sidebar() {
  const { isOpen, close } = useSidebar()
  const { user } = useAuth()

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-30 lg:hidden transition-opacity duration-200"
          onClick={close}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed top-0 left-0 z-40 h-full w-60
          bg-white/95 dark:bg-[#0f0f12]/95 backdrop-blur-xl
          border-r border-black/[0.06] dark:border-white/[0.06]
          shadow-[1px_0_8px_-2px_rgba(0,0,0,0.06)] dark:shadow-[1px_0_12px_-2px_rgba(0,0,0,0.4)]
          transform transition-transform duration-200 ease-out
          lg:translate-x-0 lg:static lg:z-auto
          flex flex-col
          ${isOpen ? 'translate-x-0' : '-translate-x-full'}
        `}
      >
        {/* Sidebar Header */}
        <div className="flex items-center justify-between h-14 px-4 border-b border-glass-border-light dark:border-glass-border-dark">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-secondary-900 dark:bg-secondary-100 flex items-center justify-center">
              <span className="text-white dark:text-secondary-900 font-semibold text-xs">M</span>
            </div>
            <span className="text-sm font-semibold text-secondary-900 dark:text-secondary-100 tracking-tight">
              MyApp
            </span>
          </div>
          <button
            onClick={close}
            className="lg:hidden p-1.5 rounded-md text-secondary-400 hover:text-secondary-600 dark:hover:text-secondary-300 hover:bg-secondary-100 dark:hover:bg-secondary-800 transition-colors duration-150"
          >
            <IconClose className="w-4 h-4" />
          </button>
        </div>

        {/* Section label */}
        <div className="px-4 pt-4 pb-1">
          <p className="text-[11px] font-medium text-secondary-400 dark:text-secondary-500 uppercase tracking-wider">
            Menu
          </p>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-2 space-y-0.5">
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              onClick={close}
              className={({ isActive }) =>
                `group relative flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-[13px] font-medium transition-all duration-200 ease-out ${
                  isActive
                    ? 'bg-secondary-100 dark:bg-secondary-800 text-secondary-900 dark:text-secondary-100 scale-[1.01]'
                    : 'text-secondary-500 dark:text-secondary-400 hover:bg-secondary-50 dark:hover:bg-secondary-800/50 hover:text-secondary-700 dark:hover:text-secondary-300 hover:translate-x-0.5 active:scale-[0.98]'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <span className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-4 rounded-r-full bg-primary-500 animate-scale-in" />
                  )}
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{label}</span>
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Divider */}
        <div className="mx-4 border-t border-glass-border-light dark:border-glass-border-dark" />

        {/* Bottom section */}
        <div className="px-2 py-2">
          <button className="group flex items-center gap-2.5 w-full px-2.5 py-2 rounded-lg text-[13px] font-medium text-secondary-500 dark:text-secondary-400 hover:bg-secondary-50 dark:hover:bg-secondary-800/50 hover:text-secondary-700 dark:hover:text-secondary-300 hover:translate-x-0.5 active:scale-[0.98] transition-all duration-200 ease-out">
            <IconSettings className="w-4 h-4" />
            <span>Settings</span>
          </button>
        </div>

        {/* User profile card */}
        <div className="p-3 border-t border-glass-border-light dark:border-glass-border-dark">
            <div className="flex items-center gap-2.5 px-2 py-1.5 rounded-lg hover:bg-secondary-50 dark:hover:bg-secondary-800/50 hover:scale-[1.01] active:scale-[0.98] transition-all duration-200 ease-out cursor-pointer">
            <div className="w-8 h-8 rounded-full bg-secondary-900 dark:bg-secondary-200 flex items-center justify-center text-white dark:text-secondary-900 font-medium text-xs overflow-hidden">
              {user?.photoURL ? (
                <img src={user.photoURL} alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
              ) : (
                (user?.displayName?.[0] || 'U')
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-secondary-900 dark:text-secondary-100 truncate">{user?.displayName || 'User'}</p>
              <p className="text-[11px] text-secondary-400 dark:text-secondary-500 truncate">{user?.email || ''}</p>
            </div>
          </div>
        </div>
      </aside>
    </>
  )
}
