import { useEffect, useRef, useState, type FormEvent } from 'react'
import { MIN_PASSWORD, signIn, signOut, signUp, useUser } from '../lib/auth'
import { supabase } from '../lib/supabase'
import { startSync } from '../lib/sync'
import { TURNSTILE_ENABLED, Turnstile } from './Turnstile'

export function AccountButton() {
  const user = useUser()
  const userId = user?.id
  const [open, setOpen] = useState(false)
  const [mode, setMode] = useState<'signin' | 'signup'>('signin')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [captcha, setCaptcha] = useState<string | null>(null)
  const [captchaReset, setCaptchaReset] = useState(0)
  const dialog = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    if (!userId) return
    return startSync(userId)
  }, [userId])

  useEffect(() => {
    const d = dialog.current
    if (open && d && !d.open) d.showModal()
    if (!open && d?.open) d.close()
  }, [open])

  if (!supabase) return null

  async function submit(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    const run = mode === 'signin' ? signIn : signUp
    const message = await run(email.trim(), password, captcha ?? undefined)
    setBusy(false)
    // A Turnstile token works once, so every attempt needs a fresh one.
    setCaptcha(null)
    setCaptchaReset((n) => n + 1)
    if (message) setError(message)
    // On success the session arrives through onAuthStateChange and this dialog goes away.
  }

  if (user) {
    return (
      <div className="account">
        <span className="account-email" title={user.email}>
          {user.email}
        </span>
        <button className="btn btn-small" onClick={() => void signOut()}>
          Sign out
        </button>
      </div>
    )
  }

  const signup = mode === 'signup'
  return (
    <div className="account">
      <button className="btn btn-small" onClick={() => setOpen(true)}>
        Sign in
      </button>
      <dialog
        ref={dialog}
        className="signin"
        aria-label={signup ? 'Create account' : 'Sign in'}
        onClose={() => {
          setOpen(false)
          setPassword('')
          setError(null)
        }}
      >
        <h2>{signup ? 'Create account' : 'Sign in'}</h2>
        <form onSubmit={submit}>
          <p className="muted">Save your list and watch history to an account and use it on any device.</p>
          <label htmlFor="signin-email">Email</label>
          <input id="signin-email" type="email" autoComplete="email" required autoFocus value={email} onChange={(e) => setEmail(e.target.value)} />
          <label htmlFor="signin-password">Password</label>
          <div className="password-row">
            <input
              id="signin-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete={signup ? 'new-password' : 'current-password'}
              minLength={MIN_PASSWORD}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <button type="button" className="btn btn-small" onClick={() => setShowPassword((v) => !v)} aria-pressed={showPassword}>
              {showPassword ? 'Hide' : 'Show'}
            </button>
          </div>
          {signup && <p className="muted hint">At least {MIN_PASSWORD} characters. There's no password reset, so keep it somewhere safe.</p>}
          <Turnstile onToken={setCaptcha} resetKey={captchaReset} />
          {error && <p className="error">{error}</p>}
          <div className="actions">
            <button className="btn btn-primary" type="submit" disabled={busy || (TURNSTILE_ENABLED && !captcha)}>
              {busy ? 'Please wait…' : signup ? 'Create account' : 'Sign in'}
            </button>
            <button
              className="btn"
              type="button"
              onClick={() => {
                setMode(signup ? 'signin' : 'signup')
                setError(null)
              }}
            >
              {signup ? 'I have an account' : 'Create account'}
            </button>
          </div>
        </form>
      </dialog>
    </div>
  )
}
