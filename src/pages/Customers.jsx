import { useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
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

export default function Customers() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const { customers, branch, setBranch } = useDealer()
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState(params.get('filter') || 'All customers')
  const [sort, setSort] = useState(null)

  const rows = useMemo(() => {
    let result = customers
    if (branch !== 'All branches') {
      result = result.filter((customer) => customer.branch === branch)
    }
    if (filter === 'Service due') {
      result = result.filter((customer) => customer.serviceDue)
    } else if (filter === 'SMS recorded') {
      result = result.filter((customer) => customer.sms === 'Recorded')
    } else if (filter === 'Not opted in') {
      result = result.filter((customer) => customer.sms === 'Not opted in')
    }

    const query = search.trim().toLowerCase()
    if (query) {
      result = result.filter((customer) =>
        [customer.name, customer.phone, customer.id, customer.unit?.engine, customer.branch]
          .join(' ')
          .toLowerCase()
          .includes(query),
      )
    }

    if (sort) {
      result = [...result].sort((a, b) => {
        const left = sort.key === 'name' ? a.name : a[sort.key]
        const right = sort.key === 'name' ? b.name : b[sort.key]
        return sort.direction === 'asc'
          ? String(left).localeCompare(String(right))
          : String(right).localeCompare(String(left))
      })
    }

    return result
  }, [branch, customers, filter, search, sort])

  const toggleSort = (key) => {
    setSort((current) =>
      current?.key === key
        ? { key, direction: current.direction === 'asc' ? 'desc' : 'asc' }
        : { key, direction: 'asc' },
    )
  }

  const openProfile = (customer) => navigate(`/customers/${customer.id}`)

  const clearFilters = () => {
    setSearch('')
    setFilter('All customers')
    setSort(null)
    if (branch !== 'All branches') setBranch('All branches')
  }

  return (
    <div>
      <PageHeader
        breadcrumbs={[{ label: 'Customers', to: '/customers' }, { label: 'Customers' }]}
        title="Customers"
        subtitle="One customer history, shared across every branch."
      />

      <div className="mt-6 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Customer records" value="1,248" sub="One identity across three branches" />
        <StatCard label="Service reminders due" value="12" sub="Time or mileage threshold reached" />
        <StatCard label="SMS consent recorded" value="98.4%" sub="Consent-based communication" />
        <StatCard label="Avg. revisit interval" value="7.2 months" sub="Recommended interval: 6 months" />
      </div>

      <Toolbar className="mt-4">
        <SearchField
          value={search}
          onChange={setSearch}
          placeholder="Name, mobile, customer ID or engine number"
          className="min-w-[200px] sm:max-w-[42%]"
        />
        <FilterPill
          label="Filter by branch"
          value={branch}
          onChange={setBranch}
          options={['All branches', ...BRANCHES]}
        />
        <FilterPill
          label="Filter customer segment"
          value={filter}
          onChange={setFilter}
          options={['All customers', 'Service due', 'SMS recorded', 'Not opted in']}
        />
        <ToolbarNote>{customers.length} customer records</ToolbarNote>
      </Toolbar>

      <Card className="mt-3 overflow-hidden">
        <div className="border-b border-line px-4 py-3.5">
          <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-ink">
            Customer directory
          </h2>
        </div>
        <DataTable minWidth={820}>
          <THead>
            <TH sortKey="name" sort={sort} onSort={toggleSort}>
              Customer
            </TH>
            <TH sortKey="branch" sort={sort} onSort={toggleSort}>
              Home branch
            </TH>
            <TH>Last service</TH>
            <TH>Next service</TH>
            <TH>SMS consent</TH>
            <TH aria-label="Actions" />
          </THead>
          <TBody>
            {rows.length ? (
              rows.map((customer) => (
                <TR
                  key={customer.id}
                  className="group"
                  onClick={() => openProfile(customer)}
                  tabIndex={0}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter') openProfile(customer)
                  }}
                >
                  <TD className="font-semibold text-ink">{customer.name}</TD>
                  <TD>{customer.branch}</TD>
                  <TD>{customer.lastService}</TD>
                  <TD className={customer.serviceDue ? 'font-medium text-[#c05e2b]' : ''}>
                    {customer.nextService}
                  </TD>
                  <TD>
                    <Badge tone={customer.sms === 'Recorded' ? 'green' : 'neutral'}>
                      {customer.sms}
                    </Badge>
                  </TD>
                  <TD align="right">
                    <button
                      type="button"
                      onClick={(event) => {
                        event.stopPropagation()
                        openProfile(customer)
                      }}
                      className="inline-flex items-center gap-1 whitespace-nowrap text-[10.5px] font-medium text-accent opacity-0 transition-opacity hover:underline focus:opacity-100 group-hover:opacity-100 max-md:opacity-100"
                    >
                      View profile →
                    </button>
                  </TD>
                </TR>
              ))
            ) : (
              <tr>
                <td colSpan={6}>
                  <EmptyState
                    title="No customers match this view"
                    message="Try another name, mobile number, branch or segment."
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

      <div className="mt-4 space-y-2 text-[9.5px] text-[#8a94a0]">
        <p>Reminder rule: 6 months or the model-specific mileage threshold, whichever comes first.</p>
        <p>SMS reminders are sent only to customers with recorded consent.</p>
      </div>
    </div>
  )
}
