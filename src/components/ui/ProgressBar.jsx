import { classNames } from '../../lib/format'

export default function ProgressBar({ value, tone = 'blue', className = '' }) {
  return (
    <div className={classNames('h-[7px] w-full overflow-hidden rounded-full bg-[#e9edf2]', className)}>
      <div
        className={classNames(
          'h-full rounded-full transition-[width] duration-700 ease-out',
          tone === 'accent' ? 'bg-accent' : 'bg-[#536a80]',
        )}
        style={{ width: `${Math.min(Math.max(value, 0), 100)}%` }}
      />
    </div>
  )
}
