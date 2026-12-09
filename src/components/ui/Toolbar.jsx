import { Search } from 'lucide-react'
import { classNames } from '../../lib/format'

export function SearchField({ value, onChange, placeholder, className = '' }) {
  return (
    <div className={classNames('relative flex min-w-0 flex-1 items-center', className)}>
      <Search
        size={12.5}
        strokeWidth={1.8}
        className="pointer-events-none absolute left-0.5 text-[#98a3ae]"
      />
      <input
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className="h-9 w-full min-w-0 rounded-[4px] bg-transparent pl-6 pr-3 text-[11px] text-ink outline-none transition-colors placeholder:text-[#98a3ae] focus:bg-[#fafbfc]"
      />
    </div>
  )
}

export function FilterPill({ label, value, onChange, options, className = '' }) {
  return (
    <div
      className={classNames(
        'relative inline-flex h-[27px] shrink-0 items-center rounded-[4px] bg-[#f0f3f6] px-2.5 text-[9.5px] font-medium text-[#4f5f6f] transition-colors hover:bg-[#e9edf1]',
        className,
      )}
      title={label}
    >
      <span className="pointer-events-none whitespace-nowrap">{value}</span>
      <select
        aria-label={label}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="absolute inset-0 h-full w-full cursor-pointer appearance-none opacity-0"
      >
        {options.map((option) => {
          const item = typeof option === 'string' ? { value: option, label: option } : option
          return (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          )
        })}
      </select>
    </div>
  )
}

export function Toolbar({ children, className = '' }) {
  return (
    <div
      className={classNames(
        'card flex flex-wrap items-center gap-x-3 gap-y-2.5 px-3.5 py-2.5',
        className,
      )}
    >
      {children}
    </div>
  )
}

export function ToolbarNote({ children, className = '' }) {
  return (
    <p
      className={classNames(
        'ml-auto hidden whitespace-nowrap text-[9px] text-[#8a94a0] lg:block',
        className,
      )}
    >
      {children}
    </p>
  )
}

export default Toolbar
