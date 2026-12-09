import { useMemo, useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import PageHeader from '../components/ui/PageHeader'
import StatCard from '../components/ui/StatCard'
import { FilterPill, Toolbar } from '../components/ui/Toolbar'
import { useDealer } from '../context/DealerContext'
import { BRANCHES } from '../data/seed'
import { classNames } from '../lib/format'

const COLUMNS = [
  { id: 'checkin', title: 'Check-in', count: 8, tone: 'text-[#7d8996]' },
  { id: 'progress', title: 'In progress', count: 16, tone: 'text-[#4b76a8]' },
  { id: 'parts', title: 'Awaiting parts', count: 6, tone: 'text-[#c47a42]' },
  { id: 'ready', title: 'Ready for release', count: 8, tone: 'text-[#4f9a74]' },
]

const TIME_TONES = {
  neutral: 'bg-[#f0f3f6] text-[#5e6d7c]',
  blue: 'bg-[#ebf3fe] text-[#4b76a8]',
  orange: 'bg-[#fff2e8] text-[#bf6c34]',
  green: 'bg-[#e8f5ee] text-[#3f8b66]',
}

export default function ServiceBoard() {
  const { jobs, branch, setBranch } = useDealer()
  const [technician, setTechnician] = useState('All technicians')

  const technicians = ['All technicians', ...new Set(jobs.map((job) => job.tech))]

  const filteredJobs = useMemo(
    () =>
      jobs.filter((job) => {
        if (branch !== 'All branches' && job.branch !== branch) return false
        if (technician !== 'All technicians' && job.tech !== technician) return false
        return true
      }),
    [branch, jobs, technician],
  )

  return (
    <div>
      <PageHeader
        breadcrumbs={[{ label: 'Service', to: '/service' }, { label: 'Service board' }]}
        title="Service board"
        subtitle="Keep every job moving, from check-in to release."
      />

      <div className="mt-6 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Active jobs" value="38" />
        <StatCard label="Ready for release" value="8" />
        <StatCard label="Avg. turnaround" value="1.8 days" />
        <StatCard label="Bay utilization" value="76%" />
      </div>

      <Toolbar className="mt-4">
        <p className="whitespace-nowrap text-[8.5px] font-semibold uppercase tracking-[0.1em] text-[#5e6d7c]">
          Today <span className="px-1 text-[#b5bdc6]">/</span> 02 Dec 2026
        </p>
        <div className="flex items-center gap-2.5">
          <FilterPill
            label="Filter by branch"
            value={branch}
            onChange={setBranch}
            options={['All branches', ...BRANCHES]}
          />
          <FilterPill
            label="Filter by technician"
            value={technician}
            onChange={setTechnician}
            options={technicians}
          />
        </div>
        <p className="ml-auto hidden whitespace-nowrap text-[9px] text-[#8a94a0] lg:block">
          Showing {filteredJobs.length} sample cards of 38 active jobs
        </p>
      </Toolbar>

      <div className="mt-3 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
        {COLUMNS.map((column) => {
          const columnJobs = filteredJobs.filter((job) => job.column === column.id)
          return (
            <section
              key={column.id}
              className="rounded-[6px] bg-[#eef1f5] p-2"
              aria-label={column.title}
            >
              <div className="flex items-center justify-between px-1.5 pb-2.5 pt-1.5">
                <h2 className="text-[11px] font-semibold text-[#4a5a69]">{column.title}</h2>
                <span className={classNames('text-[9px] font-medium', column.tone)}>
                  {column.count}
                </span>
              </div>
              <div className="flex flex-col gap-2">
                {columnJobs.map((job) => (
                  <Link
                    key={job.id}
                    to={`/service/jobs/${job.id}`}
                    className="group relative block rounded-[6px] border border-[#e5e9ed] bg-white p-3 shadow-[0_1px_2px_rgba(23,36,47,0.05)] transition-all duration-150 hover:-translate-y-px hover:border-[#ccd5dd] hover:shadow-[0_4px_12px_rgba(23,36,47,0.08)]"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-[8.5px] text-[#8a94a0]">{job.short}</span>
                      {job.featured ? (
                        <span className="inline-flex items-center gap-1 text-[8px] font-semibold text-accent">
                          Open job <ArrowRight size={9} />
                        </span>
                      ) : null}
                    </div>
                    <p className="mt-1.5 text-[12.5px] font-semibold leading-snug text-ink">
                      {job.model} · {job.color}
                    </p>
                    <p className="mt-1 text-[10px] text-[#8a94a0]">{job.customer}</p>
                    <p className="mt-3 text-[10px] font-semibold text-[#3b4b5a]">{job.service}</p>
                    <p className="mt-3 text-[8.5px] text-[#9aa4ae]">
                      {job.branch} · {job.bay} · {job.tech}
                    </p>
                    <span
                      className={classNames(
                        'mt-2.5 inline-flex rounded-[3px] px-2 py-[4px] text-[8px] font-medium',
                        TIME_TONES[job.timeTone] || TIME_TONES.neutral,
                      )}
                    >
                      {job.time}
                    </span>
                  </Link>
                ))}
                {!columnJobs.length ? (
                  <div className="rounded-[5px] border border-dashed border-[#d6dde3] px-3 py-8 text-center text-[8.5px] text-[#9aa4ae]">
                    No jobs in this view
                  </div>
                ) : null}
              </div>
            </section>
          )
        })}
      </div>

      <p className="mt-4 text-[9.5px] text-[#8a94a0]">
        Select JO-1108 in Ready for release to inspect the job record and invoice.
      </p>
    </div>
  )
}
