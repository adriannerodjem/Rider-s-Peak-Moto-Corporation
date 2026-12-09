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
import { classNames } from '../lib/format'

function partHealth(part) {
  const low = BRANCHES.filter((branch) => part.quantities[branch] < part.reorder)
  return {
    low,
    label: low.length ? `${low[0]} low` : 'Healthy',
    healthy: low.length === 0,
  }
}

export default function PartsInventory() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const { parts, branch, setBranch } = useDealer()
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All categories')
  const [healthOnly, setHealthOnly] = useState(params.get('health') === 'low')

  const categories = ['All categories', ...new Set(parts.map((part) => part.category))]

  const rows = useMemo(() => {
    let result = parts
    if (category !== 'All categories') {
      result = result.filter((part) => part.category === category)
    }
    if (healthOnly) {
      result = result.filter((part) => !partHealth(part).healthy)
    }
    const query = search.trim().toLowerCase()
    if (query) {
      result = result.filter((part) =>
        [part.name, part.sku, part.category, part.bin].join(' ').toLowerCase().includes(query),
      )
    }
    return result
  }, [category, healthOnly, parts, search])

  return (
    <div>
      <PageHeader
        breadcrumbs={[
          { label: 'Parts & inventory', to: '/parts' },
          { label: 'Parts & inventory' },
        ]}
        title="Parts & inventory"
        subtitle="Keep the right parts available, in the right branch."
      />

      <div className="mt-6 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Active SKUs" value="4,200" sub="9,800 including supersessions" />
        <StatCard label="Below reorder point" value="18" sub="6 high-priority stock alerts" />
        <StatCard label="Slow-moving stock" value="₱2.1M" sub="12-month target: ₱1.2M or less" />
        <StatCard label="Open branch transfers" value="3" sub="Awaiting approval or dispatch" />
      </div>

      <Card className="mt-4 flex flex-wrap items-center justify-between gap-4 border-transparent bg-accent-soft px-4 py-3.5 shadow-none">
        <div>
          <p className="text-[11px] font-semibold text-ink">Stock available at another branch</p>
          <p className="mt-1 text-[10px] leading-relaxed text-[#6b5a50]">
            Matina needs Engine oil 10W-40. Bajada has 46 available — transfer before purchasing.
          </p>
        </div>
        <Button
          variant="secondary"
          size="sm"
          arrow
          onClick={() => navigate('/parts/transfer?part=OIL-1040')}
        >
          Request transfer
        </Button>
      </Card>

      <Toolbar className="mt-3">
        <SearchField
          value={search}
          onChange={setSearch}
          placeholder="Part name, SKU, barcode or bin location"
          className="min-w-[200px] sm:max-w-[40%]"
        />
        <FilterPill
          label="Filter by branch"
          value={branch}
          onChange={setBranch}
          options={['All branches', ...BRANCHES]}
        />
        <FilterPill
          label="Filter by category"
          value={category}
          onChange={setCategory}
          options={categories}
        />
        {healthOnly ? (
          <button
            type="button"
            onClick={() => setHealthOnly(false)}
            className="inline-flex h-[27px] items-center gap-1 rounded-[4px] bg-accent px-2.5 text-[9.5px] font-medium text-white transition-colors hover:bg-accent-dark"
          >
            Low stock only ×
          </button>
        ) : null}
        <ToolbarNote>Stock quantities update after receiving.</ToolbarNote>
      </Toolbar>

      <Card className="mt-3 overflow-hidden">
        <div className="border-b border-line px-4 py-3.5">
          <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-ink">Parts catalogue</h2>
        </div>
        <DataTable minWidth={860}>
          <THead>
            <TH>Part / SKU</TH>
            {BRANCHES.map((name) => (
              <TH key={name} className={branch === name ? 'text-ink' : ''}>
                {name}
              </TH>
            ))}
            <TH>Bin</TH>
            <TH>Reorder at</TH>
            <TH>Stock health</TH>
          </THead>
          <TBody>
            {rows.length ? (
              rows.map((part) => {
                const health = partHealth(part)
                return (
                  <TR key={part.id}>
                    <TD>
                      <span className="font-semibold text-ink">{part.name}</span>
                      <span className="text-[#8a94a0]"> · {part.sku}</span>
                    </TD>
                    {BRANCHES.map((name) => (
                      <TD
                        key={name}
                        className={classNames(
                          branch === name && 'bg-[#fbfcfd] font-medium text-ink',
                        )}
                      >
                        {part.quantities[name]}
                      </TD>
                    ))}
                    <TD>{part.bin}</TD>
                    <TD className="whitespace-nowrap">{part.reorder} / branch</TD>
                    <TD>
                      <Badge tone={health.healthy ? 'green' : 'orange'}>{health.label}</Badge>
                    </TD>
                  </TR>
                )
              })
            ) : (
              <tr>
                <td colSpan={8}>
                  <EmptyState
                    title="No parts match this view"
                    message="Try another part name, SKU, category or clear the low-stock filter."
                    action={
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => {
                          setSearch('')
                          setCategory('All categories')
                          setHealthOnly(false)
                        }}
                      >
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

      <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
        <p className="text-[9.5px] text-[#8a94a0]">
          {healthOnly
            ? `Showing ${rows.length} low-stock sample SKUs · Quantity on hand by branch`
            : `Showing ${rows.length} sample SKUs · Quantity on hand by branch`}
        </p>
        <Button
          variant="secondary"
          size="sm"
          arrow
          onClick={() => navigate('/parts/transfer')}
        >
          Open transfer workflow
        </Button>
      </div>
    </div>
  )
}
