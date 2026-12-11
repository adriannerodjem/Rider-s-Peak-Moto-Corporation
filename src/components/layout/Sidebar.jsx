import { useEffect, useState } from 'react'
import {
  Archive,
  BarChart3,
  CreditCard,
  LayoutGrid,
  Package,
  ShieldCheck,
  Users,
  Wrench,
  X,
} from 'lucide-react'
import { NavLink, useLocation } from 'react-router-dom'
import { useDealer } from '../../context/DealerContext'
import { useAuth } from '../../context/AuthContext'
import { classNames } from '../../lib/format'
import { formatClock } from '../../lib/storage'

const NAV_ITEMS = [
  { label: 'Overview', to: '/', icon: LayoutGrid, exact: true },
  { label: 'Unit sales', to: '/units', icon: Archive },
  { label: 'Parts & inventory', to: '/parts', icon: Package },
  { label: 'Service', to: '/service', icon: Wrench },
  { label: 'Customers', to: '/customers', icon: Users },
  { label: 'Finance', to: '/finance', icon: CreditCard },
  { label: 'Analytics', to: '/analytics', icon: BarChart3 },
  { label: 'Administration', to: '/administration', icon: ShieldCheck, roles: ['admin'] },
]

export default function Sidebar({ open, onClose }) {
  const location = useLocation()
  const { savedAt } = useDealer()
  const { role } = useAuth()
  const navItems = NAV_ITEMS.filter(
    (item) => !item.roles || item.roles.includes(role),
  )
  const [online, setOnline] = useState(() =>
    typeof navigator === 'undefined' ? true : navigator.onLine,
  )

  useEffect(() => {
    const goOnline = () => setOnline(true)
    const goOffline = () => setOnline(false)
    window.addEventListener('online', goOnline)
    window.addEventListener('offline', goOffline)
    return () => {
      window.removeEventListener('online', goOnline)
      window.removeEventListener('offline', goOffline)
    }
  }, [])

  const isActive = (item) =>
    item.exact ? location.pathname === item.to : location.pathname.startsWith(item.to)

  return (
    <>
      <div
        className={classNames(
          'fixed inset-0 z-40 bg-[var(--color-ink)]/60 backdrop-blur-[1px] transition-opacity lg:hidden',
          open ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0',
        )}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        className={classNames(
          'fixed inset-y-0 left-0 z-50 flex w-[210px] flex-col bg-[var(--color-ink)] border-r border-[var(--color-line-strong)]/60 transition-transform duration-300 ease-out lg:translate-x-0',
          open ? 'translate-x-0 shadow-menu' : '-translate-x-full',
        )}
        aria-label="Primary navigation"
      >
        <div className="relative px-6 pt-8">
          <button
            type="button"
            onClick={onClose}
            className="absolute right-3 top-4 inline-flex h-9 w-9 items-center justify-center rounded-[7px] text-[#94a3b8] hover:bg-[#1e293b] hover:text-white lg:hidden"
            aria-label="Close navigation"
          >
            <X size={18} />
          </button>
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-[9px] bg-accent/10 text-accent">
              <span className="text-[16px]">🏍️</span>
            </div>
            <div>
              <p className="text-[20px] font-bold leading-none tracking-[-0.02em] text-white">
                Rider’s Peak
              </p>
              <p className="mt-1 text-[8px] font-semibold uppercase tracking-[0.18em] text-[#94a3b8]">
                Dealer Management
              </p>
            </div>
          </div>
          <div className="mt-4 h-[1px] w-[30px] bg-accent" />
        </div>

        <p className="mb-2 mt-9 px-6 text-[8px] font-semibold uppercase leading-none tracking-[0.18em] text-[#64748b]">
          Workspace
        </p>

        <nav className="flex flex-col gap-0.5 px-3">
          {navItems.map((item) => {
            const Icon = item.icon
            const active = isActive(item)
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={onClose}
                className={classNames(
                  'group relative flex h-11 items-center gap-3 rounded-[9px] px-3.5 py-1.5 text-[12px] transition-all duration-200',
                  active
                    ? 'bg-[var(--color-bg-soft)] border border-[var(--color-accent-border)] font-medium text-[var(--color-accent-dark)] shadow-[0_0_0_1px_rgba(23,36,47,0.28)]'
                    : 'text-[var(--color-faint)] hover:bg-[var(--color-bg-soft)]/40 hover:text-[var(--color-accent)]',
                )}
                aria-current={active ? 'page' : undefined}
              >
                {active ? (
                  <span className="absolute inset-y-1 left-0 w-[2px] rounded-full bg-accent-dark" />
                ) : null}
                <Icon
                  size={17}
                  strokeWidth={1.8}
                  className={classNames(
                    'shrink-0 transition-colors',
                    active ? 'text-accent-dark' : 'text-[var(--color-faint)] group-hover:text-[var(--color-accent)]',
                  )}
                />
                <span className="truncate">{item.label}</span>
              </NavLink>
            )
          })}
        </nav>

        <div className="mx-6 mt-9 border-t border-[#1e293b]/50" />
        <div className="px-6 pt-5">
          <p className="text-[7px] font-semibold uppercase leading-[1.6] tracking-[0.16em] text-[#64748b]">
            Three branches. One record.
          </p>
          <p className="mt-1.5 text-[9px] leading-relaxed text-[#94a3b8]">
            Bajada · Matina · Panabo
          </p>
        </div>

        <div className="mt-auto px-3 pb-8">
          <div
            className={classNames(
              'flex items-center gap-2 rounded-[8px] border px-3 py-2.5',
              online
                ? 'border-[#15803d]/40 bg-[#ecfdf5]/40'
                : 'border-[#d97706]/40 bg-[#fffbeb]/40',
            )}
          >
            <span className="relative flex h-2 w-2 shrink-0">
              {online ? (
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#15803d] opacity-25" />
              ) : null}
              <span
                className={classNames(
                  'relative inline-flex h-2 w-2 rounded-full',
                  online ? 'bg-[#15803d]' : 'bg-[#d97706]',
                )}
              />
            </span>
            <span
              className={classNames(
                'text-[9px] leading-tight font-medium',
                online ? 'text-[#15803d]' : 'text-accent-dark',
              )}
            >
              {online ? 'Connected · all systems synced' : 'Offline · this device only'}
            </span>
          </div>
          <p className="mt-3 px-1 text-[8px] text-[#64748b]">
            {online
              ? `Last saved ${formatClock(savedAt) || 'just now'}`
              : 'Reconnect to save new changes'}
          </p>
        </div>
      </aside>
    </>
  )
}
