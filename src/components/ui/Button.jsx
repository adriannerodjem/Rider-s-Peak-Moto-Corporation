import { ArrowRight } from 'lucide-react'
import { classNames } from '../../lib/format'

const variants = {
  primary:
    'bg-accent text-white border border-transparent hover:bg-accent-hover hover:shadow-button-hover',
  secondary:
    'border border-line-strong bg-white text-ink hover:bg-[#f8fafc] hover:border-[#cbd5e1]',
  quiet:
    'bg-transparent text-ink border border-transparent hover:bg-[#f1f5f9]',
  danger:
    'bg-[#dc2626] text-white border border-transparent hover:bg-[#b91c1c]',
}

const sizes = {
  md: 'h-[40px] px-4 text-[12px] rounded-[8px]',
  sm: 'h-9 px-3 text-[11px] rounded-[6px]',
  xs: 'h-8 px-2.5 text-[10.5px] rounded-[5px]',
  lg: 'h-11 px-5 text-[12.5px] rounded-[8px]',
}

export function buttonClasses({ variant = 'primary', size = 'md', className = '' } = {}) {
  return classNames(
    'group inline-flex select-none items-center justify-center gap-1.5 font-semibold leading-none transition-all duration-200 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 disabled:text-[#94a3b8]',
    variants[variant],
    sizes[size],
    className,
  )
}

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  arrow = false,
  className = '',
  type = 'button',
  ...props
}) {
  return (
    <button
      type={type}
      className={buttonClasses({ variant, size, className })}
      {...props}
    >
      {children}
      {arrow ? (
        <ArrowRight
          size={12}
          strokeWidth={2.2}
          className="shrink-0 transition-transform duration-200 group-hover:translate-x-1"
        />
      ) : null}
    </button>
  )
}
