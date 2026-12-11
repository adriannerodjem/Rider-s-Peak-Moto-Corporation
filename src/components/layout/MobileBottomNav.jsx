import { useLocation, NavLink } from 'react-router-dom'
import { LayoutGrid, Archive, Package, Wrench, Users, CreditCard } from 'lucide-react'
import { classNames } from '../../lib/format'

const MOBILE_TABS = [
  { label: 'Overview', to: '/', icon: LayoutGrid, exact: true },
  { label: 'Units', to: '/units', icon: Archive },
  { label: 'Service', to: '/service', icon: Wrench },
  { label: 'Customers', to: '/customers', icon: Users },
  { label: 'Finance', to: '/finance', icon: CreditCard },
]

export default function MobileBottomNav() {
  const location = useLocation()

  const isActive = (item) =>
    item.exact ? location.pathname === item.to : location.pathname.startsWith(item.to)

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 border-t border-line bg-white/95 backdrop-blur-md flex items-center justify-around px-4 py-3 lg:hidden shadow-[0_-10px_25px_-5px_rgba(0,0,0,0.06)]">
      {MOBILE_TABS.map((item) => {
        const Icon = item.icon
        const active = isActive(item)
        return (
          <NavLink
            key={item.to}
            to={item.to}
            className={classNames(
              'flex flex-col items-center gap-1 text-[10px] font-medium transition-colors',
              active ? 'text-accent-dark' : 'text-[#64748b]',
            )}
            aria-current={active ? 'page' : undefined}
          >
            <Icon size={20} strokeWidth={2} className={classNames(
              'shrink-0 transition-colors',
              active ? 'text-accent-dark' : 'text-[#94a3b8]',
            )} />
            <span className="leading-none">{item.label}</span>
          </NavLink>
        )
      })}
    </nav>
  )
}
