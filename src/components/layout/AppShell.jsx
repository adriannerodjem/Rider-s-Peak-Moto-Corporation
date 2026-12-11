import { useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Sidebar from './Sidebar'
import Topbar from './Topbar'
import PageFooter from './PageFooter'
import CommandPalette from './CommandPalette'
import MobileBottomNav from './MobileBottomNav'
import OfflineIndicator from './OfflineIndicator'
import ToastStack from '../ui/ToastStack'
import { useDealer } from '../../context/DealerContext'

const TITLES = [
  ['/units/reserve/confirmed', 'Reservation confirmed'],
  ['/units/reserve', 'Reserve a unit'],
  ['/units', 'Unit inventory'],
  ['/parts/transfer/submitted', 'Transfer requested'],
  ['/parts/transfer', 'Request a transfer'],
  ['/parts', 'Parts & inventory'],
  ['/service/jobs/', 'Job order'],
  ['/service', 'Service board'],
  ['/customers/', 'Customer profile'],
  ['/customers', 'Customers'],
  ['/finance/invoices/', 'Invoice'],
  ['/finance', 'Finance'],
  ['/analytics', 'Analytics'],
  ['/administration', 'Administration'],
]

function titleFor(pathname) {
  if (pathname === '/') return 'Overview'
  const match = TITLES.find(([prefix]) => pathname.startsWith(prefix))
  return match ? match[1] : 'Page not found'
}

export default function AppShell() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const location = useLocation()
  const { notify } = useDealer()

  useEffect(() => {
    setSidebarOpen(false)
    window.scrollTo({ top: 0, behavior: 'instant' })
    document.title = `${titleFor(location.pathname)} · Rider’s Peak`
  }, [location.pathname, location.search])

  // Register the service worker once and tell the user when a new version is
  // ready so stale cached assets never silently shadow a fresh deploy.
  useEffect(() => {
    if (!('serviceWorker' in navigator)) return undefined

    let reloading = false
    const onControllerChange = () => {
      if (reloading) return
      reloading = true
      window.location.reload()
    }
    navigator.serviceWorker.addEventListener('controllerchange', onControllerChange)

    navigator.serviceWorker
      .register('/sw.js', { updateViaCache: 'none' })
      .then((registration) => {
        // Never let an old worker sit idle — check for a new build on every load.
        registration.update().catch(() => {})

        const promptUpdate = (worker) => {
          notify('A new version of Rider’s Peak is ready — refreshing shortly.', 'info')
          window.setTimeout(() => worker.postMessage('SKIP_WAITING'), 2500)
        }

        if (registration.waiting && navigator.serviceWorker.controller) {
          promptUpdate(registration.waiting)
        }

        registration.addEventListener('updatefound', () => {
          const worker = registration.installing
          if (!worker) return
          worker.addEventListener('statechange', () => {
            if (worker.state === 'installed' && navigator.serviceWorker.controller) {
              promptUpdate(worker)
            }
          })
        })
      })
      .catch(() => {
        // Offline or unsupported — the app still runs without a service worker.
      })

    return () =>
      navigator.serviceWorker.removeEventListener('controllerchange', onControllerChange)
  }, [notify])

  return (
    <div className="min-h-screen bg-transparent">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="flex min-h-screen flex-col lg:pl-[210px]">
        <Topbar onMenu={() => setSidebarOpen(true)} />
        <main className="flex flex-1 flex-col px-4 pt-5 sm:px-6 sm:pt-6 pb-14 sm:pb-auto lg:pb-0">
          <div className="page-enter flex-1" key={location.pathname}>
            <Outlet />
          </div>
          <PageFooter className="lg:hidden" />
        </main>
        <MobileBottomNav />
      </div>
      <ToastStack />
      <CommandPalette />
      <OfflineIndicator />
    </div>
  )
}
