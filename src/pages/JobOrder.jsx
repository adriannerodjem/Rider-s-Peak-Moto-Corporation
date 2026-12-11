import { useMemo, useState } from 'react'
import { Check, Circle } from 'lucide-react'
import { useNavigate, useParams } from 'react-router-dom'
import PageHeader from '../components/ui/PageHeader'
import Card from '../components/ui/Card'
import Badge, { statusTone } from '../components/ui/Badge'
import Button from '../components/ui/Button'
import Modal from '../components/ui/Modal'
import { DataTable, TBody, TD, TH, THead, TR } from '../components/ui/Table'
import { useDealer } from '../context/DealerContext'
import { classNames, peso } from '../lib/format'

const STATUS_LABELS = {
  checkin: 'Checked in',
  progress: 'In progress',
  parts: 'Awaiting parts',
  ready: 'Ready for release',
}

const CHECKLISTS = [
  { key: 'technician', label: 'Technician work completed' },
  { key: 'quality', label: 'Quality inspection passed' },
  { key: 'parts', label: 'Parts consumption recorded' },
  { key: 'sms', label: 'SMS ready-for-release queued' },
]

export default function JobOrder() {
  const { jobId } = useParams()
  const navigate = useNavigate()
  const { jobs, findCustomer, findInvoice, recordPayment } = useDealer()

  const job = jobs.find((item) => item.id === jobId) || jobs.find((item) => item.id === 'JO-2026-1108')
  const invoice = findInvoice(job?.invoiceId)
  const customer = findCustomer(job?.customerId)

  const [paymentOpen, setPaymentOpen] = useState(false)
  const [method, setMethod] = useState('Cash')

  const isReady = job?.column === 'ready'
  const isPaid = invoice?.status === 'Paid'

  const checklistState = useMemo(
    () => ({
      technician: isReady || job?.column === 'progress',
      quality: isReady,
      parts: isReady || job?.column === 'progress',
      sms: isReady,
    }),
    [isReady, job?.column],
  )

  if (!job) return null

  const customerPhone = customer?.phone || '+63 917 555 0142'
  const customerId = customer?.id || job.customerId || 'CUS-001284'
  const total = invoice?.total ?? job.lineItems.reduce((sum, item) => sum + item.amount * item.qty, 0)

  const handlePayment = () => {
    if (!invoice) return
    recordPayment(invoice.id, method)
    setPaymentOpen(false)
  }

  return (
    <div>
      <PageHeader
        breadcrumbs={[{ label: 'Service', to: '/service' }, { label: `Job order · ${job.id}` }]}
        title={`Job order · ${job.id}`}
        subtitle={`Digital job record · ${job.branch} branch`}
      />

      <Card className="mt-6 flex flex-wrap items-center gap-x-12 gap-y-3 px-4 py-3">
        <Badge tone={statusTone(STATUS_LABELS[job.column])}>{STATUS_LABELS[job.column]}</Badge>
        <p className="text-[9.5px] text-[#8a94a0]">Checked in {job.checkedIn}</p>
        <p className="text-[9.5px] text-[#8a94a0]">Completed {job.completed}</p>
        <p className="ml-auto text-[10.5px] font-semibold text-ink">{job.branch}</p>
      </Card>

      <div className="mt-3 grid gap-3 lg:grid-cols-[1.88fr_1fr]">
        <div className="flex min-w-0 flex-col gap-3">
          <Card className="p-5">
            <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-ink">
              Customer &amp; unit
            </h2>
            <div className="mt-5 grid gap-x-4 gap-y-5 sm:grid-cols-2">
              <div>
                <p className="text-[9px] text-[#8a94a0]">Customer</p>
                <p className="mt-1 text-[11.5px] font-semibold text-ink">{job.customer}</p>
                <p className="mt-2 text-[9px] text-[#8a94a0]">
                  {customerPhone} · {customerId}
                </p>
              </div>
              <div>
                <p className="text-[9px] text-[#8a94a0]">Vehicle</p>
                <p className="mt-1 text-[11.5px] font-semibold text-ink">
                  {job.model} · {job.color}
                </p>
                <p className="mt-2 text-[9px] text-[#8a94a0]">
                  {job.engine} · {job.mileage}
                </p>
              </div>
            </div>
          </Card>

          <Card className="overflow-hidden">
            <div className="border-b border-line px-4 py-3.5">
              <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-ink">
                Work performed &amp; parts consumed
              </h2>
            </div>
            <DataTable minWidth={560}>
              <THead>
                <TH>Description</TH>
                <TH align="center">Qty</TH>
                <TH align="right">Amount</TH>
              </THead>
              <TBody>
                {job.lineItems.map((item) => (
                  <TR key={item.description}>
                    <TD>
                      <span className="inline-flex items-center gap-2">
                        <Check size={11} strokeWidth={2.4} className="text-[#34875f]" />
                        {item.description}
                      </span>
                    </TD>
                    <TD align="center">{item.qty}</TD>
                    <TD align="right" className="font-medium text-ink">
                      {peso(item.amount, 2)}
                    </TD>
                  </TR>
                ))}
              </TBody>
            </DataTable>
            <div className="px-4 py-4">
              <p className="text-[9.5px] text-[#4f8a70]">
                Parts deducted from {job.branch} stock · No warranty claim
              </p>
            </div>
          </Card>
        </div>

        <Card className="flex h-fit flex-col p-5">
          <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-ink">
            Release checklist
          </h2>

          <div className="mt-10 space-y-5">
            {CHECKLISTS.map((item) => {
              const done = checklistState[item.key]
              return (
                <div key={item.key} className="flex items-center gap-2.5">
                  <Check
                    size={12}
                    strokeWidth={2.4}
                    className={done ? 'text-[#34875f]' : 'text-[#c3ccd4]'}
                  />
                  <span
                    className={classNames(
                      'text-[10px]',
                      done ? 'text-[#3e8461]' : 'text-[#b0b9c2]',
                    )}
                  >
                    {item.label}
                  </span>
                </div>
              )
            })}

            {isPaid ? (
              <div className="flex items-center gap-2.5">
                <Check size={12} strokeWidth={2.4} className="text-[#34875f]" />
                <span className="text-[10px] text-[#3e8461]">Payment recorded</span>
              </div>
            ) : isReady ? (
              <button
                type="button"
                onClick={() => setPaymentOpen(true)}
                className="group flex items-center gap-2.5 text-left"
              >
                <Circle size={12} strokeWidth={2.2} className="text-accent" />
                <span className="text-[10px] font-medium text-accent underline-offset-2 group-hover:underline">
                  Collect payment before release
                </span>
              </button>
            ) : (
              <div className="flex items-center gap-2.5">
                <Circle size={12} strokeWidth={2.2} className="text-[#c3ccd4]" />
                <span className="text-[10px] text-[#b0b9c2]">Payment due at release</span>
              </div>
            )}
          </div>

          <div className="my-5 border-t border-line" />

          <p className="text-[9.5px] text-[#8a94a0]">Invoice total · VAT inclusive</p>
          <p className="mt-1.5 text-[25px] font-semibold leading-none tracking-[-0.025em] text-ink">
            {peso(total, 2)}
          </p>
          <p className="mt-3 text-[9.5px] text-[#8a94a0]">
            Next service: {job.nextService} at {job.nextKm}
          </p>

          <Button
            className="mt-7 w-full"
            arrow
            onClick={() => invoice && navigate(`/finance/invoices/${invoice.id}`)}
            disabled={!invoice}
          >
            View invoice
          </Button>
        </Card>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <Button variant="secondary" onClick={() => navigate('/service')}>
          Back to service board
        </Button>
        <Button variant="secondary" arrow onClick={() => navigate(`/customers/${customerId}`)}>
          View customer profile
        </Button>
      </div>

      <Modal
        open={paymentOpen}
        onClose={() => setPaymentOpen(false)}
        title="Record payment"
        subtitle={invoice ? `${invoice.id} · ${invoice.customer}` : null}
        footer={
          <div className="flex items-center justify-end gap-2">
            <Button variant="secondary" onClick={() => setPaymentOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handlePayment}>Confirm payment</Button>
          </div>
        }
      >
        <div>
          <p className="text-[9.5px] text-[#8a94a0]">Amount due</p>
          <p className="mt-1 text-[26px] font-semibold leading-none tracking-[-0.025em] text-ink">
            {peso(total, 2)}
          </p>
        </div>
        <div className="mt-5">
          <label htmlFor="payment-method" className="field-label">
            Payment method
          </label>
          <select
            id="payment-method"
            value={method}
            onChange={(event) => setMethod(event.target.value)}
            className="field-input appearance-none"
          >
            {['Cash', 'GCash', 'Maya', 'Card'].map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>
        <p className="mt-4 text-[9px] leading-relaxed text-[#8a94a0]">
          The payment is recorded against {invoice?.id} and reflected across the job, invoice and ledger.
        </p>
      </Modal>
    </div>
  )
}
