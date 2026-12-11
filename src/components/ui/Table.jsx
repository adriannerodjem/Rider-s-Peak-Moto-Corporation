import { Children, Fragment, isValidElement } from 'react'
import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react'
import { classNames } from '../../lib/format'

/**
 * Renders as a real table on sm+ and as stacked cards on phones, so narrow
 * screens never need horizontal scrolling to read a record.
 */
export function DataTable({ children, minWidth = 760, className = '' }) {
  const { headers, rows } = parseTable(children)

  return (
    <>
      <div className="hidden table-scroll sm:block">
        <table
          className={classNames('group/table w-full border-collapse text-left', className)}
          style={{ minWidth }}
        >
          {children}
        </table>
      </div>

      {rows.length ? (
        <div className="sm:hidden" data-mobile-cards>
          {rows.map((row, index) => (
            <div
              key={row.key ?? `row-${index}`}
              onClick={row.onClick}
              className={classNames(
                'border-b border-line px-4 py-3.5 transition-colors last:border-0',
                row.onClick ? 'cursor-pointer active:bg-[#fafbfc]' : '',
              )}
            >
              <div className="text-[12.5px] font-semibold leading-snug text-ink">
                {row.cells[0]?.children}
              </div>

              <div className="mt-2.5 grid grid-cols-2 gap-x-3 gap-y-2">
                {row.cells.slice(1).map((cell, cellIndex) => {
                  const label = headers[cellIndex + 1]
                  const isEmpty =
                    cell.children === null ||
                    cell.children === undefined ||
                    cell.children === ''
                  if (isEmpty) return null

                  return (
                    <div key={`cell-${cellIndex}`} className={label ? '' : 'col-span-2'}>
                      {label ? (
                        <p className="text-[8.5px] font-semibold uppercase leading-none tracking-[0.09em] text-[#8a94a0]">
                          {label}
                        </p>
                      ) : null}
                      <div
                        className={classNames(
                          'mt-1 text-[11.5px] leading-snug text-[#4f5f6f]',
                          cell.align === 'right' && 'text-right',
                          cell.align === 'center' && 'text-center',
                          cell.className,
                        )}
                      >
                        {cell.children}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      ) : null}
    </>
  )
}

function flatten(children) {
  const nodes = []
  Children.forEach(children, (child) => {
    if (!isValidElement(child)) return
    if (child.type === Fragment) {
      nodes.push(...flatten(child.props.children))
      return
    }
    nodes.push(child)
  })
  return nodes
}

const isRow = (node) => node.type === TR || node.type === 'tr'
const isCell = (node) =>
  node.type === TD || node.type === 'td' || node.type === TH || node.type === 'th'
const isHead = (node) => node.type === THead || node.type === 'thead'
const isBody = (node) => node.type === TBody || node.type === 'tbody'

function parseTable(children) {
  const headers = []
  const rows = []

  for (const node of flatten(children)) {
    if (isHead(node)) {
      const cells = flatten(node.props.children)
      const headRow = cells.find(isRow)
      const headCells = headRow ? flatten(headRow.props.children) : cells
      headCells.forEach((cell) => {
        if (cell.type === TH || cell.type === 'th') {
          headers.push(cell.props.children ?? null)
        }
      })
      continue
    }

    if (isBody(node)) {
      flatten(node.props.children).forEach((rowNode) => {
        if (!isRow(rowNode)) return
        rows.push({
          key: rowNode.key,
          onClick: rowNode.props.onClick,
          cells: flatten(rowNode.props.children)
            .filter(isCell)
            .map((cell) => ({
              children: cell.props.children,
              align: cell.props.align,
              className: cell.props.className,
            })),
        })
      })
    }
  }

  return { headers, rows }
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
