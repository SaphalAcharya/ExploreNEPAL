import { useEffect, useState } from 'react'
import { ArrowRight, CheckCircle2 } from 'lucide-react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../data/AuthContext'
import { fetchFromApi } from '../lib/api'

const fieldClass = 'mt-2 w-full rounded-xl border border-ink/10 bg-white px-4 py-3 text-sm outline-none transition placeholder:text-ink/35 focus:border-forest focus:ring-2 focus:ring-forest/10'
const labelClass = 'block text-sm font-medium text-ink/80'

function AuthShell({ eyebrow, title, description, children }) {
  return <section className="mx-auto max-w-[560px] px-5 py-16 sm:px-8 sm:py-24">
    <div className="rounded-2xl border border-ink/10 p-6 sm:p-9">
      <p className="eyebrow">{eyebrow}</p>
      <h1 className="mt-2 font-display text-3xl font-medium sm:text-4xl">{title}</h1>
      <p className="mt-3 text-sm leading-6 text-ink/60">{description}</p>
      {children}
    </div>
  </section>
}

export function Login() {
  const { user, loading, login } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (loading) return null
  if (user) return <Navigate to={user.is_staff ? '/dashboard' : '/my-bookings'} replace />

  const handleSubmit = async (event) => {
    event.preventDefault()
    const values = Object.fromEntries(new FormData(event.currentTarget).entries())
    setSubmitting(true)
    setError('')
    try {
      const signedInUser = await login(values.email, values.password)
      const nextPath = location.state?.from?.pathname
      const safeNextPath = nextPath?.startsWith('/') && !nextPath.startsWith('//') ? nextPath : '/my-bookings'
      navigate(signedInUser.is_staff ? '/dashboard' : safeNextPath, { replace: true })
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setSubmitting(false)
    }
  }

  return <AuthShell eyebrow="Welcome back" title="Sign in to your account." description="Sign in to request a trek and keep track of your booking requests.">
    <form onSubmit={handleSubmit} className="mt-7 grid gap-5">
      {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-800">{error}</p>}
      <label className={labelClass}>Email address<input required type="email" name="email" autoComplete="email" className={fieldClass} placeholder="you@example.com" /></label>
      <label className={labelClass}>Password<input required type="password" name="password" autoComplete="current-password" className={fieldClass} /></label>
      <button disabled={submitting} className="button-dark mt-1 w-full disabled:opacity-60">{submitting ? 'Signing in…' : 'Sign in'} <ArrowRight size={16} /></button>
    </form>
    <p className="mt-6 text-center text-sm text-ink/60">New to Explore Nepal? <Link to="/register" state={location.state} className="font-semibold text-forest underline underline-offset-4">Create an account</Link></p>
  </AuthShell>
}

export function Register() {
  const { user, loading, register } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (loading) return null
  if (user) return <Navigate to={user.is_staff ? '/dashboard' : '/my-bookings'} replace />

  const handleSubmit = async (event) => {
    event.preventDefault()
    const values = Object.fromEntries(new FormData(event.currentTarget).entries())
    setSubmitting(true)
    setError('')
    try {
      const signedInUser = await register(values)
      const nextPath = location.state?.from?.pathname
      const safeNextPath = nextPath?.startsWith('/') && !nextPath.startsWith('//') ? nextPath : '/my-bookings'
      navigate(signedInUser.is_staff ? '/dashboard' : safeNextPath, { replace: true })
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setSubmitting(false)
    }
  }

  return <AuthShell eyebrow="Your trail starts here" title="Create your account." description="An account is required to send a booking request. You can still browse treks or contact us without signing in.">
    <form onSubmit={handleSubmit} className="mt-7 grid gap-5 sm:grid-cols-2">
      {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-800 sm:col-span-2">{error}</p>}
      <label className={labelClass}>First name<input required minLength="1" maxLength="150" name="first_name" autoComplete="given-name" className={fieldClass} /></label>
      <label className={labelClass}>Last name<input required minLength="1" maxLength="150" name="last_name" autoComplete="family-name" className={fieldClass} /></label>
      <label className={`${labelClass} sm:col-span-2`}>Email address<input required type="email" name="email" autoComplete="email" className={fieldClass} placeholder="you@example.com" /></label>
      <label className={`${labelClass} sm:col-span-2`}>Password<input required type="password" name="password" autoComplete="new-password" minLength="8" className={fieldClass} /><span className="mt-2 block text-xs font-normal text-ink/50">Use a strong password that isn’t commonly used.</span></label>
      <button disabled={submitting} className="button-dark mt-1 w-full disabled:opacity-60 sm:col-span-2">{submitting ? 'Creating account…' : 'Create account'} <ArrowRight size={16} /></button>
    </form>
    <p className="mt-6 text-center text-sm text-ink/60">Already registered? <Link to="/login" className="font-semibold text-forest underline underline-offset-4">Sign in</Link></p>
  </AuthShell>
}

export function MyBookings() {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchFromApi('/my-bookings/')
      .then((response) => setBookings(response.results))
      .catch((requestError) => setError(requestError.message))
      .finally(() => setLoading(false))
  }, [])

  return <section className="mx-auto max-w-[1000px] px-5 py-14 sm:px-8 sm:py-20">
    <p className="eyebrow">Your account</p>
    <h1 className="mt-2 font-display text-3xl font-medium sm:text-4xl">Your trek requests.</h1>
    <p className="mt-3 text-sm text-ink/60">Requests are not confirmed until our team contacts you.</p>
    {loading && <p className="mt-8 text-sm text-ink/60" role="status">Loading your requests…</p>}
    {error && <p className="mt-8 rounded-xl bg-red-50 p-4 text-sm text-red-800" role="alert">{error}</p>}
    {!loading && !error && !bookings.length && <div className="mt-8 rounded-2xl border border-dashed border-ink/20 p-8 text-center"><CheckCircle2 className="mx-auto text-moss" /><p className="mt-3 font-display text-xl">No requests yet.</p><Link to="/packages" className="button-dark mt-5">Explore treks <ArrowRight size={16} /></Link></div>}
    <div className="mt-8 grid gap-4">{bookings.map((booking) => <article key={booking.id} className="flex flex-col justify-between gap-4 rounded-2xl border border-ink/10 p-5 sm:flex-row sm:items-center"><div><h2 className="font-display text-xl font-semibold">{booking.trek_name}</h2><p className="mt-2 text-sm text-ink/60">Start: {booking.preferred_start_date} · {booking.travelers} {booking.travelers === 1 ? 'traveler' : 'travelers'}</p></div><span className="w-fit rounded-full bg-cream px-4 py-2 text-xs font-semibold capitalize text-forest">{booking.status}</span></article>)}</div>
  </section>
}
