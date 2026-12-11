import { useEffect, useState } from 'react'
import { WifiOff, Wifi } from 'lucide-react'
import { classNames } from '../../lib/format'

export default function OfflineIndicator() {
  const [online, setOnline] = useState(
    typeof navigator === 'undefined' ? true : navigator.onLine,
  )

  useEffect(() => {
    const onOnline = () => setOnline(true)
    const onOffline = () => setOnline(false)
    window.addEventListener('online', onOnline)
    window.addEventListener('offline', onOffline)
    return () => {
      window.removeEventListener('online', onOnline)
      window.removeEventListener('offline', onOffline)
    }
  }, [])

  if (online) return null

  return (
    <div className="fixed top-[64px] left-0 right-0 z-40 flex items-center justify-center gap-2 px-4 py-2 bg-[#b91c1c] text-white text-[10px] font-medium sm:top-[72px] lg:hidden">
      <WifiOff size={12} />
      <span>You’re offline — new changes are paused until you reconnect</span>
    </div>
  )
}
