import { Link } from 'react-router-dom'
import { img } from '../api/tmdb'

interface Props {
  backdrop: string | null
  title: string
  meta: string
  overview?: string
  playTo: string
  playLabel: string
  infoTo: string
}

export function Hero(p: Props) {
  return (
    <section className="hero" aria-label="Featured">
      {p.backdrop && <img className="hero-art" src={img(p.backdrop, 'w1280')} alt="" />}
      <div className="hero-copy">
        <h1>{p.title}</h1>
        <p className="hero-meta">{p.meta}</p>
        {p.overview && <p className="hero-overview">{p.overview}</p>}
        <div className="actions">
          <Link to={p.playTo} className="btn btn-primary">
            {p.playLabel}
          </Link>
          <Link to={p.infoTo} className="btn">
            More info
          </Link>
        </div>
      </div>
    </section>
  )
}
