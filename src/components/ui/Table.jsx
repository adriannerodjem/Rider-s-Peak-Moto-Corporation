import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react'
import { classNames } from '../../lib/format'

export function DataTable({ children, minWidth = 760, className = '' }) {
  return (
    <div className="table-scroll">
      <table
        className={classNames('group/table w-full border-collapse text-left', className)}
        style={{ minWidth }}
      >
        {children}
      </table>
    </div>
  )
}

export function THead({ children }) {
  return (
    <thead>
      <tr className="border-b border-line bg-paper-2">{children}</tr>
    </thead>
  )
}

export function TBody({ children }) {
  return <tbody>{children}</tbody>
}

export function TR({ children, className = '', onClick, ...props }) {
  const interactive = Boolean(onClick)
  return (
    <tr
      onClick={onClick}
      className={classNames(
        'border-b border-line transition-colors last:border-0',
        interactive ? 'cursor-pointer hover:bg-[#fafbfc]' : 'hover:bg-[#fafbfc]',
        className,
      )}
      {...props}
    >
      {children}
    </tr>
  )
}

export function TH({
  children,
  className = '',
  align = 'left',
  sortKey,
  sort,
  onSort,
  ...props
}) {
  const active = Boolean(sortKey) && sort?.key === sortKey
  const SortIcon = !active
    ? ArrowUpDown
    : sort.direction === 'asc'
      ? ArrowUp
      : ArrowDown

  return (
    <th
      scope="col"
      className={classNames(
        'whitespace-nowrap px-4 py-[9px] text-[8.5px] font-semibold uppercase leading-none tracking-[0.09em] text-[#8a94a0]',
        align === 'right' && 'text-right',
        align === 'center' && 'text-center',
        sortKey && 'cursor-pointer select-none',
        className,
      )}
      onClick={sortKey ? () => onSort?.(sortKey) : undefined}
      {...props}
    >
      <span
        className={classNames(
          'inline-flex items-center gap-1',
          align === 'right' && 'justify-end',
        )}
      >
        {children}
        {sortKey ? (
          <SortIcon
            size={10}
            className={classNames(
              'transition-opacity',
              active ? 'text-accent opacity-100' : 'opacity-0 group-hover/table:opacity-40',
            )}
          />
        ) : null}
      </span>
    </th>
  )
}

export function TD({ children, className = '', align = 'left', ...props }) {
  return (
    <td
      className={classNames(
        'px-4 py-[12px] text-[12px] leading-snug text-[#4f5f6f]',
        align === 'right' && 'text-right',
        align === 'center' && 'text-center',
        className,
      )}
      {...props}
    >
      {children}
    </td>
  )
}
