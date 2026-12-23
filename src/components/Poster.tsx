import { Link } from 'react-router-dom'
import { img, type MediaType } from '../api/tmdb'
import { toEntry, toggleList, useLibrary, keyOf } from '../lib/library'

interface P {
  type: MediaType
  id: number
  title: string
  year?: string
  poster: string
  backdrop: string | null
}

export function Poster(p: P) {
  const lib = useLibrary()
  const saved = Boolean(lib.list[keyOf(p)])
  return (
    <div className="poster">
      <Link to={`/title/${p.type}/${p.id}`} className="poster-link">
        <img src={img(p.poster, 'w342')} alt="" loading="lazy" width={342} height={513} />
        <span className="poster-title">{p.title}</span>
        <span className="poster-meta">
          {p.type === 'tv' ? 'Series' : 'Movie'}
          {p.year ? `, ${p.year}` : ''}
        </span>
      </Link>
      <button
        className={`poster-save ${saved ? 'is-saved' : ''}`}
        onClick={() => toggleList(toEntry(p))}
        aria-pressed={saved}
        aria-label={saved ? `Remove ${p.title} from My list` : `Add ${p.title} to My list`}
      >
        {saved ? '✓' : '+'}
      </button>
    </div>
  )
}
