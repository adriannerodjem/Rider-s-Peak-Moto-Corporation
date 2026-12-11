import { useMemo, useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import PageHeader from '../components/ui/PageHeader'
import StatCard from '../components/ui/StatCard'
import Card from '../components/ui/Card'
import Badge from '../components/ui/Badge'
import Button from '../components/ui/Button'
import EmptyState from '../components/ui/EmptyState'
import { FilterPill, SearchField, Toolbar, ToolbarNote } from '../components/ui/Toolbar'
import { DataTable, TBody, TD, TH, THead, TR } from '../components/ui/Table'
import { useDealer } from '../context/DealerContext'
import { BRANCHES } from '../data/seed'
import { number, peso } from '../lib/format'

export default function UnitInventory() {
  const { units, branch, setBranch } = useDealer()
  const [params] = useSearchParams()
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState(params.get('status') || 'All statuses')
  const [sort, setSort] = useState(null)

  const isFiltered =
    search.trim() !== '' || status !== 'All statuses' || branch !== 'All branches' || Boolean(sort)

  const rows = useMemo(() => {
    let result = units
    if (branch !== 'All branches') {
      result = result.filter((unit) => unit.branch === branch)
    }
    if (status !== 'All statuses') {
      result = result.filter((unit) => unit.status === status)
    }
    const query = search.trim().toLowerCase()
    if (query) {
      result = result.filter((unit) =>
        [
          unit.model,
          unit.color,
          unit.engine,
          unit.chassis,
          unit.branch,
          unit.location,
        ]
          .join(' ')
          .toLowerCase()
          .includes(query),
      )
    }
    if (sort?.key) {
      result = [...result].sort((a, b) => {
        const left = a[sort.key]
        const right = b[sort.key]
        if (typeof left === 'number' && typeof right === 'number') {
          return sort.direction === 'asc' ? left - right : right - left
        }
        return sort.direction === 'asc'
          ? String(left).localeCompare(String(right))
          : String(right).localeCompare(String(left))
      })
    }
    return result
  }, [branch, search, sort, status, units])

  const displayRows = isFiltered ? rows.slice(0, 12) : rows.slice(0, 6)

  const availableCount = units.filter((unit) => unit.status === 'Available').length
  const reservedCount = units.filter((unit) => unit.status === 'Reserved').length

  const toggleSort = (key) => {
    setSort((current) => {
      if (current?.key === key) {
        return current.direction === 'asc'
          ? { key, direction: 'desc' }
          : { key, direction: 'asc' }
      }
      return { key, direction: 'asc' }
    })
  }

  const clearFilters = () => {
    setSearch('')
    setStatus('All statuses')
    setSort(null)
    if (branch !== 'All branches') setBranch('All branches')
  }

  const note = isFiltered
    ? `Showing ${displayRows.length} matching unit${displayRows.length === 1 ? '' : 's'} of ${number(units.length)} in stock`
    : `Showing 6 of ${number(units.length)} units in stock`

  return (
    <div>
      <PageHeader
        breadcrumbs={[{ label: 'Unit sales', to: '/units' }, { label: 'Unit inventory' }]}
        title="Unit inventory"
        subtitle="One registry. Every engine, chassis and branch."
      />

      <div className="mt-6 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Available units"
          value={number(availableCount)}
          sub="Live across all three branches"
        />
        <StatCard
          label="Reserved"
          value={number(reservedCount)}
          sub="Customer holds in progress"
        />
        <StatCard label="Sold this month" value="24" sub="132 units in last 30 days" />
        <StatCard
          label="Financing in progress"
          value="9"
          sub="3 awaiting documents"
          subTone="orange"
        />
      </div>

      <Toolbar className="mt-4">
        <SearchField
          value={search}
          onChange={setSearch}
          placeholder="Model, engine or chassis number"
          className="min-w-[200px] sm:max-w-[40%]"
        />
        <FilterPill
          label="Filter by branch"
          value={branch}
          onChange={setBranch}
          options={['All branches', ...BRANCHES]}
        />
        <FilterPill
          label="Filter by status"
          value={status}
          onChange={setStatus}
          options={['All statuses', 'Available', 'Reserved']}
        />
        <ToolbarNote>Cross-branch stock is visible to everyone</ToolbarNote>
      </Toolbar>

      <Card className="mt-3 overflow-hidden">
        <div className="border-b border-line px-4 py-3.5">
          <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-ink">Unit registry</h2>
        </div>
        <DataTable minWidth={760}>
          <THead>
            <TH sortKey="model" sort={sort} onSort={toggleSort}>
              Model / Unit
            </TH>
            <TH sortKey="engine" sort={sort} onSort={toggleSort}>
              Engine number
            </TH>
            <TH sortKey="branch" sort={sort} onSort={toggleSort}>
              Branch
            </TH>
            <TH sortKey="price" sort={sort} onSort={toggleSort}>
              Price
            </TH>
            <TH sortKey="status" sort={sort} onSort={toggleSort}>
              Status
            </TH>
            <TH>Financing</TH>
            <TH aria-label="Actions" />
          </THead>
          <TBody>
            {displayRows.length ? (
              displayRows.map((unit) => (
                <TR key={unit.id}>
                  <TD className="font-semibold text-ink">
                    {unit.model} · {unit.color}
                  </TD>
                  <TD>{unit.engine}</TD>
                  <TD>{unit.branch}</TD>
                  <TD>{peso(unit.price)}</TD>
                  <TD>
                    <Badge tone={unit.status === 'Available' ? 'green' : 'orange'}>
                      {unit.status}
                    </Badge>
                  </TD>
                  <TD className={unit.financing === '—' ? 'text-[#8a94a0]' : 'text-[#4f5f6f]'}>
                    {unit.financing}
                  </TD>
                  <TD align="right">
                    {unit.status === 'Available' ? (
                      <Link
                        to={`/units/reserve?unit=${unit.id}`}
                        className="inline-flex items-center gap-1 text-[10.5px] font-medium text-[#7b8794] transition-all hover:gap-1.5 hover:text-accent"
                      >
                        Reserve <ArrowRight size={11} />
                      </Link>
                    ) : (
                      <span className="text-[10px] text-[#c0c8d0]">—</span>
                    )}
                  </TD>
                </TR>
              ))
            ) : (
              <tr>
                <td colSpan={7}>
                  <EmptyState
                    title="No units match this search"
                    message="Try a different model, engine number, branch or status."
                    action={
                      <Button variant="secondary" size="sm" onClick={clearFilters}>
                        Clear filters
                      </Button>
                    }
                  />
                </td>
              </tr>
            )}
          </TBody>
        </DataTable>
      </Card>

      <div className="mt-3.5 space-y-2 text-[10px] text-[#8a94a0]">
        <p>{note}</p>
        <p>Select Reserve to place a customer hold on an available unit.</p>
      </div>
    </div>
  )
}
