import type { User } from '@supabase/supabase-js'
import { useEffect, useState } from 'react'
import { emptyLibrary, replaceLibrary } from './library'
import { supabase } from './supabase'

export function useUser(): User | null {
  const [user, setUser] = useState<User | null>(null)
  useEffect(() => {
    if (!supabase) return
    supabase.auth.getSession().then(({ data }) => setUser(data.session?.user ?? null))
    const { data } = supabase.auth.onAuthStateChange((_event, session) => setUser(session?.user ?? null))
    return () => data.subscription.unsubscribe()
  }, [])
  return user
}

export const MIN_PASSWORD = 8

export async function signIn(email: string, password: string, captchaToken?: string): Promise<string | null> {
  if (!supabase) return 'Accounts are not configured.'
  const { error } = await supabase.auth.signInWithPassword({ email, password, options: { captchaToken } })
  return error?.message ?? null
}

export async function signUp(email: string, password: string, captchaToken?: string): Promise<string | null> {
  if (!supabase) return 'Accounts are not configured.'
  const { data, error } = await supabase.auth.signUp({ email, password, options: { captchaToken } })
  if (error) return error.message
  // With "Confirm email" switched on, Supabase creates the user but waits for an email we can't send.
  if (!data.session) return 'Your account needs email confirmation, which is turned on in Supabase. Ask the site owner to turn it off.'
  return null
}

export async function signOut() {
  await supabase?.auth.signOut()
  // Don't leave one account's library on a shared device. It stays in the account.
  replaceLibrary(emptyLibrary())
}
