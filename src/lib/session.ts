import { useSyncExternalStore } from 'react'
import type { MediaType } from '../api/tmdb'

/** What the persistent player is currently playing. */
export interface Session {
  type: MediaType
  id: number
  season?: number
  episode?: number
  title: string
}

interface Snapshot {
  session: Session | null
  /** The watch page's placeholder. While it exists the player fills it; otherwise the player is a mini window. */
  slot: HTMLElement | null
}

let snap: Snapshot = { session: null, slot: null }
const listeners = new Set<() => void>()

function set(next: Snapshot) {
  snap = next
  listeners.forEach((l) => l())
}

export const sessionPath = (s: Session) =>
  s.type === 'tv' ? `/watch/tv/${s.id}?s=${s.season ?? 1}&e=${s.episode ?? 1}` : `/watch/movie/${s.id}`

export function setSession(s: Session) {
  const c = snap.session
  if (c && c.type === s.type && c.id === s.id && c.season === s.season && c.episode === s.episode && c.title === s.title) return
  set({ ...snap, session: s })
}

export const setSlot = (slot: HTMLElement | null) => {
  if (slot !== snap.slot) set({ ...snap, slot })
}

export const closePlayer = () => set({ ...snap, session: null })

export const usePlayerSession = () =>
  useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    () => snap,
  )
