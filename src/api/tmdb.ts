const BASE = 'https://api.themoviedb.org/3'
const KEY = import.meta.env.VITE_TMDB_KEY

export type MediaType = 'movie' | 'tv'

export interface Title {
  id: number
  type: MediaType
  title: string
  year: string
  poster: string
  backdrop: string | null
  overview: string
  rating: number
}

export interface Season {
  number: number
  name: string
  episodeCount: number
}

export interface Episode {
  number: number
  name: string
  overview: string
  still: string | null
  runtime: number | null
}

export interface CastMember {
  id: number
  name: string
  character: string
  profile: string | null
}

export interface Details extends Title {
  tagline: string
  genres: string[]
  runtime: number | null
  status: string
  seasons: Season[]
  totalEpisodes: number
  cast: CastMember[]
  similar: Title[]
  /** YouTube video key of the best trailer, if TMDB lists one. */
  trailer: string | null
}

export interface Genre {
  id: number
  name: string
}

interface Raw {
  id: number
  media_type?: string
  title?: string
  name?: string
  poster_path?: string | null
  backdrop_path?: string | null
  overview?: string
  vote_average?: number
  release_date?: string
  first_air_date?: string
}

async function get<T>(path: string, params: Record<string, string> = {}, signal?: AbortSignal): Promise<T> {
  if (!KEY) throw new Error('VITE_TMDB_KEY is not set (see .env.example)')
  const qs = new URLSearchParams({ api_key: KEY, ...params })
  const res = await fetch(`${BASE}${path}?${qs}`, { signal })
  if (!res.ok) throw new Error(`TMDB ${res.status}`)
  return res.json() as Promise<T>
}

export function toTitle(r: Raw, fallback?: MediaType): Title | null {
  const type = r.media_type ?? fallback
  if ((type !== 'movie' && type !== 'tv') || !r.poster_path) return null
  return {
    id: r.id,
    type,
    title: (type === 'movie' ? r.title : r.name) ?? '',
    year: (r.release_date || r.first_air_date || '').split('-')[0],
    poster: r.poster_path,
    backdrop: r.backdrop_path ?? null,
    overview: r.overview ?? '',
    rating: r.vote_average ?? 0,
  }
}

/** Movie and TV ids are separate spaces in TMDB, so dedupe on type + id. */
export function dedupe(items: Title[]): Title[] {
  const seen = new Set<string>()
  return items.filter((i) => {
    const k = `${i.type}-${i.id}`
    if (seen.has(k)) return false
    seen.add(k)
    return true
  })
}

const toTitles = (raw: Raw[] = [], fallback?: MediaType) =>
  dedupe(raw.map((r) => toTitle(r, fallback)).filter((t): t is Title => t !== null))

export interface Page {
  items: Title[]
  page: number
  totalPages: number
}

type RawPage = { results: Raw[]; page: number; total_pages: number }
const toPage = (p: RawPage, fallback?: MediaType): Page => ({
  items: toTitles(p.results, fallback),
  page: p.page,
  totalPages: p.total_pages,
})

export const trending = async () => toPage(await get<RawPage>('/trending/all/week'))

export const shelf = async (type: MediaType, kind: 'popular' | 'top_rated') =>
  toPage(await get<RawPage>(`/${type}/${kind}`), type)

export const discover = async (type: MediaType, page: number, genre?: number) =>
  toPage(
    await get<RawPage>(`/discover/${type}`, {
      page: String(page),
      sort_by: 'popularity.desc',
      'vote_count.gte': '100',
      ...(genre ? { with_genres: String(genre) } : {}),
    }),
    type,
  )

export const genres = async (type: MediaType) => (await get<{ genres: Genre[] }>(`/genre/${type}/list`)).genres

export const search = async (query: string, signal?: AbortSignal) =>
  toPage(await get<RawPage>('/search/multi', { query }, signal)).items

export function pickTrailer(videos: { key: string; site: string; type: string; official: boolean }[]): string | null {
  const yt = videos.filter((v) => v.site === 'YouTube')
  const best =
    yt.find((v) => v.type === 'Trailer' && v.official) ?? yt.find((v) => v.type === 'Trailer') ?? yt.find((v) => v.type === 'Teaser')
  return best?.key ?? null
}

export async function details(type: MediaType, id: number): Promise<Details> {
  const d = await get<
    Raw & {
      tagline?: string
      genres?: Genre[]
      runtime?: number
      episode_run_time?: number[]
      status?: string
      number_of_episodes?: number
      seasons?: { season_number: number; name: string; episode_count: number }[]
      credits?: { cast: { id: number; name: string; character: string; profile_path: string | null }[] }
      similar?: { results: Raw[] }
      videos?: { results: { key: string; site: string; type: string; official: boolean }[] }
    }
  >(`/${type}/${id}`, { append_to_response: 'credits,similar,videos' })
  const base = toTitle({ ...d, media_type: type }) ?? {
    id,
    type,
    title: (type === 'movie' ? d.title : d.name) ?? '',
    year: '',
    poster: '',
    backdrop: d.backdrop_path ?? null,
    overview: d.overview ?? '',
    rating: d.vote_average ?? 0,
  }
  return {
    ...base,
    tagline: d.tagline ?? '',
    genres: d.genres?.map((g) => g.name) ?? [],
    runtime: d.runtime ?? d.episode_run_time?.[0] ?? null,
    status: d.status ?? '',
    seasons: (d.seasons ?? [])
      .filter((s) => s.season_number > 0)
      .map((s) => ({ number: s.season_number, name: s.name, episodeCount: s.episode_count })),
    totalEpisodes: d.number_of_episodes ?? 0,
    cast: (d.credits?.cast ?? []).slice(0, 18).map((c) => ({
      id: c.id,
      name: c.name,
      character: c.character,
      profile: c.profile_path,
    })),
    similar: toTitles(d.similar?.results, type),
    trailer: pickTrailer(d.videos?.results ?? []),
  }
}

export async function episodes(id: number, season: number): Promise<Episode[]> {
  const d = await get<{
    episodes: { episode_number: number; name: string; overview: string; still_path: string | null; runtime: number | null }[]
  }>(`/tv/${id}/season/${season}`)
  return d.episodes.map((e) => ({
    number: e.episode_number,
    name: e.name,
    overview: e.overview,
    still: e.still_path,
    runtime: e.runtime,
  }))
}

type Size = 'w185' | 'w300' | 'w342' | 'w500' | 'w780' | 'w1280'
export const img = (path: string, size: Size) => `https://image.tmdb.org/t/p/${size}${path}`
