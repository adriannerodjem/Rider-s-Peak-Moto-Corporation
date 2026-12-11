import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Archive,
  BarChart3,
  Bike,
  CreditCard,
  CornerDownLeft,
  FileText,
  LayoutGrid,
  Package,
  Search,
  ShieldCheck,
  Users,
  Wrench,
} from 'lucide-react'
import { useDealer } from '../../context/DealerContext'
import { useAuth } from '../../context/AuthContext'
import { JOBS, PARTS } from '../../data/seed'
import { classNames } from '../../lib/format'

const PAGES = [
  { label: 'Overview', meta: 'Dashboard', to: '/', icon: LayoutGrid },
  { label: 'Unit inventory', meta: 'Unit sales', to: '/units', icon: Archive },
  { label: 'Parts & inventory', meta: 'Stock and transfers', to: '/parts', icon: Package },
  { label: 'Service board', meta: 'Job orders', to: '/service', icon: Wrench },
  { label: 'Customers', meta: 'Directory', to: '/customers', icon: Users },
  { label: 'Finance', meta: 'Invoices and collections', to: '/finance', icon: CreditCard },
  { label: 'Analytics', meta: 'Targets and performance', to: '/analytics', icon: BarChart3 },
  { label: 'Administration', meta: 'Access and continuity', to: '/administration', icon: ShieldCheck, roles: ['admin'] },
]

const GROUP_LIMIT = 6

