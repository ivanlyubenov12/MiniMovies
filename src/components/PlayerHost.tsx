import { useLayoutEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { embedUrl } from '../lib/player'
import { closePlayer, sessionPath, usePlayerSession } from '../lib/session'

/**
 * The one player iframe for the whole app. It is never unmounted or moved in the DOM
 * (either would reload the embed); only its CSS box changes. On the watch page it is
 * laid over that page's placeholder slot, everywhere else it is a floating mini player.
 */
export function PlayerHost() {
  const { session, slot } = usePlayerSession()
  const [rect, setRect] = useState<DOMRect | null>(null)

  useLayoutEffect(() => {
    if (!slot) return
    const update = () => setRect(slot.getBoundingClientRect())
    update()
    const ro = new ResizeObserver(update)
    ro.observe(slot)
    window.addEventListener('scroll', update, true)
    window.addEventListener('resize', update)
    return () => {
      ro.disconnect()
      window.removeEventListener('scroll', update, true)
      window.removeEventListener('resize', update)
    }
  }, [slot])

  if (!session) return null
  const full = Boolean(slot && rect)
  const src = embedUrl(
    session.type === 'movie'
      ? { type: 'movie', id: session.id }
      : { type: 'tv', id: session.id, season: session.season, episode: session.episode },
  )

  return (
    <div
      className={`player-host ${full ? 'is-full' : 'is-mini'}`}
      style={full && rect ? { top: rect.top, left: rect.left, width: rect.width, height: rect.height } : undefined}
    >
      <iframe
        className="player-frame"
        title={`Playing ${session.title}`}
        allowFullScreen
        // Don't tell the embed which site it's on. If a title won't load, this is the first thing to relax ('strict-origin').
        referrerPolicy="no-referrer"
        src={src}
      />
      {!full && (
        <div className="mini-bar">
          <span className="mini-title">
            {session.title}
            {session.type === 'tv' ? `, S${session.season} E${session.episode}` : ''}
          </span>
          <Link to={sessionPath(session)} className="mini-btn" aria-label="Expand player" title="Expand">
            ⤢
          </Link>
          <button className="mini-btn" onClick={closePlayer} aria-label="Close player" title="Close">
            ×
          </button>
        </div>
      )}
    </div>
  )
}
