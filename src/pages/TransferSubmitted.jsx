import { Check } from 'lucide-react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import PageHeader from '../components/ui/PageHeader'
import Card from '../components/ui/Card'
import Badge from '../components/ui/Badge'
import Button from '../components/ui/Button'
import { useDealer } from '../context/DealerContext'
import { DEMO_TRANSFER } from '../data/seed'

export default function TransferSubmitted() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const { findTransfer, latestTransfer } = useDealer()

  const transfer = findTransfer(params.get('id')) || latestTransfer || DEMO_TRANSFER
  const timeline = [
    { label: `Requested · ${transfer.requestedAt.replace('Today, ', 'Today, ')}`, done: true },
    { label: `Source approval · ${transfer.source}`, done: false },
    { label: 'Dispatch · Stock deducted', done: false },
    { label: `Receive at ${transfer.destination} · Stock added`, done: false },
  ]

  return (
    <div>
      <PageHeader
        breadcrumbs={[
          { label: 'Parts & inventory', to: '/parts' },
          { label: 'Transfer requested' },
        ]}
        title="Transfer requested"
        subtitle="Your request is queued for source-branch approval."
      />

      <Card className="mt-6 flex items-start gap-5 rounded-[8px] border-transparent bg-green-soft px-7 py-6 shadow-none">
        <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center text-[#34875f]">
          <Check size={19} strokeWidth={2.4} />
        </span>
        <div>
          <h2 className="text-[19px] font-semibold leading-snug tracking-[-0.02em] text-ink">
            Transfer request submitted
          </h2>
          <p className="mt-1.5 text-[10.5px] text-[#4f7a67]">
            {transfer.id} · Sent to the {transfer.source} branch manager for approval.
          </p>
        </div>
      </Card>

      <div className="mt-3 grid gap-3 lg:grid-cols-[1.88fr_1fr]">
        <Card className="p-5">
          <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-ink">
            Transfer summary
          </h2>

          <div className="mt-5">
            <p className="field-label">Part</p>
            <div className="field-static">
              {transfer.partName} · {transfer.sku}
            </div>
          </div>

          <div className="mt-4 grid gap-x-4 gap-y-4 sm:grid-cols-2">
            <div>
              <p className="field-label">Route</p>
              <div className="field-static">
                {transfer.source} → {transfer.destination}
              </div>
            </div>
            <div>
              <p className="field-label">Quantity</p>
              <div className="field-static">
                {transfer.quantity} {transfer.unit || 'units'}
              </div>
            </div>
          </div>

          <p className="mt-6 text-[10px] font-semibold text-ink">
            Required by {transfer.requiredBy}
          </p>
          <Badge className="mt-2" tone="orange">
            {transfer.status}
          </Badge>
        </Card>

        <Card className="p-5">
          <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-ink">
            Transfer timeline
          </h2>
          <div className="mt-6 space-y-5">
            {timeline.map((step, index) => (
              <div key={step.label} className="flex items-start gap-2.5">
                {step.done ? (
                  <span className="mt-px flex h-[14px] w-[14px] shrink-0 items-center justify-center text-[#34875f]">
                    <Check size={13} strokeWidth={2.6} />
                  </span>
                ) : (
                  <span className="mt-px w-[14px] shrink-0 text-[8.5px] font-medium text-[#b0b9c2]">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                )}
                <div>
                  <p
                    className={
                      step.done
                        ? 'text-[10.5px] font-semibold text-[#34875f]'
                        : 'text-[10.5px] font-medium text-[#5e6d7c]'
                    }
                  >
                    {step.label}
                  </p>
                </div>
              </div>
            ))}
          </div>
          <p className="mt-7 text-[9px] text-[#8a94a0]">Inventory is unchanged until dispatch.</p>
        </Card>
      </div>

      <div className="mt-5">
        <Button variant="secondary" onClick={() => navigate('/parts')}>
          Back to parts inventory
        </Button>
      </div>

      <p className="mt-6 text-[9.5px] text-[#8a94a0]">
        All activity is recorded in the shared audit trail.
      </p>
    </div>
  )
}
