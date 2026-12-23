import type { Progress } from './library'

export const watchPath = (p: Progress) =>
  p.type === 'tv' ? `/watch/tv/${p.id}?s=${p.season ?? 1}&e=${p.episode ?? 1}` : `/watch/movie/${p.id}`

export const resumeLabel = (p: Progress) => (p.type === 'tv' ? `Season ${p.season}, episode ${p.episode}` : 'Movie')
