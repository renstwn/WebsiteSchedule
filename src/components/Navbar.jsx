import { useState, useRef, useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useSidebar } from '../hooks/useSidebar'
import { useDarkMode } from '../hooks/useDarkMode'
import useAuth from '../hooks/useAuth'
import { IconMenu, IconBell, IconSearch, IconMoon, IconSun, IconSettings, IconLogout, IconUser, IconChevronDown } from './Icons'

const pageTitles = {
  '/': 'Dashboard',
  '/schedule': 'Schedule',
  '/files': 'Files',
}

export default function Navbar() {
  const { toggle } = useSidebar()
  const { isDark, toggle: toggleDark } = useDarkMode()
  const { user, logout } = useAuth()
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const title = pageTitles[pathname] || 'Page'

  const [dropdownOpen, setDropdownOpen] = useState(false)
  const [searchFocused, setSearchFocused] = useState(false)
  const dropdownRef = useRef(null)

  // Close dropdown on outside click
  useEffect(() => {
    function handleClick(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false)
      }
    }
    if (dropdownOpen) document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [dropdownOpen])

  return (
    <header className="sticky top-0 z-20 bg-white/80 dark:bg-[#0f0f12]/80 backdrop-blur-xl border-b border-black/[0.06] dark:border-white/[0.06] shadow-[0_1px_3px_rgba(0,0,0,0.04)] dark:shadow-[0_1px_6px_rgba(0,0,0,0.3)]">
      <div className="flex items-center justify-between h-14 px-4 sm:px-6">
        {/* Left: hamburger + breadcrumb */}
        <div className="flex items-center gap-3">
          <button
            onClick={toggle}
            className="lg:hidden p-1.5 -ml-1 rounded-md text-secondary-400 hover:bg-secondary-100 dark:hover:bg-secondary-800 hover:text-secondary-600 dark:hover:text-secondary-300 transition-colors duration-150"
          >
            <IconMenu />
          </button>
          <div className="flex items-center gap-2 text-sm">
            <span className="text-secondary-400 dark:text-secondary-500 hidden sm:inline">MyApp</span>
            <span className="text-secondary-300 dark:text-secondary-600 hidden sm:inline">/</span>
            <span className="font-medium text-secondary-900 dark:text-secondary-100">{title}</span>
          </div>
        </div>

        {/* Right: actions */}
        <div className="flex items-center gap-1">
          {/* Search bar (desktop) */}
          <div
            className={`hidden sm:flex items-center gap-2 rounded-xl px-3 py-1.5 text-sm border transition-all duration-200 cursor-text ${
              searchFocused
                ? 'border-secondary-300 dark:border-secondary-600 bg-surface-light dark:bg-surface-dark w-64'
                : 'border-glass-border-light dark:border-glass-border-dark bg-secondary-50 dark:bg-secondary-800/50 w-52 hover:border-secondary-300 dark:hover:border-secondary-600'
            }`}
            onClick={() => document.getElementById('navSearch')?.focus()}
          >
            <IconSearch className="w-3.5 h-3.5 shrink-0 text-secondary-400" />
            <input
              id="navSearch"
              type="text"
              placeholder="Search..."
              className="bg-transparent outline-none flex-1 text-sm text-secondary-700 dark:text-secondary-200 placeholder-secondary-400 dark:placeholder-secondary-500"
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setSearchFocused(false)}
            />
            {!searchFocused && (
              <kbd className="text-[10px] text-secondary-400 dark:text-secondary-500 bg-surface-light dark:bg-secondary-700 px-1.5 py-0.5 rounded border border-glass-border-light dark:border-glass-border-dark font-mono">
                ⌘K
              </kbd>
            )}
          </div>

          {/* Search icon (mobile) */}
          <button className="sm:hidden p-2 rounded-md text-secondary-400 hover:bg-secondary-100 dark:hover:bg-secondary-800 hover:text-secondary-600 dark:hover:text-secondary-300 transition-colors duration-150">
            <IconSearch className="w-4 h-4" />
          </button>

          {/* Dark mode toggle */}
          <button
            onClick={toggleDark}
            className="p-2 rounded-md text-secondary-400 hover:bg-secondary-100 dark:hover:bg-secondary-800 hover:text-secondary-600 dark:hover:text-secondary-300 transition-colors duration-150"
            aria-label="Toggle dark mode"
          >
            {isDark ? <IconSun className="w-4 h-4" /> : <IconMoon className="w-4 h-4" />}
          </button>

          {/* Notification */}
          <button className="relative p-2 rounded-md text-secondary-400 hover:bg-secondary-100 dark:hover:bg-secondary-800 hover:text-secondary-600 dark:hover:text-secondary-300 transition-colors duration-150">
            <IconBell className="w-4 h-4" />
            <span className="absolute top-1 right-1 w-2 h-2 bg-primary-500 rounded-full" />
          </button>

          {/* Divider */}
          <div className="hidden sm:block w-px h-5 bg-glass-border-light dark:bg-glass-border-dark mx-1.5" />

          {/* Avatar dropdown */}
          <div className="relative" ref={dropdownRef}>
            <button
              onClick={() => setDropdownOpen(!dropdownOpen)}
              className="flex items-center gap-1.5 p-1 rounded-md hover:bg-secondary-100 dark:hover:bg-secondary-800 transition-colors duration-150"
            >
              <div className="w-7 h-7 rounded-full bg-secondary-900 dark:bg-secondary-200 flex items-center justify-center text-white dark:text-secondary-900 font-medium text-xs overflow-hidden">
                {user?.photoURL ? (
                  <img src={user.photoURL} alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                ) : (
                  (user?.displayName?.[0] || 'U')
                )}
              </div>
              <IconChevronDown className={`hidden sm:block w-3 h-3 text-secondary-400 transition-transform duration-150 ${dropdownOpen ? 'rotate-180' : ''}`} />
            </button>

            {/* Dropdown menu */}
            {dropdownOpen && (
              <div className="absolute right-0 top-full mt-1.5 w-52 bg-white/90 dark:bg-[#1a1a1e]/90 backdrop-blur-xl border border-black/[0.06] dark:border-white/[0.08] rounded-2xl shadow-xl dark:shadow-[0_8px_32px_rgba(0,0,0,0.5)] overflow-hidden animate-scale-in origin-top-right">
                {/* User info */}
                <div className="px-3 py-2.5 border-b border-glass-border-light dark:border-glass-border-dark">
                  <p className="text-sm font-medium text-secondary-900 dark:text-secondary-100 truncate">{user?.displayName || 'User'}</p>
                  <p className="text-xs text-secondary-400 dark:text-secondary-500 mt-0.5 truncate">{user?.email || ''}</p>
                </div>

                {/* Menu items */}
                <div className="p-1">
                  {[
                    { icon: IconUser, label: 'Profile' },
                    { icon: IconSettings, label: 'Settings' },
                  ].map(({ icon: Icon, label }) => (
                    <button
                      key={label}
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-2 w-full px-2.5 py-1.5 rounded-lg text-[13px] text-secondary-600 dark:text-secondary-300 hover:bg-secondary-100 dark:hover:bg-secondary-800 transition-colors duration-150"
                    >
                      <Icon className="w-3.5 h-3.5 text-secondary-400" />
                      {label}
                    </button>
                  ))}
                </div>

                <div className="border-t border-glass-border-light dark:border-glass-border-dark p-1">
                  <button
                    onClick={async () => { setDropdownOpen(false); await logout(); navigate('/login') }}
                    className="flex items-center gap-2 w-full px-2.5 py-1.5 rounded-lg text-[13px] text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors duration-150"
                  >
                    <IconLogout className="w-3.5 h-3.5" />
                    Log out
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}
