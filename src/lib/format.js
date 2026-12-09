export function peso(value, decimals = 0) {
  const amount = Number(value) || 0
  return `₱${amount.toLocaleString('en-PH', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}`
}

export function number(value) {
  return (Number(value) || 0).toLocaleString('en-PH')
}

export function todayTime() {
  return new Date().toLocaleTimeString('en-PH', {
    hour: 'numeric',
    minute: '2-digit',
  })
}

export function isEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
}

export function phoneDigits(value) {
  return String(value).replace(/\D/g, '')
}

export function classNames(...values) {
  return values.filter(Boolean).join(' ')
}
