import { classNames } from '../../lib/format'

const tones = {
  green: 'bg-green-soft border border-green-border text-[#15803d]',
  orange: 'bg-orange-soft border border-accent-border text-accent-dark',
  blue: 'bg-blue-soft border border-blue-soft/60 text-[#1d4ed8]',
  neutral: 'bg-[#f1f5f9] border border-line-strong text-[#64748b]',
  dark: 'bg-ink border border-ink text-white',
  outline: 'border border-line-strong bg-white text-muted',
}

export default function Badge({ children, tone = 'green', className = '', dot = false }) {
  return (
    <span
      className={classNames(
        'inline-flex items-center gap-1.5 whitespace-nowrap rounded-[6px] px-2.5 py-[5px] text-[10px] font-semibold leading-none border',
        tones[tone],
        className,
      )}
    >
      {dot ? <span className="h-1.5 w-1.5 rounded-full bg-current" /> : null}
      {children}
    </span>
  )
}

export function statusTone(status) {
  switch (status) {
    case 'Available':
    case 'Paid':
    case 'Synced':
    case 'Recorded':
    case 'Healthy':
    case 'Ready for release':
    case 'Above minimum of 20':
    case 'Minimum restored':
    case 'Up to date':
      return 'green'
    case 'Reserved':
    case 'Unpaid':
    case 'Pending approval':
    case 'Awaiting parts':
    case 'Matina low':
      return 'orange'
    case 'Checked in':
      return 'neutral'
    case 'In progress':
      return 'blue'
    default:
      return 'neutral'
  }
}
