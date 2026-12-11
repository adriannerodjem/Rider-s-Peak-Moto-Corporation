import { useNavigate, useParams } from 'react-router-dom'
import PageHeader from '../components/ui/PageHeader'
import Card from '../components/ui/Card'
import Badge from '../components/ui/Badge'
import Button from '../components/ui/Button'
import { useDealer } from '../context/DealerContext'
import { peso } from '../lib/format'

export default function Invoice() {
  const { invoiceId } = useParams()
  const navigate = useNavigate()
  const { findInvoice, invoices, findCustomer } = useDealer()

  const invoice = findInvoice(invoiceId) || invoices[0]
  if (!invoice) return null

  const customer = findCustomer(invoice.customerId)
  const paid = invoice.status === 'Paid'
  const outstanding = paid ? 0 : invoice.total

  return (
    <div>
      <PageHeader
        breadcrumbs={[
          { label: 'Finance', to: '/finance' },
          { label: `Invoice · ${invoice.id}` },
        ]}
        title={`Invoice · ${invoice.id}`}
        subtitle={`Service invoice · Linked to ${invoice.jobId}`}
      />

      <div className="mt-6 grid gap-3 lg:grid-cols-[1.88fr_1fr]">
        <div>
          <Card className="p-6">
            <div className="grid gap-4 border-b border-line pb-5 sm:grid-cols-[1fr_172px]">
              <div>
                <p className="text-[16px] font-bold tracking-[-0.01em] text-ink">RIDER’S PEAK</p>
                <p className="mt-1.5 text-[9px] text-[#8a94a0]">
                  Moto Corporation · {invoice.branch}, Davao City
                </p>
              </div>
              <div>
                <p className="text-[9.5px] font-semibold uppercase tracking-[0.1em] text-accent">
                  Sales invoice
                </p>
                <p className="mt-2.5 text-[10px] font-semibold text-ink">{invoice.id}</p>
              </div>
            </div>

            <div className="grid gap-4 border-b border-line py-5 sm:grid-cols-[1fr_172px]">
              <div>
                <p className="text-[8px] font-medium uppercase tracking-[0.1em] text-[#8a94a0]">
                  Bill to
                </p>
                <p className="mt-2 text-[12px] font-semibold text-ink">{invoice.customer}</p>
                <p className="mt-1 text-[9px] text-[#8a94a0]">
                  {invoice.customerId} · {customer?.address || 'Davao City'}
                </p>
              </div>
              <div className="space-y-1.5">
                <p className="flex items-baseline justify-between gap-2 text-[9px] text-[#8a94a0]">
                  Issued <span className="text-[#4f5f6f]">{invoice.issued}</span>
                </p>
                <p className="flex items-baseline justify-between gap-2 text-[9px] text-[#8a94a0]">
                  Due <span className="text-[#4f5f6f]">{invoice.due}</span>
                </p>
                <p className="flex items-baseline justify-between gap-2 text-[9px] text-[#8a94a0]">
                  Job <span className="text-[#4f5f6f]">{invoice.jobId}</span>
                </p>
              </div>
            </div>

            <table className="mt-5 w-full border-collapse">
              <thead>
                <tr className="border-b border-line bg-paper-2">
                  <th className="px-3 py-2 text-left text-[8px] font-semibold uppercase tracking-[0.09em] text-[#8a94a0]">
                    Description
                  </th>
                  <th className="w-16 px-3 py-2 text-center text-[8px] font-semibold uppercase tracking-[0.09em] text-[#8a94a0]">
                    Qty
                  </th>
                  <th className="w-28 px-3 py-2 text-right text-[8px] font-semibold uppercase tracking-[0.09em] text-[#8a94a0]">
                    Amount
                  </th>
                </tr>
              </thead>
              <tbody>
                {invoice.items.map((item, index) => (
                  <tr key={`${item.description}-${index}`} className="border-b border-line">
                    <td className="px-3 py-3 text-[10px] text-[#3f4f5e]">{item.description}</td>
                    <td className="px-3 py-3 text-center text-[10px] text-[#3f4f5e]">{item.qty}</td>
                    <td className="px-3 py-3 text-right text-[10px] text-[#3f4f5e]">
                      {peso(item.amount, 2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="mt-5 ml-auto w-full max-w-[270px]">
              <div className="flex items-center justify-between py-1.5">
                <span className="text-[9.5px] text-[#8a94a0]">VATable sales</span>
                <span className="text-[10px] font-medium text-ink">{peso(invoice.subtotal, 2)}</span>
              </div>
              <div className="flex items-center justify-between py-1.5">
                <span className="text-[9.5px] text-[#8a94a0]">Discount</span>
                <span className="text-[10px] font-medium text-ink">{peso(invoice.discount, 2)}</span>
              </div>
              <div className="flex items-center justify-between py-1.5">
                <span className="text-[9.5px] text-[#8a94a0]">VAT · 12%</span>
                <span className="text-[10px] font-medium text-ink">{peso(invoice.vat, 2)}</span>
              </div>
              <div className="mt-2 flex items-end justify-between border-t border-line pt-3">
                <span className="text-[11.5px] font-semibold text-ink">Total due</span>
                <span className="text-[19px] font-semibold leading-none tracking-[-0.03em] text-ink">
                  {peso(invoice.total, 2)}
                </span>
              </div>
            </div>

            <p className="mt-8 text-[8px] uppercase tracking-[0.08em] text-[#a8b1ba]">
              System-generated document · Retain for your records
            </p>
          </Card>

          <div className="mt-5">
            <Button variant="secondary" onClick={() => navigate('/finance')}>
              Back to finance
            </Button>
          </div>
        </div>

        <div className="flex h-fit flex-col">
          <Card className="p-5">
            <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-ink">
              Invoice status
            </h2>
            <Badge className="mt-4" tone={paid ? 'green' : 'orange'}>
              {invoice.status}
            </Badge>
            <p className="mt-4 text-[9.5px] text-[#8a94a0]">
              {paid
                ? `Cleared via ${invoice.paidMethod || 'recorded payment'}. No balance due.`
                : 'Payment is required before unit release.'}
            </p>

            <p className="mt-6 text-[9.5px] text-[#8a94a0]">Amount outstanding</p>
            <p className="mt-1.5 text-[25px] font-semibold leading-none tracking-[-0.03em] text-ink">
              {peso(outstanding, 2)}
            </p>

            <p className="mt-6 text-[9.5px] text-[#8a94a0]">Accepted payment channels</p>
            <p className="mt-1.5 text-[10px] font-medium text-ink">Cash · GCash · Maya · Cards</p>

            <p className="mt-5 text-[8.5px] leading-relaxed text-[#9aa4ae]">
              Tax and discount configuration must be validated before production use.
            </p>
          </Card>

          <Button
            className="mt-5 w-full"
            arrow
            onClick={() => navigate(`/service/jobs/${invoice.jobId}`)}
          >
            View linked job order
          </Button>
          <Button
            variant="secondary"
            className="mt-3 w-full"
            arrow
            onClick={() => navigate(`/customers/${invoice.customerId}`)}
          >
            View customer profile
          </Button>
        </div>
      </div>
    </div>
  )
}
