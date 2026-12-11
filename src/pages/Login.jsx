import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AlertCircle, ChevronDown } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { api } from '../lib/api'
import Button from '../components/ui/Button'
import { classNames } from '../lib/format'

export default function Login() {
  const navigate = useNavigate()
  const { login } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState('staff')
  const [error, setError] = useState('')
  const [forgotOpen, setForgotOpen] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      const response = await api.post('/auth/login', {
        email,
        password,
        role,
      })

      if (response.ok) {
        const data = await response.json()
        login(data.token, data.user)
        navigate(data.user.role === 'admin' ? '/administration' : '/')
      } else {
        const err = await response.json().catch(() => ({}))
        setError(err.message || 'Invalid email, password, or role.')
      }
    } catch {
      setError('Unable to connect to the server. Check your connection and API URL.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0B1324] px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full">
        <div className="text-center mb-8 mt-10">
          <div className="flex items-center justify-center mx-auto mb-4">
            <img
              src="/peak-logo.png"
              alt="Rider's Peak"
              className="h-[150px] w-auto rounded-[12px]"
            />
          </div>
          <p className="text-[15px] font-medium text-[#cbd5e1]">
            Dealer Management System — Sign in
          </p>
        </div>

        <Card className="p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <label className="field-label">Email address</label>
              <input
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="field-input"
                placeholder="you@dealership.com"
              />
            </div>

            <div className="space-y-2">
              <label className="field-label">Password</label>
              <input
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="field-input"
                placeholder="Enter your password"
              />
            </div>

            <div className="flex justify-end -mt-1">
              <button
                type="button"
                onClick={() => setForgotOpen((v) => !v)}
                className="text-[11px] font-semibold uppercase tracking-wide text-[#f97316] hover:text-[#ea580c]"
              >
                Forgot password?
              </button>
            </div>

            {forgotOpen ? (
              <div className="rounded-[8px] border border-[#e2e8f0] bg-[#f8fafc] px-3 py-2">
                <p className="text-[10.5px] text-[#334155] leading-relaxed">
                  Contact your administrator to reset your password.
                </p>
              </div>
            ) : null}

            <div className="space-y-2">
              <label className="field-label">Role</label>
              <div className="relative">
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="field-input pr-9"
                >
                  <option value="staff">Staff</option>
                  <option value="admin">Admin</option>
                  <option value="dealer">Dealer</option>
                </select>
                <ChevronDown
                  size={16}
                  className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#475569]"
                />
              </div>
            </div>

            {error ? (
              <div className="rounded-[8px] border border-[#fca5a5] bg-[#fef2f2] px-3 py-2">
                <div className="flex items-start gap-2">
                  <AlertCircle size={14} className="text-[#dc2626] shrink-0 mt-0.5" />
                  <p className="text-[10.5px] text-[#b91c1c] leading-relaxed">{error}</p>
                </div>
              </div>
            ) : null}

            <Button
              type="submit"
              variant="primary"
              size="lg"
              className="w-full"
              disabled={submitting}
            >
              {submitting ? 'Signing in…' : 'Sign in'}
            </Button>
          </form>
        </Card>

        <div className="mt-6 border-t border-white/20 pt-6">
          <p className="text-[12.5px] text-[#cbd5e1] text-center">
            Don't have an account?{' '}
            <Link
              to="/register"
              className="font-semibold text-white underline underline-offset-2 hover:text-[#6BA3BE]"
            >
              Register
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}

function Card({ children, className = '' }) {
  return (
    <div
      className={classNames(
        'rounded-[12px] border border-line bg-white shadow-card',
        className,
      )}
    >
      {children}
    </div>
  )
}