import { useEffect, useRef } from 'react'

const SITE_KEY = import.meta.env.VITE_TURNSTILE_SITE_KEY
const SCRIPT = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'

interface TurnstileApi {
  render: (el: HTMLElement, options: Record<string, unknown>) => string
  reset: (id: string) => void
  remove: (id: string) => void
}

declare global {
  interface Window {
    turnstile?: TurnstileApi
  }
}

/** True when a site key is configured, i.e. sign-in must send a Turnstile token. */
export const TURNSTILE_ENABLED = Boolean(SITE_KEY)

let loading: Promise<void> | undefined
function loadScript(): Promise<void> {
  if (window.turnstile) return Promise.resolve()
  loading ??= new Promise((resolve, reject) => {
    const s = document.createElement('script')
    s.src = SCRIPT
    s.async = true
    s.onload = () => resolve()
    s.onerror = () => {
      loading = undefined
      reject(new Error('Could not load the verification check.'))
    }
    document.head.appendChild(s)
  })
  return loading
}

interface Props {
  /** Called with a fresh single-use token, or null when it expires or fails. Must be a stable function. */
  onToken: (token: string | null) => void
  /** Change this to get a new challenge, since a token can only be used once. */
  resetKey?: number
}

export function Turnstile({ onToken, resetKey }: Props) {
  const box = useRef<HTMLDivElement>(null)
  const widget = useRef<string>(undefined)

  useEffect(() => {
    if (!SITE_KEY) return
    let cancelled = false
    loadScript()
      .then(() => {
        if (cancelled || !box.current || !window.turnstile) return
        widget.current = window.turnstile.render(box.current, {
          sitekey: SITE_KEY,
          theme: 'dark',
          size: 'flexible',
          callback: (token: string) => onToken(token),
          'expired-callback': () => onToken(null),
          'error-callback': () => onToken(null),
        })
      })
      .catch(() => onToken(null))
    return () => {
      cancelled = true
      if (widget.current) window.turnstile?.remove(widget.current)
      widget.current = undefined
      onToken(null)
    }
  }, [onToken])

  useEffect(() => {
    if (widget.current) window.turnstile?.reset(widget.current)
  }, [resetKey])

  if (!SITE_KEY) return null
  return <div ref={box} className="turnstile" />
}
