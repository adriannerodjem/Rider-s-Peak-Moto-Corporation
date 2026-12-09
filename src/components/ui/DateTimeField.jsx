import { classNames } from '../../lib/format'

function displayValue(value, placeholder) {
  if (!value) return placeholder || 'Select date and time'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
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

export default function DateTimeField({
  value,
  onChange,
  placeholder,
  className = '',
  min,
  hasError = false,
}) {
  return (
    <div className="relative">
      <input
        type="text"
        readOnly
        value={displayValue(value, placeholder)}
        tabIndex={-1}
        aria-hidden="true"
        className={classNames(
          'field-input pointer-events-none pr-3',
          hasError && 'border-[#c9533d]',
          className,
        )}
      />
      <input
        type="datetime-local"
        value={value}
        min={min}
        onChange={(event) => onChange(event.target.value)}
        onClick={(event) => event.currentTarget.showPicker?.()}
        aria-label={placeholder || 'Select date and time'}
        className="absolute inset-0 h-full w-full cursor-pointer rounded-[4px] opacity-0"
      />
    </div>
  )
}
