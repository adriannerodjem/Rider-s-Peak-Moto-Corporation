import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Mail, Lock, Phone, AlertCircle, UserPlus } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { api } from '../lib/api'
import Button from '../components/ui/Button'
import { classNames } from '../lib/format'

export default function Register() {
  const navigate = useNavigate()
  const { login } = useAuth()
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    businessName: '',
    password: '',
    confirmPassword: '',
  })
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleChange = (key) => (event) => {
    setForm((prev) => ({ ...prev, [key]: event.target.value }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.')
      return
    }
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters.')
      return
    }
    setSubmitting(true)
    try {
      const response = await api.post('/auth/register', {
        fullName: form.fullName,
        email: form.email,
        phone: form.phone,
        businessName: form.businessName,
        password: form.password,
      })

      if (response.ok) {
        const data = await response.json()
        login(data.token, data.user)
        navigate('/')
      } else {
        const err = await response.json().catch(() => ({}))
        setError(err.message || 'Registration failed. Please try again.')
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
          <div className="flex h-12 w-12 items-center justify-center rounded-[16px] bg-accent/10 mx-auto mb-4 text-accent">
            <UserPlus size={24} strokeWidth={2} />
          </div>
          <h1 className="text-[26px] font-bold tracking-tight text-ink">Create account</h1>
          <p className="mt-2 text-[12px] text-[#64748b]">
            Join Rider’s Peak Dealer Management
          </p>
        </div>

        <Card className="p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <label className="field-label">Full name</label>
              <input
                type="text"
                autoComplete="name"
                required
                value={form.fullName}
                onChange={handleChange('fullName')}
                className="field-input"
                placeholder="Maria Santos"
              />
            </div>

            <div className="space-y-2">
              <label className="field-label">Business / dealership name</label>
              <input
                type="text"
                autoComplete="organization"
                required
                value={form.businessName}
                onChange={handleChange('businessName')}
                className="field-input"
                placeholder="Rider’s Peak Davao"
              />
            </div>

            <div className="space-y-2">
              <label className="field-label">Email address</label>
              <input
                type="email"
                autoComplete="email"
                required
                value={form.email}
                onChange={handleChange('email')}
                className="field-input"
                placeholder="you@dealership.com"
              />
            </div>

            <div className="space-y-2">
              <label className="field-label">Contact number</label>
              <input
                type="tel"
                autoComplete="tel"
                value={form.phone}
                onChange={handleChange('phone')}
                className="field-input"
                placeholder="+63 9xx xxx xxxx"
              />
            </div>

            <div className="space-y-2">
              <label className="field-label">Password</label>
              <input
                type="password"
                autoComplete="new-password"
                required
                value={form.password}
                onChange={handleChange('password')}
                className="field-input"
                placeholder="••••••••"
              />
              <p className="text-[9.5px] leading-none text-[#94a3b8]">
                At least 6 characters.
              </p>
            </div>

            <div className="space-y-2">
              <label className="field-label">Confirm password</label>
              <input
                type="password"
                autoComplete="new-password"
                required
                value={form.confirmPassword}
                onChange={handleChange('confirmPassword')}
                className="field-input"
                placeholder="••••••••"
              />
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
              {submitting ? 'Creating account…' : 'Create account'}
            </Button>
          </form>

          <div className="mt-6 border-t border-line pt-6">
            <p className="text-[11px] text-[#64748b] text-center">
              Already have an account?{' '}
              <Link to="/login" className="font-medium text-accent hover:text-accent-hover">
                Sign in
              </Link>
            </p>
          </div>
        </Card>

        <p className="mt-6 text-[10px] text-[#94a3b8] text-center">
          Rider’s Peak · Dealer Management · Secure registration
        </p>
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
