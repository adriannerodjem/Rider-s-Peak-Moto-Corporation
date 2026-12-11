import { useState } from 'react'
import PageHeader from '../components/ui/PageHeader'
import StatCard from '../components/ui/StatCard'
import Card from '../components/ui/Card'
import Badge from '../components/ui/Badge'
import { DataTable, TBody, TD, TH, THead, TR } from '../components/ui/Table'
import { useDealer } from '../context/DealerContext'
import { ACCESS_ROLES, INTEGRATIONS } from '../data/seed'
import { formatClock } from '../lib/storage'

export default function Administration() {
  const { activities, invoices, notify, resetWorkspace, savedAt, units } = useDealer()
  const [confirmReset, setConfirmReset] = useState(false)

  const backupRows = [
    {
      label: 'Last recovery point',
      value: savedAt ? `Today, ${formatClock(savedAt)}` : 'Saving…',
    },
    { label: 'RFP recovery targets', value: 'RPO 15 min · RTO 4 hr' },
    { label: 'Uptime target', value: '99.5% · Philippine cloud region' },
    {
      label: 'Workspace records',
      value: `${units.length} units · ${invoices.length} invoices`,
    },
  ]

  const handleReset = () => {
    if (!confirmReset) {
      setConfirmReset(true)
      window.setTimeout(() => setConfirmReset(false), 4000)
      return
    }
    setConfirmReset(false)
    resetWorkspace()
  }

  return (
    <div>
      <PageHeader
        breadcrumbs={[
          { label: 'Administration', to: '/administration' },
          { label: 'Administration' },
        ]}
        title="Administration"
        subtitle="Control access, integrations and business continuity."
      />

      <div className="mt-6 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Active user accounts" value="24" sub="Role-based access across three branches" />
        <StatCard label="Access roles" value="8" sub="Least-privilege permissions" />
        <StatCard label="MFA enrollment" value="100%" sub="Required for every active account" />
        <StatCard label="Offline queue" value="0 pending" sub="Bajada, Matina and Panabo synced" />
      </div>

      <div className="mt-3 grid gap-3 lg:grid-cols-[1.88fr_1fr]">
        <Card className="overflow-hidden">
          <div className="px-4 pb-3 pt-4">
            <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-ink">Access roles</h2>
            <p className="mt-1 text-[10px] text-[#8a94a0]">
              One shared record, with permissions by responsibility.
            </p>
          </div>
          <DataTable minWidth={560}>
            <THead>
              <TH>Role</TH>
              <TH>Primary access</TH>
              <TH>Security</TH>
            </THead>
            <TBody>
              {ACCESS_ROLES.map((role) => (
                <TR key={role.role}>
                  <TD className="font-medium text-ink">{role.role}</TD>
                  <TD>{role.access}</TD>
                  <TD>
                    <Badge tone="green">MFA</Badge>
                  </TD>
                </TR>
              ))}
            </TBody>
          </DataTable>
        </Card>

        <div className="flex flex-col gap-3">
          <Card className="p-5">
            <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-ink">
              Integration health
            </h2>
            <div className="mt-5 space-y-4">
              {INTEGRATIONS.map((integration) => (
                <div key={integration.name} className="grid grid-cols-[150px_1fr] items-start gap-3">
                  <span className="text-[10px] font-medium text-ink">{integration.name}</span>
                  <span className="text-[9px] text-[#3f8b66]">{integration.status}</span>
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-5">
            <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-ink">
              Backup &amp; continuity
            </h2>
            <div className="mt-5 space-y-4">
              {backupRows.map((row) => (
                <div key={row.label} className="grid grid-cols-[150px_1fr] items-start gap-3">
                  <span className="text-[9.5px] text-[#8a94a0]">{row.label}</span>
                  <span className="text-[9.5px] font-medium text-ink">{row.value}</span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>

      <Card className="mt-3 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-ink">
            Recent audit activity
          </h2>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <button
              type="button"
              onClick={handleReset}
              className={
                confirmReset
                  ? 'text-[9px] font-semibold text-accent transition-colors hover:text-accent-dark'
                  : 'text-[9px] font-medium text-[#8a94a0] transition-colors hover:text-[#4f5f6f]'
              }
            >
              {confirmReset ? 'Confirm reset workspace' : 'Reset workspace'}
            </button>
            <button
              type="button"
              onClick={() => notify('Audit trail is append-only · All activity is retained', 'info')}
              className="text-[9px] font-medium text-[#3f8b66] transition-colors hover:text-[#2f7354]"
            >
              Append-only audit trail
            </button>
          </div>
        </div>
        <div className="mt-4 space-y-2.5">
          {activities.slice(0, 2).map((activity, index) => (
            <p key={`${activity.time}-${index}`} className="text-[10px] text-[#4f5f6f]">
              <span className="mr-2 text-[9.5px] text-[#8a94a0]">{activity.time}</span>
              <span className="text-[#b5bdc6]">·</span>
              <span className="ml-2">{activity.text}</span>
            </p>
          ))}
        </div>
      </Card>
    </div>
  )
}
