import { CheckCircle2, Info, TriangleAlert, X } from 'lucide-react'
import { useDealer } from '../../context/DealerContext'

const icons = {
  success: CheckCircle2,
  info: Info,
  error: TriangleAlert,
  warning: TriangleAlert,
}

const iconTones = {
  success: 'text-[#6fce9d]',
  info: 'text-[#8fb7dd]',
  error: 'text-[#f19b7d]',
  warning: 'text-[#f0b07a]',
}

export default function ToastStack() {
  const { toasts, dismissToast } = useDealer()

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-4 bottom-4 z-[100] flex flex-col items-center gap-2 sm:inset-x-auto sm:right-5 sm:bottom-5 sm:items-end"
    >
      {toasts.map((toast) => {
        const Icon = icons[toast.tone] || CheckCircle2
        return (
          <div
            key={toast.id}
            className="animate-toast pointer-events-auto flex w-full max-w-[360px] items-start gap-2.5 rounded-[6px] border border-[#2c3c49] bg-[#17242f] px-3.5 py-3 text-white shadow-[0_12px_30px_rgba(23,36,47,0.28)]"
          >
            <Icon size={15} className={`mt-px shrink-0 ${iconTones[toast.tone] || iconTones.success}`} />
            <p className="flex-1 text-[10.5px] leading-relaxed text-[#e7edf2]">{toast.message}</p>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              className="mt-px shrink-0 text-[#7f8f9c] transition-colors hover:text-white"
              aria-label="Dismiss notification"
            >
              <X size={13} />
            </button>
          </div>
        )
      })}
    </div>
  )
}
