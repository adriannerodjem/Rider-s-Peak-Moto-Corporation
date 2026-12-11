import { useEffect, useState } from 'react'
import { useDealer } from '../../context/DealerContext'
import { formatClock } from '../../lib/storage'

export default function PageFooter() {
  const { savedAt } = useDealer()
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 30000)
    return () => window.clearInterval(timer)
  }, [])

  const date = now.toLocaleDateString('en-PH', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
  const time = now.toLocaleTimeString('en-PH', { hour: 'numeric', minute: '2-digit' })

  return (
    <footer className="mt-auto flex flex-col gap-2 border-t border-accent/10 pb-6 pt-10 text-[8.5px] text-[#cbd5e1] sm:flex-row sm:items-center sm:justify-between">
      <p className="inline-flex items-center gap-1.5">
        <span className="h-1.5 w-1.5 rounded-full bg-accent" />
        {savedAt
          ? `Saved on this device · ${formatClock(savedAt)}`
          : 'Data stored on this device'}
      </p>
      <p className="sm:text-right">
        {date} · {time} · Philippine Standard Time
      </p>
    </footer>
  )
}
