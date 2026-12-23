import { useRef, type ReactNode } from 'react'

export function Row({ title, children }: { title: string; children: ReactNode }) {
  const track = useRef<HTMLDivElement>(null)
  const scroll = (dir: 1 | -1) =>
    track.current?.scrollBy({ left: dir * track.current.clientWidth * 0.85, behavior: 'smooth' })
  return (
    <section className="row" aria-label={title}>
      <div className="row-head">
        <h2>{title}</h2>
        <div className="row-arrows">
          <button onClick={() => scroll(-1)} aria-label={`Scroll ${title} left`}>
            ‹
          </button>
          <button onClick={() => scroll(1)} aria-label={`Scroll ${title} right`}>
            ›
          </button>
        </div>
      </div>
      <div className="row-viewport">
        <div className="row-track" ref={track}>
          {children}
        </div>
      </div>
    </section>
  )
}

export function RowSkeleton({ title }: { title: string }) {
  return (
    <Row title={title}>
      {Array.from({ length: 8 }, (_, i) => (
        <div key={i} className="poster poster-skeleton" aria-hidden />
      ))}
    </Row>
  )
}
