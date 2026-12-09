import { classNames } from '../../lib/format'

export default function Card({ children, className = '', as: Tag = 'section', ...props }) {
  return (
    <Tag className={classNames('card', className)} {...props}>
      {children}
    </Tag>
  )
}

export function CardHeader({ title, subtitle, right, className = '', children }) {
  return (
    <div className={classNames('flex items-start justify-between gap-4', className)}>
      <div className="min-w-0">
        {children ?? (
          <>
            <h2 className="text-[15px] font-semibold leading-snug tracking-[-0.01em] text-ink">
              {title}
            </h2>
            {subtitle ? (
              <p className="mt-1 text-[10px] leading-snug text-muted">{subtitle}</p>
            ) : null}
          </>
        )}
      </div>
      {right ? <div className="shrink-0">{right}</div> : null}
    </div>
  )
}
