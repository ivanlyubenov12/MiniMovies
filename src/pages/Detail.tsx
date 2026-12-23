import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { details, img, type MediaType } from '../api/tmdb'
import { EpisodeList } from '../components/EpisodeList'
import { Poster } from '../components/Poster'
import { Row } from '../components/Row'
import { TrailerModal } from '../components/TrailerModal'
import { keyOf, toEntry, toggleList, useLibrary } from '../lib/library'

export function Detail() {
  const { type, id } = useParams()
  const t = type as MediaType
  const n = Number(id)
  const lib = useLibrary()
  const { data: d, error } = useQuery({ queryKey: ['details', t, n], queryFn: () => details(t, n), enabled: Number.isFinite(n) && (t === 'movie' || t === 'tv') })
  const prog = lib.history[keyOf({ type: t, id: n })]
  const [season, setSeason] = useState<number>()
  const [trailerOpen, setTrailerOpen] = useState(false)

  if (error) return <p className="notice page">Couldn't load this title: {(error as Error).message}</p>
  if (!d) return <div className="page"><div className="detail-skeleton" aria-busy /></div>

  const saved = Boolean(lib.list[keyOf(d)])
  const shownSeason = season ?? prog?.season ?? d.seasons[0]?.number ?? 1
  const playTo = d.type === 'tv' ? `/watch/tv/${d.id}?s=${prog?.season ?? 1}&e=${prog?.episode ?? 1}` : `/watch/movie/${d.id}`
  const facts = [d.type === 'tv' ? 'Series' : 'Movie', d.year, d.runtime ? `${d.runtime} min` : '', d.rating ? `${d.rating.toFixed(1)} rating` : ''].filter(Boolean)

  return (
    <>
      <section className="hero hero-detail">
        {d.backdrop && <img className="hero-art" src={img(d.backdrop, 'w1280')} alt="" />}
      </section>
      <div className="detail">
        <img className="detail-poster" src={img(d.poster, 'w500')} alt={`Poster of ${d.title}`} />
        <div className="detail-copy">
          <h1>{d.title}</h1>
          {d.tagline && <p className="tagline">{d.tagline}</p>}
          <p className="hero-meta">{facts.join(', ')}</p>
          <p className="hero-meta">{d.genres.join(', ')}</p>
          <p className="overview">{d.overview}</p>
          <div className="actions">
            <Link to={playTo} className="btn btn-primary">
              {prog ? (d.type === 'tv' ? `Resume S${prog.season} E${prog.episode}` : 'Resume') : 'Play'}
            </Link>
            {d.trailer && (
              <button className="btn" onClick={() => setTrailerOpen(true)}>
                Trailer
              </button>
            )}
            <button className="btn" onClick={() => toggleList(toEntry(d))} aria-pressed={saved}>
              {saved ? 'Remove from My list' : 'Add to My list'}
            </button>
          </div>
        </div>
      </div>
      {trailerOpen && d.trailer && <TrailerModal videoKey={d.trailer} title={d.title} onClose={() => setTrailerOpen(false)} />}
      <div className="shelves">
        {d.type === 'tv' && d.seasons.length > 0 && (
          <div className="page-inner">
            <h2 className="section-title">Episodes</h2>
            <EpisodeList id={d.id} seasons={d.seasons} season={shownSeason} onSeason={setSeason} />
          </div>
        )}
        {d.cast.length > 0 && (
          <Row title="Cast">
            {d.cast.map((c) => (
              <div key={c.id} className="cast">
                {c.profile ? <img src={img(c.profile, 'w185')} alt="" loading="lazy" /> : <span className="cast-empty" />}
                <span className="poster-title">{c.name}</span>
                <span className="poster-meta">{c.character}</span>
              </div>
            ))}
          </Row>
        )}
        {d.similar.length > 0 && (
          <Row title="More like this">
            {d.similar.map((s) => (
              <Poster key={keyOf(s)} {...s} />
            ))}
          </Row>
        )}
      </div>
    </>
  )
}
