import { classNames } from '../../lib/format'

const tones = {
  muted: 'text-[#64748b]',
  green: 'text-[#15803d]',
  orange: 'text-accent-dark',
  dark: 'text-ink',
}

export default function StatCard({ label, value, sub, subTone = 'muted', className = '' }) {
  return (
    <div className={classNames('stat-card p-5', className)}>
      <p className="text-[10px] uppercase tracking-wider font-semibold">{label}</p>
      <p className="mt-3 text-[30px] font-bold leading-none tracking-tight text-ink">
        {value}
      </p>
      {sub ? (
        <p className={classNames('mt-2.5 text-[10px] leading-none', tones[subTone])}>
          {sub}
        </p>
      ) : null}
    </div>
  )
}
