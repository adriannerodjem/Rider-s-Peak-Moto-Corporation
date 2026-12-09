import { classNames } from '../../lib/format'

const tones = {
  green: 'bg-green-soft text-[#34875f]',
  orange: 'bg-accent-soft text-[#b5652f]',
  blue: 'bg-blue-soft text-[#4b6885]',
  neutral: 'bg-[#f0f3f6] text-[#65758a]',
  dark: 'bg-ink text-white',
  outline: 'border border-line-strong bg-white text-muted',
}

export default function Badge({ children, tone = 'green', className = '', dot = false }) {
  return (
    <span
      className={classNames(
        'inline-flex items-center gap-1.5 whitespace-nowrap rounded-[3px] px-2 py-[5px] text-[9.5px] font-medium leading-none',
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
