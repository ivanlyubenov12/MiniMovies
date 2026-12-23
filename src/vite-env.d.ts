/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_TMDB_KEY: string
  readonly VITE_PROXY_URL?: string
  readonly VITE_SUPABASE_URL?: string
  readonly VITE_TURNSTILE_SITE_KEY?: string
  readonly VITE_SUPABASE_PUBLISHABLE_KEY?: string
}
