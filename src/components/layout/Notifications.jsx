import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Bell } from 'lucide-react'
import { useDealer } from '../../context/DealerContext'
import { formatClock } from '../../lib/storage'
import { classNames } from '../../lib/format'

const SEEN_KEY = 'riders-peak.notifications.seen'

function readSeen() {
  try {
    return window.localStorage.getItem(SEEN_KEY) || ''
  } catch {
    return ''
  }
}

export default function Notifications() {
  const { activities } = useDealer()
  const [open, setOpen] = useState(false)
  const [seenAt, setSeenAt] = useState(readSeen)
  const ref = useRef(null)

  const unread = activities.filter((activity) => activity.at && activity.at > seenAt).length

  const markSeen = () => {
    const now = new Date().toISOString()
    setSeenAt(now)
    try {
      window.localStorage.setItem(SEEN_KEY, now)
    } catch {
      // Ignore storage failures.
    }
  }

  useEffect(() => {
    if (!open) return undefined
    const handlePointerDown = (event) => {
      if (ref.current && !ref.current.contains(event.target)) setOpen(false)
    }
    const handleKey = (event) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', handlePointerDown)
    document.addEventListener('keydown', handleKey)
    return () => {
      document.removeEventListener('mousedown', handlePointerDown)
      document.removeEventListener('keydown', handleKey)
    }
  }, [open])

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => {
          setOpen((current) => !current)
          if (!open) markSeen()
        }}
        className="relative inline-flex h-9 w-9 items-center justify-center rounded-[8px] text-[#64748b] transition-all hover:bg-[#f1f5f9] hover:text-accent-dark"
        aria-label={unread ? `Notifications · ${unread} new` : 'Notifications'}
        aria-expanded={open}
      >
        <Bell size={17} strokeWidth={1.8} />
        {unread ? (
          <span className="absolute right-[3px] top-[3px] flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-40" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
          </span>
        ) : null}
      </button>

      {open ? (
        <div className="animate-modal absolute right-0 top-[calc(100%+12px)] z-40 w-[320px] overflow-hidden rounded-[12px] border border-line bg-white shadow-menu">
          <div className="flex items-center justify-between border-b border-line/50 px-4 py-3">
            <p className="text-[11px] font-bold text-ink">Activity</p>
            <button
              type="button"
              onClick={markSeen}
              className="text-[9px] font-medium text-[#64748b] transition-colors hover:text-accent-dark"
            >
              Mark all read
            </button>
          </div>

          <div className="max-h-[270px] overflow-y-auto">
            {activities.slice(0, 5).map((activity, index) => (
              <div
                key={`${activity.time}-${index}`}
                className={classNames(
                  'border-b border-line/50 px-4 py-3 last:border-b-0',
                  index === 0 && 'bg-[var(--color-accent-soft)]/50',
                )}
              >
                <p className="text-[10px] leading-relaxed text-[var(--color-muted)]">{activity.text}</p>
                <p className="mt-1 text-[8.5px] text-[var(--color-muted)]">
                  {activity.at ? `${formatClock(activity.at)} · Today` : activity.time}
                </p>
              </div>
            ))}
          </div>

          <Link
            to="/administration"
            onClick={() => setOpen(false)}
            className="flex items-center justify-between border-t border-line/50 bg-[#f8fafc]/50 px-4 py-3 text-[9.5px] font-medium text-[#64748b] transition-colors hover:text-accent-dark"
          >
            Open audit trail
            <ArrowRight size={12} />
          </Link>
        </div>
      ) : null}
    </div>
  )
}
