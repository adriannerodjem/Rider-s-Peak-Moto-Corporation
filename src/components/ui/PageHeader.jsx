import { Link } from 'react-router-dom'
import { classNames } from '../../lib/format'

export function Breadcrumbs({ items = [] }) {
  return (
    <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5">
      {items.map((item, index) => {
        const isLast = index === items.length - 1
        return (
          <span key={`${item.label}-${index}`} className="flex items-center gap-1.5">
            {item.to && !isLast ? (
              <Link
                to={item.to}
                className="text-[10px] text-[#8a94a0] transition-colors hover:text-accent"
              >
                {item.label}
              </Link>
            ) : (
              <span
                className={classNames(
                  'text-[10px]',
                  isLast ? 'text-[#8a94a0]' : 'text-[#8a94a0]',
                )}
              >
                {item.label}
              </span>
            )}
            {!isLast ? <span className="text-[9px] text-[#b5bdc6]">/</span> : null}
          </span>
        )
      })}
    </nav>
  )
}

export default function PageHeader({ breadcrumbs, title, subtitle, actions, className = '' }) {
  return (
    <div className={className}>
      {breadcrumbs?.length ? <Breadcrumbs items={breadcrumbs} /> : null}
      <div className="mt-3.5 flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-[27px] font-semibold leading-[1.15] tracking-[-0.035em] text-ink sm:text-[30px]">
            {title}
          </h1>
          {subtitle ? (
            <p className="mt-2 max-w-[780px] text-[12px] leading-relaxed text-[#5e6d7c] sm:text-[12.5px]">
              {subtitle}
            </p>
          ) : null}
        </div>
        {actions ? <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div> : null}
      </div>
    </div>
  )
}
