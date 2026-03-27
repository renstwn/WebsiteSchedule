import { Outlet, useLocation } from 'react-router-dom'
import { SidebarProvider } from '../hooks/useSidebar'
import Sidebar from './Sidebar'
import Navbar from './Navbar'

export default function MainLayout() {
  const { pathname } = useLocation()

  return (
    <SidebarProvider>
      <div className="flex h-screen bg-surface-light dark:bg-surface-dark overflow-hidden">
        {/* Sidebar — always rendered, hidden off-screen on mobile */}
        <Sidebar />

        {/* Main area */}
        <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
          <Navbar />

          {/* Page content */}
          <main className="flex-1 overflow-y-auto">
            <div className="bg-page-gradient min-h-full p-4 sm:p-6 lg:p-8">
              <div key={pathname} className="animate-fade-in">
                <Outlet />
              </div>
            </div>
          </main>
        </div>
      </div>
    </SidebarProvider>
  )
}
