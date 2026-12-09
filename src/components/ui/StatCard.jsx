import { classNames } from '../../lib/format'

const tones = {
  muted: 'text-muted',
  green: 'text-[#34875f]',
  orange: 'text-[#c05e2b]',
  dark: 'text-ink',
}

export default function StatCard({ label, value, sub, subTone = 'muted', className = '' }) {
  return (
    <div className={classNames('card px-4 pb-[12px] pt-[15px]', className)}>
      <p className="text-[11.5px] leading-none text-[#5e6d7c]">{label}</p>
      <p className="mt-[7px] text-[26px] font-semibold leading-none tracking-[-0.025em] text-ink">
        {value}
      </p>
      {sub ? (
        <p className={classNames('mt-[8px] text-[9.5px] leading-none', tones[subTone])}>
          {sub}
        </p>
      ) : null}
    </div>
  )
}
