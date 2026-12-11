import { ArrowRight } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import PageHeader from '../components/ui/PageHeader'
import StatCard from '../components/ui/StatCard'
import Card, { CardHeader } from '../components/ui/Card'
import Badge from '../components/ui/Badge'
import Button from '../components/ui/Button'
import { DataTable, TBody, TD, TH, THead, TR } from '../components/ui/Table'
import { SALES_BY_BRANCH } from '../data/seed'
import { useDealer } from '../context/DealerContext'
import { formatClock } from '../lib/storage'

const SERIES = ['Bajada', 'Matina', 'Panabo']
const BAR_COLORS = ['#d94b20', '#536a80', '#b8c8d5']
const LEGEND_STYLES = [
  'bg-[#fff2e8] text-[#b5652f]',
  'bg-[#edf2f8] text-[#4b6885]',
  'bg-[#f1f4f8] text-[#6d7f93]',
]

const SNAPSHOT = [
  { branch: 'Bajada', units: 12, jobs: 21, status: 'Synced' },
  { branch: 'Matina', units: 8, jobs: 13, status: 'Synced' },
  { branch: 'Panabo', units: 4, jobs: 4, status: 'Synced' },
]

const CHART_MAX = 330

function SalesChart() {
  return (
    <div className="mt-4 flex gap-2">
      <div className="relative h-[138px] w-6 shrink-0 text-[8px] text-[#a0aab4]">
        {[300, 200, 100, 0].map((value) => (
          <span
            key={value}
            className="absolute right-0 translate-y-1/2 leading-none"
            style={{ bottom: `${(value / CHART_MAX) * 100}%` }}
          >
            {value}
          </span>
        ))}
      </div>
      <div className="min-w-0 flex-1">
        <div className="relative h-[138px] overflow-hidden">
          {[300, 200, 100, 0].map((value) => (
            <div
              key={value}
              className="absolute inset-x-0 border-t border-[#eef1f4]"
              style={{ bottom: `${(value / CHART_MAX) * 100}%` }}
            />
          ))}
          <div className="absolute inset-0 flex items-end justify-between gap-1 px-1">
            {SALES_BY_BRANCH.map((group) => (
              <div key={group.day} className="flex h-full min-w-0 flex-1 items-end justify-center gap-[3.5px]">
                {group.values.map((value, index) => (
                  <div
                    key={SERIES[index]}
                    title={`${SERIES[index]} · ₱${value}k`}
                    className="min-w-0 flex-1 max-w-[11px] rounded-t-[1px] transition-opacity hover:opacity-80 sm:max-w-[12px]"
                    style={{
                      height: `${(value / CHART_MAX) * 100}%`,
                      backgroundColor: BAR_COLORS[index],
                    }}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>
        <div className="mt-2.5 flex justify-between px-0.5">
          {SALES_BY_BRANCH.map((group) => (
            <span key={group.day} className="flex-1 text-center text-[8.5px] text-[#8a94a0]">
              {group.day}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}

export default function Overview() {
  const { setBranch, savedAt } = useDealer()
  const navigate = useNavigate()

  const openBranch = (branch) => {
    setBranch(branch)
    navigate('/units')
  }

  return (
    <div>
      <PageHeader
        breadcrumbs={[{ label: 'Overview' }, { label: 'Today' }]}
        title="Overview"
        subtitle="A clear view of your dealership, across all three branches."
      />

      <div className="mt-6 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Net sales today"
          value="₱486,250"
          sub="↑ 12.4% vs. yesterday"
          subTone="green"
        />
        <StatCard
          label="Units sold this month"
          value="24"
          sub="Across Bajada, Matina and Panabo"
        />
        <StatCard label="Active job orders" value="38" sub="8 ready for release" subTone="green" />
        <StatCard
          label="Parts below reorder point"
          value="18"
          sub="6 need attention today"
          subTone="orange"
        />
      </div>

      <div className="mt-3 grid gap-3 lg:grid-cols-[1.88fr_1fr]">
        <Card className="p-4">
          <CardHeader
            title="Sales by branch"
            subtitle="This week · PHP thousands"
            right={
              <div className="flex flex-wrap items-center gap-1.5">
                {SERIES.map((name, index) => (
                  <span
                    key={name}
                    className={`rounded-[2px] px-2 py-[3px] text-[8.5px] font-semibold ${LEGEND_STYLES[index]}`}
                  >
                    {name}
                  </span>
                ))}
              </div>
            }
          />
          <SalesChart />
        </Card>

        <Card className="flex flex-col p-4">
          <div className="flex items-start justify-between gap-3">
            <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-ink">Needs attention</h2>
            <Badge tone="orange">6 priority items</Badge>
          </div>

          <div className="mt-5">
            <h3 className="text-[11.5px] font-semibold text-ink">Low stock at Matina</h3>
            <p className="mt-1 text-[10px] text-[#8a94a0]">
              Engine oil 10W-40 · 8 of 20 minimum
            </p>
            <Link to="/parts?health=low" className="mt-3 inline-flex">
              <Button variant="secondary" size="sm" arrow>
                Review parts
              </Button>
            </Link>
          </div>

          <div className="my-4 border-t border-line" />

          <div>
            <h3 className="text-[11.5px] font-semibold text-ink">Service reminders due</h3>
            <p className="mt-1 text-[10px] text-[#8a94a0]">
              12 customers have reached six months.
            </p>
            <Link
              to="/customers?filter=Service%20due"
              className="mt-3 inline-flex items-center gap-1.5 text-[10.5px] font-semibold text-accent transition-all hover:gap-2.5"
            >
              Open customer list <ArrowRight size={12} />
            </Link>
          </div>
        </Card>
      </div>

      <div className="mt-3 grid gap-3 lg:grid-cols-[1.88fr_1fr]">
        <Card className="overflow-hidden">
          <CardHeader title="Branch snapshot" className="px-4 pb-2 pt-4" />
          <DataTable minWidth={440} className="mt-1">
            <THead>
              <TH>Branch</TH>
              <TH>Unit sales</TH>
              <TH>Open jobs</TH>
              <TH>Status</TH>
            </THead>
            <TBody>
              {SNAPSHOT.map((row) => (
                <TR key={row.branch} onClick={() => openBranch(row.branch)}>
                  <TD className="py-[16px] font-semibold text-ink">{row.branch}</TD>
                  <TD>{row.units}</TD>
                  <TD>{row.jobs}</TD>
                  <TD>
                    <Badge tone="green">{row.status}</Badge>
                  </TD>
                </TR>
              ))}
            </TBody>
          </DataTable>
        </Card>

        <Card className="flex flex-col p-4">
          <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-ink">
            Pick up where you left off
          </h2>
          <p className="mt-1 text-[10px] text-[#8a94a0]">Jump into your daily workflows.</p>
          <div className="mt-4 flex flex-col gap-2">
            <Link to="/units?status=Available">
              <Button className="w-full" arrow>
                Browse available units
              </Button>
            </Link>
            <Link to="/service">
              <Button variant="secondary" className="w-full" arrow>
                Open service board
              </Button>
            </Link>
          </div>
          <p className="mt-auto border-t border-line pt-3 text-[8.5px] text-[#9aa4ae]">
            All branches synced · Saved {formatClock(savedAt)}
          </p>
        </Card>
      </div>
    </div>
  )
}
