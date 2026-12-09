import { SearchX } from 'lucide-react'

export default function EmptyState({ title = 'No results found', message, action }) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-paper text-[#8a94a0]">
        <SearchX size={17} />
      </span>
      <p className="mt-3 text-[12px] font-semibold text-ink">{title}</p>
      {message ? <p className="mt-1 max-w-[320px] text-[10px] text-muted">{message}</p> : null}
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  )
}
