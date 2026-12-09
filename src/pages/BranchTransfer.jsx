import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import PageHeader from '../components/ui/PageHeader'
import Card from '../components/ui/Card'
import Badge from '../components/ui/Badge'
import Button from '../components/ui/Button'
import DateTimeField from '../components/ui/DateTimeField'
import { useDealer } from '../context/DealerContext'
import { BRANCHES } from '../data/seed'
import { classNames } from '../lib/format'

function formatRequired(value) {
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

function SelectField({ id, value, onChange, options, hasError }) {
  return (
    <div className="relative">
      <select
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={classNames('field-input appearance-none pr-3', hasError && 'border-[#c9533d]')}
      >
        {options.map((option) => {
          const item = typeof option === 'string' ? { value: option, label: option } : option
          return (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          )
        })}
      </select>
    </div>
  )
}

export default function BranchTransfer() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const { parts, createTransfer } = useDealer()

  const initialPart =
    parts.find((part) => part.id === params.get('part') || part.sku === params.get('part')) ||
    parts[0]

  const [partId, setPartId] = useState(initialPart.id)
  const [source, setSource] = useState('Bajada')
  const [destination, setDestination] = useState('Matina')
  const [quantity, setQuantity] = useState('12')
  const [requiredBy, setRequiredBy] = useState('2026-12-03T09:00')
  const [reason, setReason] = useState('Replenish Matina to its minimum stock of 20 bottles.')
  const [errors, setErrors] = useState({})

  const part = parts.find((item) => item.id === partId) || parts[0]
  const qty = Math.max(0, Number.parseInt(quantity, 10) || 0)

  const sourceStock = part.quantities[source] ?? 0
  const destinationStock = part.quantities[destination] ?? 0
  const projectedSource = sourceStock - qty
  const projectedDestination = destinationStock + qty
  const sourceHealthy = projectedSource >= part.reorder
  const destinationHealthy = projectedDestination >= part.reorder

  const handlePartChange = (value) => {
    setPartId(value)
    const nextPart = parts.find((item) => item.id === value)
    if (nextPart && nextPart.quantities[source] < 1) {
      const alternative = BRANCHES.find((branch) => nextPart.quantities[branch] > 0)
      if (alternative) setSource(alternative)
    }
    setReason(`Replenish ${destination} to its minimum stock of ${part.reorder} ${part.unit}.`)
  }

  const handleSourceChange = (value) => {
    setSource(value)
    if (value === destination) {
      const alternative = BRANCHES.find((branch) => branch !== value)
      setDestination(alternative)
    }
  }

  const handleDestinationChange = (value) => {
    setDestination(value)
    if (value === source) {
      const alternative = BRANCHES.find((branch) => branch !== value)
      setSource(alternative)
    }
  }

  const validate = () => {
    const next = {}
    if (!part) next.part = 'Select a part to transfer.'
    if (!qty || qty < 1) next.quantity = 'Enter a quantity of at least 1.'
    if (qty > sourceStock) next.quantity = `Only ${sourceStock} ${part.unit} available at ${source}.`
    if (source === destination) next.route = 'Source and destination must be different.'
    if (!requiredBy) next.requiredBy = 'Select the date the stock is required.'
    if (reason.trim().length < 5) next.reason = 'Add a short reason for this transfer.'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    if (!validate()) return
    const transfer = createTransfer({
      partId: part.id,
      partName: part.name,
      sku: part.sku,
      unit: part.unit,
      source,
      destination,
      quantity: qty,
      requiredBy: formatRequired(requiredBy),
      reason: reason.trim(),
    })
    navigate(`/parts/transfer/submitted?id=${transfer.id}`)
  }

  return (
    <div>
      <PageHeader
        breadcrumbs={[
          { label: 'Parts & inventory', to: '/parts' },
          { label: 'Request a branch transfer' },
        ]}
        title="Request a branch transfer"
        subtitle="Move available stock to where it is needed."
      />

      <Card className="mt-6 border-transparent bg-blue-soft px-4 py-3 shadow-none">
        <p className="text-[11px] font-semibold text-[#304f6d]">Use existing stock first</p>
        <p className="mt-1 text-[10px] leading-relaxed text-[#5f7890]">
          Source-branch approval is required. Stock changes only after dispatch and receiving.
        </p>
      </Card>

      <form onSubmit={handleSubmit} noValidate>
        <div className="mt-3 grid gap-3 lg:grid-cols-[1.88fr_1fr]">
          <Card className="p-5">
            <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-ink">
              Transfer details
            </h2>
            <p className="mt-1 text-[10px] text-[#8a94a0]">
              Guided demo · pre-filled request for a low-stock part
            </p>

            <div className="mt-5">
              <label htmlFor="transfer-part" className="field-label">
                Part / SKU
              </label>
              <SelectField
                id="transfer-part"
                value={partId}
                onChange={handlePartChange}
                options={parts.map((item) => ({
                  value: item.id,
                  label: `${item.name} · ${item.sku}`,
                }))}
                hasError={Boolean(errors.part)}
              />
              {errors.part ? <p className="mt-1 text-[9px] text-[#b83b2e]">{errors.part}</p> : null}
            </div>

            <div className="mt-4 grid gap-x-4 gap-y-4 sm:grid-cols-2">
              <div>
                <label htmlFor="transfer-source" className="field-label">
                  Source branch
                </label>
                <SelectField
                  id="transfer-source"
                  value={source}
                  onChange={handleSourceChange}
                  options={BRANCHES.map((branch) => ({
                    value: branch,
                    label: `${branch} · ${part.bin}`,
                  }))}
                  hasError={Boolean(errors.route)}
                />
              </div>
              <div>
                <label htmlFor="transfer-destination" className="field-label">
                  Destination branch
                </label>
                <SelectField
                  id="transfer-destination"
                  value={destination}
                  onChange={handleDestinationChange}
                  options={BRANCHES.map((branch) => ({
                    value: branch,
                    label: `${branch} · ${part.bin}`,
                  }))}
                  hasError={Boolean(errors.route)}
                />
                {errors.route ? (
                  <p className="mt-1 text-[9px] text-[#b83b2e]">{errors.route}</p>
                ) : null}
              </div>

              <div>
                <label htmlFor="transfer-quantity" className="field-label">
                  Requested quantity
                </label>
                <div
                  className={classNames(
                    'flex h-[38px] w-full items-center rounded-[4px] border border-line-strong bg-[#fafbfc] px-3 transition focus-within:border-[#b9c4ce] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#d94b20]/10',
                    errors.quantity && 'border-[#c9533d]',
                  )}
                >
                  <input
                    id="transfer-quantity"
                    type="text"
                    inputMode="numeric"
                    value={quantity}
                    style={{ width: `${Math.max(1, quantity.length)}ch` }}
                    onChange={(event) => setQuantity(event.target.value.replace(/[^0-9]/g, ''))}
                    className="bg-transparent text-[11.5px] text-ink outline-none"
                  />
                  <span className="ml-1 text-[10px] text-[#5e6d7c]">{part.unit}</span>
                </div>
                {errors.quantity ? (
                  <p className="mt-1 text-[9px] text-[#b83b2e]">{errors.quantity}</p>
                ) : (
                  <p className="mt-1 text-[8.5px] text-[#9aa4ae]">
                    {sourceStock} {part.unit} available at {source}
                  </p>
                )}
              </div>

              <div>
                <span className="field-label">Required by</span>
                <DateTimeField
                  value={requiredBy}
                  onChange={setRequiredBy}
                  placeholder="Select required date"
                  hasError={Boolean(errors.requiredBy)}
                />
                {errors.requiredBy ? (
                  <p className="mt-1 text-[9px] text-[#b83b2e]">{errors.requiredBy}</p>
                ) : null}
              </div>
            </div>

            <div className="mt-5">
              <label htmlFor="transfer-reason" className="field-label">
                Reason
              </label>
              <textarea
                id="transfer-reason"
                rows={2}
                value={reason}
                onChange={(event) => setReason(event.target.value)}
                className="w-full resize-none rounded-[4px] border border-transparent bg-transparent p-0 text-[11.5px] leading-relaxed text-ink outline-none transition-colors focus:border-line focus:bg-[#fafbfc] focus:p-2"
              />
              {errors.reason ? (
                <p className="mt-1 text-[9px] text-[#b83b2e]">{errors.reason}</p>
              ) : null}
            </div>
          </Card>

          <Card className="h-fit p-5">
            <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-ink">Stock impact</h2>

            <div className="mt-5">
              <p className="text-[9px] text-[#8a94a0]">Source · {source}</p>
              <p className="mt-1.5 text-[23px] font-semibold leading-none tracking-[-0.025em] text-ink">
                {sourceStock} <span className="text-[#8a94a0]">→</span> {Math.max(projectedSource, 0)}{' '}
                <span className="text-[11px] font-normal text-[#5e6d7c]">{part.unit}</span>
              </p>
              <Badge className="mt-2.5" tone={sourceHealthy ? 'green' : 'orange'}>
                {sourceHealthy ? `Above minimum of ${part.reorder}` : 'Below minimum'}
              </Badge>
            </div>

            <div className="my-4 border-t border-line" />

            <div>
              <p className="text-[9px] text-[#8a94a0]">Destination · {destination}</p>
              <p className="mt-1.5 text-[23px] font-semibold leading-none tracking-[-0.025em] text-ink">
                {destinationStock} <span className="text-[#8a94a0]">→</span>{' '}
                {projectedDestination}{' '}
                <span className="text-[11px] font-normal text-[#5e6d7c]">{part.unit}</span>
              </p>
              <Badge className="mt-2.5" tone={destinationHealthy ? 'green' : 'orange'}>
                {destinationHealthy ? 'Minimum restored' : 'Below minimum'}
              </Badge>
            </div>

            <p className="mt-7 text-[9.5px] leading-relaxed text-[#8a94a0]">
              Projected quantities after receipt.
            </p>
            <p className="mt-2 text-[9.5px] leading-relaxed text-[#8a94a0]">
              No stock is deducted when a request is submitted.
            </p>
          </Card>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <Button variant="secondary" onClick={() => navigate('/parts')}>
            Cancel transfer
          </Button>
          <Button type="submit" arrow>
            Submit transfer request
          </Button>
        </div>

        <p className="mt-5 text-[9.5px] text-[#8a94a0]">
          Requested by Maria Santos · Audit trail records each approval, dispatch and receipt.
        </p>
      </form>
    </div>
  )
}
