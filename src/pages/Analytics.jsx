import { useNavigate } from 'react-router-dom'
import PageHeader from '../components/ui/PageHeader'
import StatCard from '../components/ui/StatCard'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'
import ProgressBar from '../components/ui/ProgressBar'
import { DataTable, TBody, TD, TH, THead, TR } from '../components/ui/Table'
import { SUCCESS_TARGETS } from '../data/seed'
import { useDealer } from '../context/DealerContext'
import { formatClock } from '../lib/storage'

const MARGIN = [
  { branch: 'Bajada', value: 19.4, width: 64.7, accent: true },
  { branch: 'Matina', value: 18.1, width: 60.3, accent: false },
  { branch: 'Panabo', value: 17.2, width: 57.3, accent: false },
]

const UTILIZATION = [
  { branch: 'Bajada', value: 82 },
  { branch: 'Matina', value: 78 },
  { branch: 'Panabo', value: 56 },
]

function BarGroup({ rows }) {
  return (
    <div className="mt-5 space-y-4">
      {rows.map((row) => (
        <div key={row.branch} className="grid grid-cols-[42px_1fr_32px] items-center gap-2.5">
          <span className="text-[9px] text-[#8a94a0]">{row.branch}</span>
          <ProgressBar value={row.width ?? row.value} tone={row.accent ? 'accent' : 'blue'} />
          <span className="text-right text-[9px] text-[#8a94a0]">
            {row.value}
            {row.accent === undefined ? '%' : '%'}
          </span>
        </div>
      ))}
    </div>
  )
}

export default function Analytics() {
  const navigate = useNavigate()
  const { savedAt } = useDealer()

  return (
    <div>
      <PageHeader
        breadcrumbs={[{ label: 'Analytics', to: '/analytics' }, { label: 'Analytics' }]}
        title="Analytics"
        subtitle="Operational performance and the targets that matter."
      />

      <div className="mt-6 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Gross margin · Month to date" value="18.6%" sub="Across unit sales, parts and service" />
        <StatCard
          label="Bay utilization"
          value="76%"
          sub="Bajada 82% · Matina 78% · Panabo 56%"
        />
        <StatCard label="Inventory record accuracy" value="92%" sub="12-month target: 97%" />
        <StatCard
          label="Report freshness"
          value={formatClock(savedAt)}
          sub="Live workspace snapshot"
        />
      </div>

      <div className="mt-3 grid gap-3 lg:grid-cols-[1.88fr_1fr]">
        <Card className="overflow-hidden">
          <div className="px-4 pb-3 pt-4">
            <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-ink">
              12-month success targets
            </h2>
            <p className="mt-1 text-[10px] text-[#8a94a0]">
              Baselines and targets from your RFP · Not live results
            </p>
          </div>
          <DataTable minWidth={620}>
            <THead>
              <TH>Measure</TH>
              <TH>RFP baseline</TH>
              <TH>12-month target</TH>
            </THead>
            <TBody>
              {SUCCESS_TARGETS.map((row) => (
                <TR key={row.measure}>
                  <TD className="font-medium text-ink">{row.measure}</TD>
                  <TD>{row.baseline}</TD>
                  <TD className="font-medium text-[#34875f]">{row.target}</TD>
                </TR>
              ))}
            </TBody>
          </DataTable>
        </Card>

        <div className="flex flex-col gap-3">
          <Card className="p-4">
            <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-ink">
              Gross margin by branch
            </h2>
            <p className="mt-1 text-[10px] text-[#8a94a0]">Month to date · Current workspace</p>
            <BarGroup rows={MARGIN} />
          </Card>

          <Card className="p-4">
            <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-ink">
              Bay utilization
            </h2>
            <BarGroup rows={UTILIZATION} />
          </Card>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <Button
          variant="secondary"
          arrow
          onClick={() => navigate('/parts?health=low')}
        >
          Review low-stock parts
        </Button>
        <Button arrow onClick={() => navigate('/service')}>
          Open service board
        </Button>
      </div>

      <p className="mt-5 text-[9.5px] text-[#8a94a0]">
        Review the seven RFP success measures at 30, 90 and 365 days after launch.
      </p>
    </div>
  )
}
