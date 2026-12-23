import { Link } from 'react-router-dom'
import { img } from '../api/tmdb'
import { keyOf, removeFromHistory, useLibrary, type Progress } from '../lib/library'
import { resumeLabel, watchPath } from '../lib/resume'
import { Row } from './Row'

function ContinueCard({ p, seen }: { p: Progress; seen: number }) {
  const pct = p.type === 'tv' && p.total ? Math.min(100, Math.round((seen / p.total) * 100)) : 0
  return (
    <div className="resume">
      <Link to={watchPath(p)} className="resume-link">
        <div className="resume-art">
          <img src={img(p.backdrop ?? p.poster, p.backdrop ? 'w500' : 'w342')} alt="" loading="lazy" />
          {pct > 0 && (
            <span className="bar" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Watched">
              <span style={{ width: `${pct}%` }} />
            </span>
          )}
        </div>
        <span className="poster-title">{p.title}</span>
        <span className="poster-meta">{resumeLabel(p)}</span>
      </Link>
      <button className="resume-remove" onClick={() => removeFromHistory(keyOf(p))} aria-label={`Remove ${p.title} from Continue watching`}>
        ×
      </button>
    </div>
  )
}

export function ContinueRow() {
  const lib = useLibrary()
  const items = Object.values(lib.history).sort((a, b) => b.updatedAt - a.updatedAt)
  if (!items.length) return null
  return (
    <Row title="Continue watching">
      {items.map((p) => (
        <ContinueCard key={keyOf(p)} p={p} seen={lib.watched[keyOf(p)]?.length ?? 0} />
      ))}
    </Row>
  )
}
