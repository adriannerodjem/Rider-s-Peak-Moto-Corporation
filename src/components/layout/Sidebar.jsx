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
import { classNames } from '../../lib/format'

const NAV_ITEMS = [
  { label: 'Overview', to: '/', icon: LayoutGrid, exact: true },
  { label: 'Unit sales', to: '/units', icon: Archive },
  { label: 'Parts & inventory', to: '/parts', icon: Package },
  { label: 'Service', to: '/service', icon: Wrench },
  { label: 'Customers', to: '/customers', icon: Users },
  { label: 'Finance', to: '/finance', icon: CreditCard },
  { label: 'Analytics', to: '/analytics', icon: BarChart3 },
  { label: 'Administration', to: '/administration', icon: ShieldCheck },
]

export default function Sidebar({ open, onClose }) {
  const location = useLocation()

  const isActive = (item) =>
    item.exact ? location.pathname === item.to : location.pathname.startsWith(item.to)

  return (
    <>
      <div
        className={classNames(
          'fixed inset-0 z-40 bg-[#0d151c]/50 backdrop-blur-[1px] transition-opacity lg:hidden',
          open ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0',
        )}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        className={classNames(
          'fixed inset-y-0 left-0 z-50 flex w-[200px] flex-col bg-[#17242f] transition-transform duration-200 ease-out lg:translate-x-0',
          open ? 'translate-x-0 shadow-2xl' : '-translate-x-full',
        )}
        aria-label="Primary navigation"
      >
        <div className="relative px-6 pt-7">
          <button
            type="button"
            onClick={onClose}
            className="absolute right-2 top-3 inline-flex h-8 w-8 items-center justify-center rounded-[4px] text-[#8b99a7] hover:bg-[#22313c] hover:text-white lg:hidden"
            aria-label="Close navigation"
          >
            <X size={17} />
          </button>
          <p className="text-[23px] font-bold leading-none tracking-[-0.025em] text-white">
            Rider’s Peak
          </p>
          <p className="mt-2 text-[7.5px] font-medium uppercase leading-none tracking-[0.17em] text-[#93a0ad]">
            Dealer Management
          </p>
          <div className="mt-3.5 h-[2px] w-[26px] bg-accent" />
        </div>

        <p className="mb-2 mt-7 px-6 text-[7.5px] font-semibold uppercase leading-none tracking-[0.17em] text-[#66788a]">
          Workspace
        </p>

        <nav className="flex flex-col gap-0.5 px-3">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon
            const active = isActive(item)
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={onClose}
                className={classNames(
                  'group relative flex h-10 items-center gap-2.5 rounded-[5px] px-3 text-[12px] transition-colors duration-150',
                  active
                    ? 'bg-[#2e3c47] font-medium text-white'
                    : 'text-[#c2cbd4] hover:bg-[#1e2d39] hover:text-white',
                )}
                aria-current={active ? 'page' : undefined}
              >
                {active ? (
                  <span className="absolute inset-y-2 left-0 w-[2px] rounded-full bg-accent" />
                ) : null}
                <Icon
                  size={16}
                  strokeWidth={1.7}
                  className={classNames(
                    'shrink-0 transition-colors',
                    active ? 'text-[#f17a50]' : 'text-[#8b99a7] group-hover:text-[#b9c4ce]',
                  )}
                />
                <span className="truncate">{item.label}</span>
              </NavLink>
            )
          })}
        </nav>

        <div className="mx-6 mt-7 border-t border-[#2b3a45]" />
        <div className="px-6 pt-4">
          <p className="text-[7px] font-medium uppercase leading-[1.6] tracking-[0.15em] text-[#74869a]">
            Three branches. One record.
          </p>
          <p className="mt-1.5 text-[9px] leading-relaxed text-[#a8b4c0]">
            Bajada · Matina · Panabo
          </p>
        </div>

        <div className="mt-auto px-3 pb-6">
          <div className="flex items-center gap-2 rounded-[5px] border border-[#2b4238] bg-[#22332f] px-3 py-2.5">
            <span className="relative flex h-2 w-2 shrink-0">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#6fd3a0] opacity-20" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[#6fd3a0]" />
            </span>
            <span className="text-[9.5px] leading-tight text-[#d6e2da]">All systems synced</span>
          </div>
          <p className="mt-3 px-1 text-[8.5px] text-[#7e8e87]">Last sync 10:42 AM</p>
        </div>
      </aside>
    </>
  )
}
