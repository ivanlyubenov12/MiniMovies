import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { episodes, img, type Season } from '../api/tmdb'
import { keyOf, useLibrary } from '../lib/library'

interface Props {
  id: number
  seasons: Season[]
  season: number
  onSeason: (n: number) => void
  current?: { season: number; episode: number }
}

export function EpisodeList({ id, seasons, season, onSeason, current }: Props) {
  const lib = useLibrary()
  const watched = new Set(lib.watched[keyOf({ type: 'tv', id })] ?? [])
  const { data, error } = useQuery({ queryKey: ['episodes', id, season], queryFn: () => episodes(id, season) })

  return (
    <section className="episodes" aria-label="Episodes">
      <div className="chips" role="group" aria-label="Season">
        {seasons.map((s) => (
          <button key={s.number} className={`chip ${s.number === season ? 'is-active' : ''}`} onClick={() => onSeason(s.number)}>
            Season {s.number}
          </button>
        ))}
      </div>
      {error && <p className="notice">Couldn't load episodes: {(error as Error).message}</p>}
      <ol className="episode-list">
        {data?.map((ep) => {
          const isCurrent = current?.season === season && current.episode === ep.number
          return (
            <li key={ep.number}>
              <Link to={`/watch/tv/${id}?s=${season}&e=${ep.number}`} className={`episode ${isCurrent ? 'is-current' : ''}`} aria-current={isCurrent ? 'true' : undefined}>
                <span className="episode-still">
                  {ep.still ? <img src={img(ep.still, 'w300')} alt="" loading="lazy" /> : <span className="episode-still-empty" />}
                </span>
                <span className="episode-text">
                  <strong>
                    {ep.number}. {ep.name}
                  </strong>
                  <span className="poster-meta">
                    {ep.runtime ? `${ep.runtime} min` : ''}
                    {ep.runtime && watched.has(`${season}:${ep.number}`) ? ', ' : ''}
                    {watched.has(`${season}:${ep.number}`) ? 'Watched' : ''}
                  </span>
                  {ep.overview && <span className="episode-overview">{ep.overview}</span>}
                </span>
              </Link>
            </li>
          )
        })}
      </ol>
    </section>
  )
}
