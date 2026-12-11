import { Check } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import PageHeader from '../components/ui/PageHeader'
import StatCard from '../components/ui/StatCard'
import Card from '../components/ui/Card'
import Badge from '../components/ui/Badge'
import {
  DataTable,
  TBody,
  TD,
  TH,
  THead,
  TR,
} from '../components/ui/Table'
import { useDealer } from '../context/DealerContext'
import { peso } from '../lib/format'
import { formatClock } from '../lib/storage'

const AGING = [
  { label: 'Current', value: '₱794,000' },
  { label: '1–30 days', value: '₱260,000' },
  { label: '31–60 days', value: '₱124,000' },
  { label: 'Over 60 days', value: '₱62,000' },
]

export default function Finance() {
  const navigate = useNavigate()
  const { invoices, branch, savedAt } = useDealer()

  const rows = invoices
    .filter((invoice) => branch === 'All branches' || invoice.branch === branch)
    .slice(0, 4)

  return (
    <div>
      <PageHeader
        breadcrumbs={[{ label: 'Finance', to: '/finance' }, { label: 'Finance' }]}
        title="Finance"
        subtitle="Invoices, collections and reconciliation in one place."
      />

      <div className="mt-6 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Collections today" value="₱184,920" sub="Cash, GCash, Maya and cards" />
        <StatCard
          label="Receivables outstanding"
          value="₱1.24M"
          sub="₱186,000 overdue > 30 days"
        />
        <StatCard label="Payables due this week" value="₱342,800" sub="8 supplier invoices" />
        <StatCard
          label="QuickBooks sync"
          value="Up to date"
          sub={`Last journal synced ${formatClock(savedAt)}`}
          subTone="green"
        />
      </div>

      <Card className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1.5 border-transparent bg-green-soft px-4 py-3 shadow-none">
        <span className="inline-flex items-center gap-1.5 text-[10.5px] font-semibold text-[#34875f]">
          <Check size={12} strokeWidth={2.6} /> Journals balanced
        </span>
        <span className="text-[9.5px] text-[#5f7f70]">
          Unit sales, parts and service mapped to one ledger. No sync exceptions.
        </span>
      </Card>

      <Card className="mt-3 overflow-hidden">
        <div className="border-b border-line px-4 py-3.5">
          <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-ink">Recent invoices</h2>
        </div>
        <DataTable minWidth={780}>
          <THead>
            <TH className="w-[150px]">Invoice</TH>
            <TH className="w-[180px]">Customer</TH>
            <TH className="w-[105px]">Branch</TH>
            <TH className="w-[100px]">Module</TH>
            <TH className="w-[115px]">Amount</TH>
            <TH className="w-[140px]">Status</TH>
            <TH className="w-[190px]" aria-label="Actions" />
          </THead>
          <TBody>
            {rows.map((invoice) => (
              <TR
                key={invoice.id}
                className="group"
                onClick={() => navigate(`/finance/invoices/${invoice.id}`)}
                tabIndex={0}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') navigate(`/finance/invoices/${invoice.id}`)
                }}
              >
                <TD className="whitespace-nowrap font-medium text-ink">{invoice.id}</TD>
                <TD>{invoice.customer}</TD>
                <TD>{invoice.branch}</TD>
                <TD>{invoice.module}</TD>
                <TD>{peso(invoice.total, 2)}</TD>
                <TD>
                  <Badge tone={invoice.status === 'Paid' ? 'green' : 'orange'}>
                    {invoice.status}
                  </Badge>
                </TD>
                <TD align="left">
                  <button
                    type="button"
                    onClick={(event) => {
                      event.stopPropagation()
                      navigate(`/finance/invoices/${invoice.id}`)
                    }}
                    className={`inline-flex items-center gap-1 whitespace-nowrap text-[10.5px] font-medium text-accent transition-opacity hover:underline ${
                      invoice.status === 'Unpaid'
                        ? 'opacity-100'
                        : 'opacity-0 focus:opacity-100 group-hover:opacity-100 max-md:opacity-100'
                    }`}
                  >
                    View invoice →
                  </button>
                </TD>
              </TR>
            ))}
            {!rows.length ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-[10px] text-[#8a94a0]">
                  No invoices for this branch view.
                </td>
              </tr>
            ) : null}
          </TBody>
        </DataTable>
      </Card>

      <div className="mt-3 grid gap-3 lg:grid-cols-[1.88fr_1fr]">
        <Card className="p-5">
          <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-ink">
            Receivables aging
          </h2>
          <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {AGING.map((item) => (
              <div key={item.label}>
                <p className="text-[9px] text-[#8a94a0]">{item.label}</p>
                <p className="mt-1.5 text-[15px] font-semibold tracking-[-0.02em] text-ink">
                  {item.value}
                </p>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-5">
          <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-ink">
            Payment channels
          </h2>
          <p className="mt-4 text-[10.5px] font-medium text-ink">Cash · GCash · Maya · Cards</p>
          <p className="mt-3 text-[9px] text-[#8a94a0]">Payments are recorded against the linked invoice.</p>
        </Card>
      </div>

    </div>
  )
}
