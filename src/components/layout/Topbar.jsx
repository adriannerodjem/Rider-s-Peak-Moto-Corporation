import { Menu } from 'lucide-react'
import { USER } from '../../data/seed'
import BranchSelect from './BranchSelect'

export default function Topbar({ onMenu }) {
  return (
    <header className="sticky top-0 z-30 flex h-[64px] items-center gap-3 border-b border-line bg-white px-4 sm:h-[72px] sm:px-6 lg:px-7">
      <button
        type="button"
        onClick={onMenu}
        className="-ml-1 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[5px] text-[#4f5f6f] transition-colors hover:bg-paper lg:hidden"
        aria-label="Open navigation"
      >
        <Menu size={19} />
      </button>

      <div className="min-w-0">
        <p className="truncate text-[11px] font-semibold leading-tight text-ink sm:text-[12px]">
          {USER.company}
        </p>
        <p className="mt-1 text-[9px] leading-none text-[#8a94a0] sm:text-[10px]">
          {USER.location}
        </p>
      </div>

      <div className="ml-auto flex items-center gap-3 sm:gap-5">
        <span className="hidden items-center rounded-[3px] bg-[#f0f3f6] px-2.5 py-1.5 text-[7.5px] font-semibold uppercase tracking-[0.14em] text-[#7c8794] md:inline-flex">
          Demo workspace
        </span>

        <div className="hidden sm:block">
          <BranchSelect />
        </div>
        <div className="sm:hidden">
          <BranchSelect compact />
        </div>

        <div className="hidden min-w-[120px] border-l border-line pl-5 sm:block">
          <p className="text-[11px] font-semibold leading-tight text-ink">{USER.name}</p>
          <p className="mt-1 text-[9.5px] leading-none text-[#8a94a0]">{USER.role}</p>
        </div>
      </div>
    </header>
  )
}