export default function CommandPalette() {
  const navigate = useNavigate()
  const { units, customers, invoices } = useDealer()
  const { role } = useAuth()
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const inputRef = useRef(null)
  const listRef = useRef(null)

  const close = () => {
    setOpen(false)
    setQuery('')
    setActive(0)
  }

  const select = (item) => {
    if (!item) return
    close()
    navigate(item.to)
  }

  // Ctrl/Cmd+K opens the palette; the top-bar trigger dispatches the same event.
  useEffect(() => {
    const handleKey = (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setOpen((current) => !current)
        setQuery('')
        setActive(0)
        return
      }
      if (event.key === 'Escape') close()
    }
    const handleOpen = () => {
      setOpen(true)
      setQuery('')
      setActive(0)
    }
    window.addEventListener('keydown', handleKey)
    window.addEventListener('rp:open-command', handleOpen)
    return () => {
      window.removeEventListener('keydown', handleKey)
      window.removeEventListener('rp:open-command', handleOpen)
    }
  }, [])

  useEffect(() => {
    if (!open) return undefined
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.setTimeout(() => inputRef.current?.focus(), 20)
    return () => {
      document.body.style.overflow = previousOverflow
    }
  }, [open])

  useEffect(() => {
    setActive(0)
  }, [query])

  useEffect(() => {
    if (!open) return
    const node = listRef.current?.querySelector('[data-active="true"]')
    node?.scrollIntoView({ block: 'nearest' })
  }, [active, open])

  const groups = useMemo(() => {
    const term = query.trim().toLowerCase()
    const has = (...values) => values.join(' ').toLowerCase().includes(term)
    const matches = (values) => !term || has(...values)

    const result = []

    const pageItems = PAGES.filter(
      (page) =>
        matches([page.label, page.meta]) &&
        (!page.roles || page.roles.includes(role)),
    ).map((page) => ({
      key: `page-${page.to}`,
      label: page.label,
      meta: page.meta,
      to: page.to,
      icon: page.icon,
    }))
    if (pageItems.length) result.push({ id: 'pages', label: 'Pages', items: pageItems })

    if (term) {
      const unitItems = units
        .filter((unit) => matches([unit.model, unit.color, unit.engine, unit.chassis, unit.branch]))
        .slice(0, GROUP_LIMIT)
        .map((unit) => ({
          key: `unit-${unit.id}`,
          label: `${unit.model} · ${unit.color}`,
          meta: `${unit.engine} · ${unit.branch} · ${unit.status}`,
          to: unit.status === 'Available' ? `/units/reserve?unit=${unit.id}` : '/units',
          icon: Bike,
        }))
      if (unitItems.length) result.push({ id: 'units', label: 'Units', items: unitItems })

      const customerItems = customers
        .filter((customer) => matches([customer.name, customer.id, customer.phone, customer.branch]))
        .slice(0, GROUP_LIMIT)
        .map((customer) => ({
          key: `customer-${customer.id}`,
          label: customer.name,
          meta: `${customer.id} · ${customer.phone} · ${customer.branch}`,
          to: `/customers/${customer.id}`,
          icon: Users,
        }))
      if (customerItems.length) {
        result.push({ id: 'customers', label: 'Customers', items: customerItems })
      }

      const invoiceItems = invoices
        .filter((invoice) => matches([invoice.id, invoice.customer, invoice.status, invoice.branch]))
        .slice(0, GROUP_LIMIT)
        .map((invoice) => ({
          key: `invoice-${invoice.id}`,
          label: invoice.id,
          meta: `${invoice.customer} · ${invoice.status}`,
          to: `/finance/invoices/${invoice.id}`,
          icon: FileText,
        }))
      if (invoiceItems.length) {
        result.push({ id: 'invoices', label: 'Invoices', items: invoiceItems })
      }

      const jobItems = JOBS.filter((job) =>
        matches([job.id, job.customer, job.service, job.branch, job.tech]),
      )
        .slice(0, GROUP_LIMIT)
        .map((job) => ({
          key: `job-${job.id}`,
          label: job.id,
          meta: `${job.customer} · ${job.service}`,
          to: `/service/jobs/${job.id}`,
          icon: Wrench,
        }))
      if (jobItems.length) result.push({ id: 'jobs', label: 'Job orders', items: jobItems })

      const partItems = PARTS.filter((part) =>
        matches([part.name, part.sku, part.category]),
      )
        .slice(0, GROUP_LIMIT)
        .map((part) => ({
          key: `part-${part.id}`,
          label: part.name,
          meta: `${part.sku} · ${part.category}`,
          to: '/parts',
          icon: Package,
        }))
      if (partItems.length) result.push({ id: 'parts', label: 'Parts', items: partItems })
    }

    return result
  }, [customers, invoices, query, role, units])

  const flat = useMemo(() => groups.flatMap((group) => group.items), [groups])

  const handleInputKeyDown = (event) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setActive((current) => Math.min(current + 1, Math.max(flat.length - 1, 0)))
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      setActive((current) => Math.max(current - 1, 0))
    } else if (event.key === 'Enter') {
      event.preventDefault()
      select(flat[active])
    }
  }

  if (!open) return null

  let cursor = -1

  return (
    <div
      className="animate-overlay fixed inset-0 z-[95] flex items-start justify-center bg-[#17242f]/40 p-4 pt-[10vh] backdrop-blur-[2px] sm:pt-[14vh]"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) close()
      }}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Search the workspace"
        className="animate-modal flex max-h-[70vh] w-full max-w-[560px] flex-col overflow-hidden rounded-[8px] border border-[#dde3e9] bg-white shadow-[0_24px_60px_rgba(23,36,47,0.25)]"
      >
        <div className="flex items-center gap-2.5 border-b border-line px-4">
          <Search size={15} className="shrink-0 text-[#8a94a0]" />
          <input
            ref={inputRef}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={handleInputKeyDown}
            placeholder="Search units, customers, invoices, jobs and pages…"
            aria-label="Search the workspace"
            role="combobox"
            aria-expanded="true"
            aria-controls="command-results"
            aria-activedescendant={flat[active] ? `command-${flat[active].key}` : undefined}
            className="h-[46px] min-w-0 flex-1 bg-transparent text-[12.5px] text-ink outline-none placeholder:text-[#aab3bd]"
          />
          <kbd className="hidden rounded-[3px] border border-line bg-paper px-1.5 py-0.5 text-[8.5px] font-medium text-[#8a94a0] sm:block">
            ESC
          </kbd>
        </div>

        <div ref={listRef} id="command-results" role="listbox" className="min-h-0 flex-1 overflow-y-auto py-2">
          {flat.length ? (
            groups.map((group) => (
              <div key={group.id} className="px-2 py-1">
                <p className="px-2 pb-1 pt-1 text-[8px] font-semibold uppercase tracking-[0.14em] text-[#a0aab4]">
                  {group.label}
                </p>
                {group.items.map((item) => {
                  cursor += 1
                  const index = cursor
                  const Icon = item.icon
                  const isActive = index === active
                  return (
                    <button
                      key={item.key}
                      id={`command-${item.key}`}
                      type="button"
                      role="option"
                      aria-selected={isActive}
                      data-active={isActive}
                      onMouseEnter={() => setActive(index)}
                      onClick={() => select(item)}
                      className={classNames(
                        'flex w-full items-center gap-2.5 rounded-[4px] px-2 py-[7px] text-left transition-colors',
                        isActive ? 'bg-[#fff3ec]' : 'hover:bg-paper',
                      )}
                    >
                      <span
                        className={classNames(
                          'inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-[4px]',
                          isActive ? 'bg-white text-accent' : 'bg-[#f3f6f8] text-[#6d7f93]',
                        )}
                      >
                        <Icon size={13} strokeWidth={1.8} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[11.5px] font-medium text-ink">
                          {item.label}
                        </span>
                        <span className="block truncate text-[9px] text-[#8a94a0]">{item.meta}</span>
                      </span>
                      {isActive ? (
                        <CornerDownLeft size={12} className="shrink-0 text-[#b3bdc7]" />
                      ) : null}
                    </button>
                  )
                })}
              </div>
            ))
          ) : (
            <div className="px-5 py-10 text-center">
              <p className="text-[11.5px] font-medium text-ink">No matches for “{query.trim()}”</p>
              <p className="mt-1 text-[9.5px] text-[#8a94a0]">
                Try a unit, customer, invoice, job order or page name.
              </p>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line bg-[#fafbfc] px-4 py-2 text-[8.5px] text-[#8a94a0]">
          <span className="inline-flex items-center gap-1">
            <kbd className="rounded-[3px] border border-line bg-white px-1 py-0.5">↑</kbd>
            <kbd className="rounded-[3px] border border-line bg-white px-1 py-0.5">↓</kbd>
            to navigate
          </span>
          <span className="inline-flex items-center gap-1">
            <kbd className="rounded-[3px] border border-line bg-white px-1 py-0.5">↵</kbd>
            to open
            <span className="mx-1 text-[#c0c8d0]">·</span>
            <kbd className="rounded-[3px] border border-line bg-white px-1 py-0.5">esc</kbd>
            to close
          </span>
        </div>
      </div>
    </div>
  )
}
