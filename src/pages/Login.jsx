import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AlertCircle } from 'lucide-react'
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
    <div className="min-h-screen flex items-center justify-center bg-[#f1f5f9] px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mx-auto mb-4">
            <img
              src="/peak-logo.png"
              alt="Rider's Peak"
              className="h-16 w-auto rounded-[12px]"
            />
          </div>
          <h1 className="text-[26px] font-bold tracking-tight text-ink">Rider's Peak</h1>
          <p className="mt-2 text-[12px] text-[#64748b]">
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
                placeholder="••••••••"
              />
            </div>

            <div className="space-y-2">
              <label className="field-label">Role</label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="field-input"
              >
                <option value="staff">Staff</option>
                <option value="admin">Administrator</option>
                <option value="dealer">Dealer</option>
              </select>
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

        <div className="mt-6 border-t border-line pt-6">
          <p className="text-[11px] text-[#64748b] text-center">
            Don't have an account?{' '}
            <Link to="/register" className="font-medium text-accent hover:text-accent-hover">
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