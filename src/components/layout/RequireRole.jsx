import { Navigate } from 'react-router-dom'
import { ShieldAlert, ArrowLeft } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

const ROLE_LABELS = {
  admin: 'Administrator',
  staff: 'Staff',
  dealer: 'Dealer',
}

/**
 * Client-side guard for screens a role should not open.
 * The backend enforces the same rules server-side — this only avoids showing
 * a page that would immediately 403.
 */
export default function RequireRole({ roles, children }) {
  const { isAuthenticated, role } = useAuth()

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  if (roles && roles.length > 0 && !roles.includes(role)) {
    return (
      <div className="mx-auto flex max-w-[520px] flex-col items-center rounded-[12px] border border-line bg-white px-6 py-12 text-center shadow-card">
        <div className="flex h-12 w-12 items-center justify-center rounded-[16px] bg-[#fef2f2] text-[#dc2626]">
          <ShieldAlert size={22} strokeWidth={2} />
        </div>
        <h1 className="mt-4 text-[18px] font-bold tracking-tight text-ink">
          Access restricted
        </h1>
        <p className="mt-2 max-w-[380px] text-[11.5px] leading-relaxed text-[#64748b]">
          This area is limited to{' '}
          {roles.map((item) => ROLE_LABELS[item] || item).join(' or ')} accounts.
          You are signed in as {ROLE_LABELS[role] || role || 'a user'}.
        </p>
        <Link
          to="/"
          className="mt-6 inline-flex items-center gap-2 rounded-[8px] bg-accent px-4 py-2.5 text-[11px] font-semibold text-white transition-colors hover:bg-accent-hover"
        >
          <ArrowLeft size={14} />
          Back to overview
        </Link>
      </div>
    )
  }

  return children
}
