import { Check } from 'lucide-react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import PageHeader from '../components/ui/PageHeader'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'
import { useDealer } from '../context/DealerContext'
import { DEMO_RESERVATION } from '../data/seed'
import { peso } from '../lib/format'

const NEXT_STEPS = [
  {
    number: '01',
    title: 'Verify financing documents',
    text: 'Valid ID and proof of income pending.',
  },
  {
    number: '02',
    title: 'Submit for lender approval',
    text: 'Assigned to the Bajada sales team.',
  },
  {
    number: '03',
    title: 'Prepare the unit for release',
    text: 'After approval and balance settlement.',
  },
]

export default function ReservationConfirmed() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const { findReservation, latestReservation, findCustomer } = useDealer()

  const reservation =
    findReservation(params.get('id')) || latestReservation || DEMO_RESERVATION
  const customer = findCustomer(reservation.customerId)

  return (
    <div>
      <PageHeader
        breadcrumbs={[
          { label: 'Unit sales', to: '/units' },
          { label: 'Reservation confirmed' },
        ]}
        title="Reservation confirmed"
        subtitle="The unit is held and the financing checklist is ready."
      />

      <Card className="mt-6 flex items-start gap-5 rounded-[8px] border-transparent bg-green-soft px-7 py-6 shadow-none">
        <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center text-[#34875f]">
          <Check size={19} strokeWidth={2.4} />
        </span>
        <div>
          <h2 className="text-[19px] font-semibold leading-snug tracking-[-0.02em] text-ink">
            Reservation successfully created
          </h2>
          <p className="mt-1.5 text-[10.5px] text-[#4f7a67]">
            {reservation.id} · {reservation.unitLabel || reservation.unitModel} is now held for{' '}
            {reservation.customerName}.
          </p>
        </div>
      </Card>

      <div className="mt-3 grid gap-3 lg:grid-cols-[1.88fr_1fr]">
        <Card className="p-5">
          <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-ink">
            Reservation summary
          </h2>

          <div className="mt-5 grid gap-x-4 gap-y-4 sm:grid-cols-2">
            <div>
              <p className="field-label">Customer</p>
              <div className="field-static">
                {reservation.customerName} · {reservation.customerId}
              </div>
            </div>
            <div>
              <p className="field-label">Reserved unit</p>
              <div className="field-static">{reservation.unitLabel || reservation.unitModel}</div>
            </div>
            <div>
              <p className="field-label">Engine number</p>
              <div className="field-static">{reservation.engine}</div>
            </div>
            <div>
              <p className="field-label">Branch / hold expires</p>
              <div className="field-static">
                {reservation.branch} / {reservation.holdExpires}
              </div>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-[9.5px] text-[#8a94a0]">Deposit recorded</p>
              <p className="mt-1.5 text-[25px] font-semibold leading-none tracking-[-0.025em] text-ink">
                {peso(reservation.deposit, 2)}
              </p>
            </div>
            <p className="pb-0.5 text-[9.5px] text-[#8a94a0]">
              Applied toward {peso(reservation.price, 2)} unit price
            </p>
          </div>
        </Card>

        <Card className="p-5">
          <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-ink">
            What happens next
          </h2>
          <div className="mt-6 space-y-5">
            {NEXT_STEPS.map((step) => (
              <div key={step.number} className="flex gap-2.5">
                <span className="w-4 shrink-0 pt-px text-[9px] font-semibold text-[#4f5f6f]">
                  {step.number}
                </span>
                <div>
                  <p className="text-[11px] font-semibold text-ink">{step.title}</p>
                  <p className="mt-1 text-[9.5px] leading-relaxed text-[#8a94a0]">{step.text}</p>
                </div>
              </div>
            ))}
          </div>
          <p className="mt-7 text-[8.5px] text-[#4f8a70]">
            SMS update queued · Customer consent on record
          </p>
        </Card>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <Button variant="secondary" onClick={() => navigate('/units')}>
          Back to unit inventory
        </Button>
        <Button
          arrow
          onClick={() =>
            navigate(`/customers/${customer?.id || reservation.customerId}`)
          }
        >
          View customer profile
        </Button>
      </div>

      <p className="mt-5 text-[9.5px] text-[#8a94a0]">
        Reservation and customer activity are linked across all three branches.
      </p>
    </div>
  )
}
