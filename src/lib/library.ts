import { useSyncExternalStore } from 'react'
import type { MediaType } from '../api/tmdb'

export interface Entry {
  type: MediaType
  id: number
  title: string
  poster: string
  backdrop: string | null
}

export interface Progress extends Entry {
  season?: number
  episode?: number
  total?: number
  updatedAt: number
}

export interface Library {
  history: Record<string, Progress>
  list: Record<string, Entry & { addedAt: number }>
  /** show key -> "season:episode" strings */
  watched: Record<string, string[]>
  /** Time of the last local change; used to decide which copy wins when syncing with an account. */
  updatedAt?: number
}

const STORAGE_KEY = 'minimovies:library:v1'
export const keyOf = (t: { type: MediaType; id: number }) => `${t.type}-${t.id}`

function load(): Library {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return { history: {}, list: {}, watched: {}, ...JSON.parse(raw) }
  } catch {
    // corrupted or unavailable storage: start fresh
  }
  return { history: {}, list: {}, watched: {} }
}

let state = load()
const listeners = new Set<() => void>()

function commit(next: Library, touch = true) {
  state = touch ? { ...next, updatedAt: Date.now() } : next
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // storage full or blocked: keep in memory
  }
  listeners.forEach((l) => l())
}

export const emptyLibrary = (): Library => ({ history: {}, list: {}, watched: {} })
export const getLibrary = () => state

/** Overwrite the local library without counting it as a new local edit (used when syncing). */
export const replaceLibrary = (next: Library) => commit(next, false)

export function subscribeLibrary(l: () => void) {
  listeners.add(l)
  return () => {
    listeners.delete(l)
  }
}

/** Combine two libraries without losing anything: newest history entry wins, lists and watched episodes are unioned. */
export function mergeLibraries(a: Library, b: Library): Library {
  const history = { ...a.history }
  for (const [k, p] of Object.entries(b.history)) {
    if (!history[k] || p.updatedAt > history[k].updatedAt) history[k] = p
  }
  const watched: Library['watched'] = { ...a.watched }
  for (const [k, marks] of Object.entries(b.watched)) {
    watched[k] = [...new Set([...(watched[k] ?? []), ...marks])]
  }
  return {
    history,
    list: { ...b.list, ...a.list },
    watched,
    updatedAt: Math.max(a.updatedAt ?? 0, b.updatedAt ?? 0),
  }
}

function subscribe(l: () => void) {
  listeners.add(l)
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) {
      state = load()
      l()
    }
  }
  window.addEventListener('storage', onStorage)
  return () => {
    listeners.delete(l)
    window.removeEventListener('storage', onStorage)
  }
}

export const useLibrary = () => useSyncExternalStore(subscribe, () => state)

export function recordWatch(entry: Entry, season?: number, episode?: number, total?: number) {
  const k = keyOf(entry)
  const watched = { ...state.watched }
  if (season !== undefined && episode !== undefined) {
    const mark = `${season}:${episode}`
    const seen = watched[k] ?? []
    if (!seen.includes(mark)) watched[k] = [...seen, mark]
  }
  commit({
    ...state,
    watched,
    history: { ...state.history, [k]: { ...entry, season, episode, total, updatedAt: Date.now() } },
  })
}

export function removeFromHistory(k: string) {
  const history = { ...state.history }
  delete history[k]
  commit({ ...state, history })
}

export function toggleList(entry: Entry) {
  const k = keyOf(entry)
  const list = { ...state.list }
  if (list[k]) delete list[k]
  else list[k] = { ...entry, addedAt: Date.now() }
  commit({ ...state, list })
}

export function toEntry(t: { type: MediaType; id: number; title: string; poster: string; backdrop: string | null }): Entry {
  return { type: t.type, id: t.id, title: t.title, poster: t.poster, backdrop: t.backdrop }
}
