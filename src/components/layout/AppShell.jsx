import { useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Sidebar from './Sidebar'
import Topbar from './Topbar'
import PageFooter from './PageFooter'
import ToastStack from '../ui/ToastStack'

export default function AppShell() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const location = useLocation()

  useEffect(() => {
    setSidebarOpen(false)
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [location.pathname, location.search])

  return (
    <div className="min-h-screen bg-paper">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="flex min-h-screen flex-col lg:pl-[200px]">
        <Topbar onMenu={() => setSidebarOpen(true)} />
        <main className="flex flex-1 flex-col px-4 pt-5 sm:px-6 sm:pt-6">
          <div className="page-enter flex-1" key={location.pathname}>
            <Outlet />
          </div>
          <PageFooter />
        </main>
      </div>
      <ToastStack />
    </div>
  )
}
