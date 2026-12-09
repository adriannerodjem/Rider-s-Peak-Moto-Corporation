import { useMemo, useState } from 'react'
import { Check } from 'lucide-react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import PageHeader from '../components/ui/PageHeader'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'
import DateTimeField from '../components/ui/DateTimeField'
import { useDealer } from '../context/DealerContext'
import { BRANCHES } from '../data/seed'
import { classNames, peso, phoneDigits } from '../lib/format'

const STEPS = [
  { number: '01', label: 'Unit selected' },
  { number: '02', label: 'Customer matched' },
  { number: '03', label: 'Review & confirm', active: true },
]

function formatHold(value) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  const datePart = date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
  const timePart = date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  })
  return `${datePart} · ${timePart}`
}

function SelectField({ value, onChange, options, className = '', ...props }) {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={classNames('field-input appearance-none pr-3', className)}
        {...props}
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </div>
  )
}

export default function ReserveUnit() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const { units, customers, createReservation } = useDealer()

  const selectedUnit = useMemo(() => {
    const requested = units.find((unit) => unit.id === params.get('unit'))
    if (requested) return requested
    return (
      units.find(
        (unit) =>
          unit.model === 'Urban 155' &&
          unit.color === 'Black' &&
          unit.branch === 'Bajada',
      ) ||
      units.find((unit) => unit.status === 'Available') ||
      units[0]
    )
  }, [params, units])

  const [customerText, setCustomerText] = useState('Juan Dela Cruz · CUS-001284')
  const [mobile, setMobile] = useState('+63 917 555 0142')
  const [reservationBranch, setReservationBranch] = useState(selectedUnit?.branch || 'Bajada')
  const [holdExpires, setHoldExpires] = useState('2026-12-05T17:00')
  const [purchaseMethod, setPurchaseMethod] = useState('Financing')
  const [deposit, setDeposit] = useState('5,000.00')
  const [consent, setConsent] = useState(true)
  const [errors, setErrors] = useState({})

  const matchedCustomer = useMemo(() => {
    const value = customerText.toLowerCase()
    return customers.find(
      (customer) =>
        value.includes(customer.name.toLowerCase()) || value.includes(customer.id.toLowerCase()),
    )
  }, [customerText, customers])

  const depositValue = Number(String(deposit).replace(/[^0-9.]/g, '')) || 0
  const unavailable = selectedUnit?.status !== 'Available'
  const location =
    reservationBranch === selectedUnit?.branch
      ? selectedUnit?.location
      : `${reservationBranch} · Showroom`

  const handleCustomerChange = (value) => {
    setCustomerText(value)
    const match = customers.find(
      (customer) =>
        value.toLowerCase().includes(customer.name.toLowerCase()) ||
        value.toLowerCase().includes(customer.id.toLowerCase()),
    )
    if (match) setMobile(match.phone)
  }

  const handleDepositBlur = () => {
    if (depositValue > 0) {
      setDeposit(
        depositValue.toLocaleString('en-PH', {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        }),
      )
    }
  }

  const validate = () => {
    const next = {}
    const name = customerText.split(' · ')[0].trim()
    if (name.length < 3) next.customer = 'Enter or match a customer record.'
    if (phoneDigits(mobile).length < 10) next.mobile = 'Enter a valid mobile number.'
    if (!reservationBranch) next.branch = 'Select a reservation branch.'
    if (!holdExpires) next.expires = 'Set a hold expiry.'
    if (depositValue < 0) next.deposit = 'Deposit cannot be negative.'
    if (!consent) next.consent = 'Consent is required to confirm this reservation.'
    if (unavailable) next.unit = 'This unit is no longer available.'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    if (!validate()) return
    const name = customerText.split(' · ')[0].trim()
    const reservation = createReservation({
      customerId: matchedCustomer?.id || 'CUS-NEW',
      customerName: name,
      phone: mobile,
      unitId: selectedUnit.id,
      unitLabel: `${selectedUnit.model} · ${selectedUnit.color}`,
      unitModel: selectedUnit.model,
      unitColor: selectedUnit.color,
      engine: selectedUnit.engine,
      chassis: selectedUnit.chassis,
      branch: reservationBranch,
      location,
      holdExpires: formatHold(holdExpires),
      purchaseMethod,
      deposit: depositValue,
      price: selectedUnit.price,
    })
    navigate(`/units/reserve/confirmed?id=${reservation.id}`)
  }

  if (!selectedUnit) return null

  return (
    <div>
      <PageHeader
        breadcrumbs={[{ label: 'Unit sales', to: '/units' }, { label: 'Reserve a unit' }]}
        title="Reserve a unit"
        subtitle="Review the selected unit and customer before confirming."
      />

      <Card className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-2 px-4 py-3">
        {STEPS.map((step, index) => (
          <div key={step.number} className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 whitespace-nowrap">
              <span
                className={classNames(
                  'text-[10px] font-semibold',
                  step.active ? 'text-accent' : 'text-ink',
                )}
              >
                {step.number}
              </span>
              <span
                className={classNames(
                  'text-[10.5px] font-medium',
                  step.active ? 'text-accent' : 'text-ink',
                )}
              >
                {step.label}
              </span>
            </div>
            {index < STEPS.length - 1 ? (
              <span className="hidden h-px w-8 bg-[#c9d1d9] sm:block lg:w-14" />
            ) : null}
          </div>
        ))}
        <span className="ml-auto hidden text-[8.5px] text-[#9aa4ae] lg:block">
          Guided demo · pre-filled example
        </span>
      </Card>

      <form onSubmit={handleSubmit} noValidate>
        <div className="mt-3 grid gap-3 lg:grid-cols-[1.88fr_1fr]">
          <Card className="p-5">
            <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-ink">
              Customer &amp; reservation details
            </h2>
            <p className="mt-1 text-[10px] text-[#8a94a0]">
              The same customer record is used across every branch.
            </p>

            <div className="mt-5 grid gap-x-4 gap-y-4 sm:grid-cols-2">
              <div>
                <label htmlFor="reserve-customer" className="field-label">
                  Customer
                </label>
                <input
                  id="reserve-customer"
                  type="text"
                  value={customerText}
                  onChange={(event) => handleCustomerChange(event.target.value)}
                  className={classNames('field-input', errors.customer && 'border-[#c9533d]')}
                  list="reserve-customers"
                  autoComplete="off"
                />
                <datalist id="reserve-customers">
                  {customers.map((customer) => (
                    <option key={customer.id} value={`${customer.name} · ${customer.id}`} />
                  ))}
                </datalist>
                {errors.customer ? (
                  <p className="mt-1 text-[9px] text-[#b83b2e]">{errors.customer}</p>
                ) : null}
              </div>

              <div>
                <label htmlFor="reserve-mobile" className="field-label">
                  Mobile number
                </label>
                <input
                  id="reserve-mobile"
                  type="tel"
                  value={mobile}
                  onChange={(event) => setMobile(event.target.value)}
                  className={classNames('field-input', errors.mobile && 'border-[#c9533d]')}
                />
                {errors.mobile ? (
                  <p className="mt-1 text-[9px] text-[#b83b2e]">{errors.mobile}</p>
                ) : null}
              </div>

              <div>
                <label htmlFor="reserve-branch" className="field-label">
                  Reservation branch
                </label>
                <SelectField
                  id="reserve-branch"
                  value={reservationBranch}
                  onChange={setReservationBranch}
                  options={BRANCHES}
                  className={errors.branch ? 'border-[#c9533d]' : ''}
                />
                {errors.branch ? (
                  <p className="mt-1 text-[9px] text-[#b83b2e]">{errors.branch}</p>
                ) : null}
              </div>

              <div>
                <span className="field-label">Hold expires</span>
                <DateTimeField
                  value={holdExpires}
                  onChange={setHoldExpires}
                  placeholder="Select hold expiry"
                  hasError={Boolean(errors.expires)}
                />
                {errors.expires ? (
                  <p className="mt-1 text-[9px] text-[#b83b2e]">{errors.expires}</p>
                ) : null}
              </div>

              <div>
                <label htmlFor="reserve-purchase" className="field-label">
                  Purchase method
                </label>
                <SelectField
                  id="reserve-purchase"
                  value={purchaseMethod}
                  onChange={setPurchaseMethod}
                  options={['Financing', 'Cash', 'Installment']}
                />
              </div>

              <div>
                <label htmlFor="reserve-deposit" className="field-label">
                  Reservation deposit
                </label>
                <div className="relative">
                  <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[11.5px] text-[#7d8996]">
                    ₱
                  </span>
                  <input
                    id="reserve-deposit"
                    inputMode="decimal"
                    value={deposit}
                    onChange={(event) => setDeposit(event.target.value)}
                    onBlur={handleDepositBlur}
                    className={classNames(
                      'field-input pl-6',
                      errors.deposit && 'border-[#c9533d]',
                    )}
                  />
                </div>
                {errors.deposit ? (
                  <p className="mt-1 text-[9px] text-[#b83b2e]">{errors.deposit}</p>
                ) : null}
              </div>
            </div>

            <div className="mt-6">
              <p className="text-[11px] font-semibold text-ink">Customer consent</p>
              <label
                className={classNames(
                  'mt-3 flex cursor-pointer items-start gap-2 text-[10.5px] leading-relaxed transition-colors',
                  consent ? 'text-[#4f5f6f]' : 'text-[#8a94a0]',
                )}
              >
                <input
                  type="checkbox"
                  checked={consent}
                  onChange={(event) => setConsent(event.target.checked)}
                  className="peer sr-only"
                />
                <span
                  className={classNames(
                    'mt-px flex h-4 w-4 shrink-0 items-center justify-center rounded-[2px] border transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-accent/30',
                    consent
                      ? 'border-transparent text-[#34875f]'
                      : 'border-[#c9d1d9] text-transparent',
                  )}
                >
                  <Check size={13} strokeWidth={2.6} />
                </span>
                Consent recorded for reservation updates by SMS.
              </label>
              {errors.consent ? (
                <p className="mt-1.5 text-[9px] text-[#b83b2e]">{errors.consent}</p>
              ) : null}
              <p className="mt-4 text-[9.5px] leading-relaxed text-[#8a94a0]">
                Deposit is applied to the final purchase. Financing is subject to approval.
              </p>
            </div>
          </Card>

          <Card className="h-fit p-4">
            <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-ink">Selected unit</h2>

            <div className="mt-3 rounded-[4px] bg-paper px-4 py-3.5">
              <p className="text-[23px] font-semibold leading-tight tracking-[-0.03em] text-ink">
                {selectedUnit.model}
              </p>
              <p className="mt-1 text-[10.5px] text-[#8a94a0]">
                {selectedUnit.color} / {selectedUnit.brand} / {selectedUnit.year}
              </p>
            </div>

            <div className="mt-5 space-y-[18px]">
              <div>
                <p className="text-[9px] text-[#8a94a0]">Engine number</p>
                <p className="mt-1 text-[11px] font-semibold text-ink">{selectedUnit.engine}</p>
              </div>
              <div>
                <p className="text-[9px] text-[#8a94a0]">Chassis number</p>
                <p className="mt-1 text-[11px] font-semibold text-ink">{selectedUnit.chassis}</p>
              </div>
              <div>
                <p className="text-[9px] text-[#8a94a0]">Location</p>
                <p className="mt-1 text-[11px] font-semibold text-ink">{location}</p>
              </div>
            </div>

            <div className="mt-5 border-t border-line pt-4">
              <p className="text-[9px] text-[#8a94a0]">Unit price</p>
              <p className="mt-1.5 text-[25px] font-semibold leading-none tracking-[-0.025em] text-ink">
                {peso(selectedUnit.price, 2)}
              </p>
              <p
                className={classNames(
                  'mt-3 text-[9px] font-medium',
                  unavailable ? 'text-[#c05e2b]' : 'text-[#34875f]',
                )}
              >
                Reservation status: {selectedUnit.status.toLowerCase()}
              </p>
              {errors.unit ? (
                <p className="mt-1 text-[9px] text-[#b83b2e]">{errors.unit}</p>
              ) : null}
            </div>
          </Card>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <Button variant="secondary" onClick={() => navigate('/units')}>
            Cancel
          </Button>
          <Button type="submit" arrow disabled={unavailable}>
            Confirm reservation
          </Button>
        </div>

        <p className="mt-4 text-[9.5px] text-[#8a94a0]">
          Review customer details before confirming this demo reservation.
        </p>
      </form>
    </div>
  )
}
