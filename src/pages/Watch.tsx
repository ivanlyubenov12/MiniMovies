import { useQuery } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { details, episodes, type MediaType } from '../api/tmdb'
import { EpisodeList } from '../components/EpisodeList'
import { recordWatch, toEntry } from '../lib/library'
import { setSession, setSlot } from '../lib/session'

export function Watch() {
  const { type, id } = useParams()
  const [params] = useSearchParams()
  const t = type as MediaType
  const n = Number(id)
  const s = Number(params.get('s')) || 1
  const e = Number(params.get('e')) || 1
  const valid = Number.isFinite(n) && (t === 'movie' || t === 'tv')
  const { data: d, error } = useQuery({ queryKey: ['details', t, n], queryFn: () => details(t, n), enabled: valid })
  const eps = useQuery({ queryKey: ['episodes', n, s], queryFn: () => episodes(n, s), enabled: valid && t === 'tv' })
  const [shown, setShown] = useState<number>()
  const [theater, setTheater] = useState(() => localStorage.getItem('minimovies:theater') === '1')

  useEffect(() => {
    localStorage.setItem('minimovies:theater', theater ? '1' : '0')
    if (theater) document.documentElement.dataset.theater = ''
    return () => {
      delete document.documentElement.dataset.theater
    }
  }, [theater])

  useEffect(() => {
    const onKey = (ev: KeyboardEvent) => {
      if (ev.target instanceof HTMLElement && /^(INPUT|TEXTAREA|SELECT)$/.test(ev.target.tagName)) return
      if (ev.key === 't') setTheater((v) => !v)
      else if (ev.key === 'Escape') setTheater(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  useEffect(() => {
    if (!valid) return
    setSession({ type: t, id: n, season: t === 'tv' ? s : undefined, episode: t === 'tv' ? e : undefined, title: d?.title ?? '' })
  }, [valid, t, n, s, e, d?.title])

  useEffect(() => {
    if (!d) return
    if (d.type === 'tv') recordWatch(toEntry(d), s, e, d.totalEpisodes)
    else recordWatch(toEntry(d))
  }, [d, s, e])

  if (!valid) return <p className="notice page">That link doesn't point to a movie or series.</p>
  if (error) return <p className="notice page">Couldn't load this title: {(error as Error).message}</p>

  const current = eps.data?.find((x) => x.number === e)
  let next: { s: number; e: number } | undefined
  if (d?.type === 'tv' && eps.data) {
    const later = eps.data.find((x) => x.number > e)
    if (later) next = { s, e: later.number }
    else if (d.seasons.some((x) => x.number === s + 1)) next = { s: s + 1, e: 1 }
  }

  return (
    <div className="page watch">
      <div className="player-slot" ref={setSlot} />
      <div className="watch-head">
        <div>
          <h1 className="watch-title">{d?.title ?? ''}</h1>
          {t === 'tv' && (
            <p className="hero-meta">
              Season {s}, episode {e}
              {current ? `: ${current.name}` : ''}
            </p>
          )}
        </div>
        <div className="actions">
          <button className="btn" onClick={() => setTheater((v) => !v)} aria-pressed={theater} title="Shortcut: T">
            {theater ? 'Exit theater mode' : 'Theater mode'}
          </button>
          <Link to={`/title/${t}/${n}`} className="btn">
            Details
          </Link>
          {next && (
            <Link to={`/watch/tv/${n}?s=${next.s}&e=${next.e}`} className="btn btn-primary">
              Next episode
            </Link>
          )}
        </div>
      </div>
      {d?.type === 'tv' && (
        <EpisodeList id={n} seasons={d.seasons} season={shown ?? s} onSeason={setShown} current={{ season: s, episode: e }} />
      )}
    </div>
  )
}
