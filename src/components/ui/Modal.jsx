import { useEffect } from 'react'
import { X } from 'lucide-react'
import { classNames } from '../../lib/format'

export default function Modal({ open, onClose, title, subtitle, children, footer, width = 'max-w-[430px]' }) {
  useEffect(() => {
    if (!open) return undefined
    const handleKey = (event) => {
      if (event.key === 'Escape') onClose?.()
    }
    document.addEventListener('keydown', handleKey)
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', handleKey)
      document.body.style.overflow = previousOverflow
    }
  }, [open, onClose])

  if (!open) return null

  return (
    <div
      className="animate-overlay fixed inset-0 z-[90] flex items-end justify-center bg-[#17242f]/45 p-0 backdrop-blur-[1.5px] sm:items-center sm:p-5"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose?.()
      }}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={classNames(
          'animate-modal flex max-h-[92vh] w-full flex-col overflow-hidden rounded-t-[10px] border border-line-strong bg-white shadow-2xl sm:rounded-[8px]',
          width,
        )}
      >
        <div className="flex items-start justify-between gap-4 border-b border-line px-5 py-4">
          <div>
            <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-ink">{title}</h2>
            {subtitle ? <p className="mt-1 text-[10px] text-muted">{subtitle}</p> : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="-mr-1 -mt-0.5 inline-flex h-7 w-7 items-center justify-center rounded-[4px] text-[#8a94a0] transition-colors hover:bg-paper hover:text-ink"
            aria-label="Close dialog"
          >
            <X size={15} />
          </button>
        </div>
        <div className="overflow-y-auto px-5 py-4">{children}</div>
        {footer ? <div className="border-t border-line bg-[#fbfcfd] px-5 py-3.5">{footer}</div> : null}
      </div>
    </div>
  )
}
