import { ArrowRight } from 'lucide-react'
import { classNames } from '../../lib/format'

const variants = {
  primary:
    'bg-accent text-white hover:bg-accent-dark border border-transparent shadow-[0_1px_1px_rgba(23,36,47,0.06)]',
  secondary:
    'bg-white text-ink border border-line-strong hover:bg-[#fafbfc] hover:border-[#d8dee4]',
  quiet:
    'bg-transparent text-ink border border-transparent hover:bg-[#f3f6f8]',
  danger:
    'bg-[#b83b2e] text-white border border-transparent hover:bg-[#a33226]',
}

const sizes = {
  md: 'h-[38px] px-4 text-[11.5px] rounded-[5px]',
  sm: 'h-8 px-3 text-[10.5px] rounded-[4px]',
  xs: 'h-7 px-2.5 text-[10px] rounded-[4px]',
  lg: 'h-10 px-4 text-[11.5px] rounded-[5px]',
}

export function buttonClasses({ variant = 'primary', size = 'md', className = '' } = {}) {
  return classNames(
    'group inline-flex select-none items-center justify-center gap-1.5 font-semibold leading-none transition-all duration-150 active:translate-y-px disabled:pointer-events-none disabled:opacity-50',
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
          size={13}
          strokeWidth={2.2}
          className="shrink-0 transition-transform duration-150 group-hover:translate-x-0.5"
        />
      ) : null}
    </button>
  )
}
