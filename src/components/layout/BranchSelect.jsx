import { useEffect, useRef, useState } from 'react'
import { Check, ChevronDown } from 'lucide-react'
import { useDealer } from '../../context/DealerContext'
import { BRANCHES } from '../../data/seed'
import { classNames } from '../../lib/format'

const OPTIONS = ['All branches', ...BRANCHES]

export default function BranchSelect({ compact = false }) {
  const { branch, setBranch } = useDealer()
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    if (!open) return undefined
    const handlePointerDown = (event) => {
      if (ref.current && !ref.current.contains(event.target)) setOpen(false)
    }
    const handleKey = (event) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', handlePointerDown)
    document.addEventListener('keydown', handleKey)
    return () => {
      document.removeEventListener('mousedown', handlePointerDown)
      document.removeEventListener('keydown', handleKey)
    }
  }, [open])

  const choose = (value) => {
    setOpen(false)
    if (value !== branch) setBranch(value)
  }

  const suffix = branch === 'All branches' ? '3 locations' : '1 location'

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className={classNames(
          'flex items-center justify-between gap-2 rounded-[5px] border border-line-strong bg-white text-left transition-colors hover:border-[#d5dce2] focus-visible:border-[#b9c4ce]',
          compact ? 'h-8 min-w-[112px] px-2 sm:min-w-[132px]' : 'h-10 min-w-[180px] px-3',
        )}
      >
        <span
          className={classNames(
            'truncate font-medium text-ink',
            compact ? 'text-[10px]' : 'text-[11px]',
          )}
        >
          {branch}
          <span className={classNames('font-normal text-[#8a94a0]', compact && 'hidden')}>
            {' '}
            / {suffix}
          </span>
        </span>
        <ChevronDown
          size={12}
          className={classNames('shrink-0 text-[#8a94a0] transition-transform', open && 'rotate-180')}
        />
      </button>

      {open ? (
        <div
          role="listbox"
          aria-label="Select branch"
          className="absolute right-0 z-50 mt-1.5 w-[212px] overflow-hidden rounded-[6px] border border-line-strong bg-white py-1 shadow-menu"
        >
          <p className="px-3 pb-1.5 pt-2 text-[8px] font-semibold uppercase tracking-[0.14em] text-[#a0aab4]">
            Workspace branch
          </p>
          {OPTIONS.map((option) => {
            const selected = option === branch
            return (
              <button
                key={option}
                type="button"
                role="option"
                aria-selected={selected}
                onClick={() => choose(option)}
                className={classNames(
                  'flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-[11px] transition-colors',
                  selected ? 'bg-[#f7f9fb] font-medium text-ink' : 'text-[#4f5f6f] hover:bg-paper',
                )}
              >
                <span>{option}</span>
                {selected ? <Check size={12} className="text-accent" /> : null}
              </button>
            )
          })}
          <div className="mx-3 mt-1 border-t border-line pt-2 pb-1">
            <p className="text-[8.5px] leading-relaxed text-[#9aa4ae]">
              Stock is shared across all three branches.
            </p>
          </div>
        </div>
      ) : null}
    </div>
  )
}
