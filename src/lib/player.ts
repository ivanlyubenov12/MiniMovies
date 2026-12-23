import type { MediaType } from '../api/tmdb'

const EMBED_BASE = 'https://vidsrc.me/embed'
const PROXY = import.meta.env.VITE_PROXY_URL

export interface Selection {
  type: MediaType
  id: number
  season?: number
  episode?: number
}

export function embedUrl(sel: Selection): string {
  const url =
      sel.type === 'movie'
          ? `${EMBED_BASE}/movie/${sel.id}`
          : `${EMBED_BASE}/tv/${sel.id}/${sel.season}/${sel.episode}`
  return PROXY ? `${PROXY}?url=${encodeURIComponent(url)}` : url
}