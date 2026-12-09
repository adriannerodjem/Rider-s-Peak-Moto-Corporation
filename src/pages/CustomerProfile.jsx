import { useNavigate, useParams } from 'react-router-dom'
import PageHeader from '../components/ui/PageHeader'
import Card from '../components/ui/Card'
import Badge from '../components/ui/Badge'
import Button from '../components/ui/Button'
import { useDealer } from '../context/DealerContext'

export default function CustomerProfile() {
  const { customerId } = useParams()
  const navigate = useNavigate()
  const { customers, findCustomer, jobs } = useDealer()

  const direct = findCustomer(customerId)
  const relatedJob = jobs.find((job) => job.customerId === customerId)

  const customer =
    direct ||
    (relatedJob
      ? {
          id: relatedJob.customerId,
          name: relatedJob.customer,
          branch: relatedJob.branch,
          phone: '+63 917 555 0000',
          address: `${relatedJob.branch}, Davao City`,
          since: '2024',
          sms: 'Recorded',
          lastService: '02 Dec 2026',
          nextService: '02 Jun 2027',
          nextServiceKm: relatedJob.nextKm,
          consentSource: 'Signed registration · 18 Jun 2024',
          reservation: 'No active reservation',
          unit: {
            model: relatedJob.model,
            color: relatedJob.color,
            label: `${relatedJob.model} · ${relatedJob.color}`,
            engine: relatedJob.engine,
            purchased: '18 Jun 2024',
            branch: relatedJob.branch,
          },
          history: [
            {
              date: '02 Dec 2026',
              branch: relatedJob.branch,
              title: `${relatedJob.service} · ${relatedJob.id}`,
              meta: `${relatedJob.mileage} · In progress`,
              active: true,
              jobId: relatedJob.id,
            },
          ],
          latestJobId: relatedJob.id,
        }
      : customers[0])

  if (!customer) return null

  return (
    <div>
      <PageHeader
        breadcrumbs={[
          { label: 'Customers', to: '/customers' },
          { label: 'Customer profile' },
        ]}
        title="Customer profile"
        subtitle="A connected view of ownership, service and communication."
      />

      <Card className="mt-6 flex flex-wrap items-start justify-between gap-5 p-5">
        <div>
          <h2 className="text-[23px] font-semibold leading-tight tracking-[-0.03em] text-ink">
            {customer.name}
          </h2>
          <p className="mt-2 text-[10px] text-[#8a94a0]">
            {customer.id} · Customer since {customer.since} · Home branch {customer.branch}
          </p>
          <Badge className="mt-2.5" tone={customer.sms === 'Recorded' ? 'green' : 'neutral'}>
            {customer.sms === 'Recorded' ? 'SMS consent recorded' : 'SMS not opted in'}
          </Badge>
        </div>
        <div className="sm:text-right">
          <p className="text-[11px] font-semibold text-ink">{customer.phone}</p>
          <p className="mt-1.5 text-[9.5px] text-[#8a94a0]">{customer.address}</p>
          <p className="mt-2 text-[8.5px] text-[#9aa4ae]">Shared customer record · No duplicates</p>
        </div>
      </Card>

      <div className="mt-3 grid gap-3 lg:grid-cols-[1.88fr_1fr]">
        <Card className="p-5">
          <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-ink">
            Service &amp; ownership history
          </h2>

          <div className="mt-5">
            <p className="text-[17px] font-semibold leading-tight tracking-[-0.02em] text-ink">
              {customer.unit.label}
            </p>
            <p className="mt-1 text-[9.5px] text-[#8a94a0]">
              {customer.unit.engine} · Purchased at {customer.unit.branch} ·{' '}
              {customer.unit.purchased}
            </p>
          </div>

          <div className="mt-5 space-y-4">
            {customer.history.map((entry) => (
              <button
                key={`${entry.title}-${entry.date}`}
                type="button"
                onClick={() => entry.jobId && navigate(`/service/jobs/${entry.jobId}`)}
                className={`block w-full border-l-2 pl-4 text-left transition-colors hover:bg-[#fafbfc] ${
                  entry.active ? 'border-accent' : 'border-[#e2e7ec]'
                }`}
              >
                <p className="text-[8.5px] text-[#8a94a0]">
                  {entry.date} · {entry.branch}
                </p>
                <p className="mt-1 text-[11px] font-semibold text-ink">{entry.title}</p>
                <p className="mt-0.5 text-[8.5px] text-[#8a94a0]">{entry.meta}</p>
              </button>
            ))}
          </div>
        </Card>

        <Card className="h-fit p-5">
          <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-ink">
            Customer follow-up
          </h2>

          <p className="mt-5 text-[9px] text-[#8a94a0]">Next recommended service</p>
          <p
            className={`mt-1.5 text-[24px] font-semibold leading-none tracking-[-0.03em] ${
              customer.nextService === 'Overdue' ? 'text-[#c05e2b]' : 'text-ink'
            }`}
          >
            {customer.nextService}
          </p>
          <p className="mt-2 text-[9px] text-[#8a94a0]">or at {customer.nextServiceKm}</p>

          <div className="my-4 border-t border-line" />

          <div>
            <p className="text-[9px] text-[#8a94a0]">Reservation activity</p>
            <p className="mt-1 text-[10.5px] font-semibold text-ink">{customer.reservation}</p>
          </div>

          <div className="mt-4">
            <p className="text-[9px] text-[#8a94a0]">Consent source</p>
            <p className="mt-1 text-[10.5px] font-semibold text-ink">{customer.consentSource}</p>
            {customer.sms === 'Recorded' ? (
              <p className="mt-1.5 text-[9px] text-[#4f8a70]">
                Allowed: service and transaction updates
              </p>
            ) : (
              <p className="mt-1.5 text-[9px] text-[#c05e2b]">
                SMS updates disabled · No consent on record
              </p>
            )}
          </div>

          <p className="mt-3 text-[8.5px] text-[#9aa4ae]">
            No marketing messages without separate consent.
          </p>
        </Card>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <Button variant="secondary" onClick={() => navigate('/customers')}>
          Back to customers
        </Button>
        <Button
          variant="secondary"
          arrow
          onClick={() =>
            customer.latestJobId
              ? navigate(`/service/jobs/${customer.latestJobId}`)
              : navigate('/service')
          }
        >
          View latest job order
        </Button>
        <Button arrow onClick={() => navigate('/units?status=Available')}>
          Browse unit inventory
        </Button>
      </div>

      <p className="mt-5 text-[9.5px] text-[#8a94a0]">
        Personal data shown is fictional demo content. Access follows the user's assigned role.
      </p>
    </div>
  )
}
