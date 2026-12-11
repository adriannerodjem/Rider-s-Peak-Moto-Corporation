import { LogOut, Menu, Search } from 'lucide-react'
import { USER } from '../../data/seed'
import { useAuth } from '../../context/AuthContext'
import BranchSelect from './BranchSelect'
import Notifications from './Notifications'

const ROLE_LABELS = {
  admin: 'Administrator',
  staff: 'Staff',
  dealer: 'Dealer',
}

export default function Topbar({ onMenu }) {
  const { user, logout } = useAuth()
  const openCommand = () => window.dispatchEvent(new Event('rp:open-command'))

  const displayName = user?.fullName || USER.name
  const displayRole = ROLE_LABELS[user?.role] || user?.role || USER.role
  const displayCompany = user?.businessName || USER.company

  return (
    <header className="sticky top-0 z-30 flex h-[64px] items-center gap-2 border-b border-white/10 bg-[#0B1324] px-3 sm:h-[72px] sm:gap-3 sm:px-6 lg:px-7 shadow-card">
      <button
        type="button"
        onClick={onMenu}
        className="-ml-1 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[7px] text-[#cbd5e1] transition-colors hover:bg-white/10 hover:text-white lg:hidden"
        aria-label="Open navigation"
      >
        <Menu size={20} />
      </button>

      <div className="hidden min-w-0 sm:block">
        <p className="truncate text-[11px] font-bold leading-tight text-white sm:text-[12px]">
          {displayCompany}
        </p>
        <p className="mt-1 text-[9px] leading-none text-[#94a3b8] sm:text-[10px]">
          {USER.location}
        </p>
      </div>

      <div className="ml-auto flex items-center gap-2 sm:gap-3">
        <button
          type="button"
          onClick={openCommand}
          className="hidden items-center gap-2 rounded-[8px] border border-white/15 bg-white/5 px-3 py-1.5 text-[10px] font-semibold text-[#cbd5e1] transition-all hover:border-white/30 hover:text-white md:inline-flex"
          aria-label="Search the workspace (Ctrl K)"
        >
          <Search size={13} />
          <span>Search</span>
          <kbd className="rounded-[4px] border border-white/15 bg-white/10 px-1 py-0.5 text-[9px] font-medium text-[#cbd5e1]">
            Ctrl K
          </kbd>
        </button>

        <Notifications />

        <div className="hidden sm:block">
          <BranchSelect />
        </div>
        <div className="sm:hidden">
          <BranchSelect compact />
        </div>

        <div className="flex items-center gap-2 border-l border-white/10 pl-3 sm:min-w-[150px] sm:pl-4">
          <div className="hidden min-w-0 sm:block">
            <p className="truncate text-[11px] font-bold leading-tight text-white">
              {displayName}
            </p>
            <p className="mt-1 text-[9.5px] leading-none text-[#94a3b8]">{displayRole}</p>
          </div>
          <div
            aria-hidden="true"
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/10 text-[9px] font-bold text-[#7dd3fc] sm:hidden"
          >
            {displayName
              .split(' ')
              .map((part) => part[0])
              .slice(0, 2)
              .join('')}
          </div>
          <button
            type="button"
            onClick={logout}
            aria-label="Sign out"
            title="Sign out"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[7px] border border-white/15 text-[#cbd5e1] transition-colors hover:border-[#fca5a5] hover:bg-white/10 hover:text-[#fca5a5]"
          >
            <LogOut size={14} />
          </button>
        </div>
      </div>
    </header>
  )
}
