import { dedupe, pickTrailer, toTitle } from './tmdb'

describe('tmdb helpers', () => {
  it('drops results without a poster or a known media type', () => {
    expect(toTitle({ id: 1, title: 'A', poster_path: null }, 'movie')).toBeNull()
    expect(toTitle({ id: 2, name: 'P', poster_path: '/p.jpg', media_type: 'person' })).toBeNull()
    expect(toTitle({ id: 3, title: 'C', poster_path: '/c.jpg', release_date: '2020-05-01' }, 'movie')?.year).toBe('2020')
  })

  it('keeps a movie and a show that share an id', () => {
    const a = toTitle({ id: 5, title: 'm', poster_path: '/x' }, 'movie')!
    const b = toTitle({ id: 5, name: 't', poster_path: '/x' }, 'tv')!
    expect(dedupe([a, b, a])).toHaveLength(2)
  })

  it('prefers an official YouTube trailer over teasers and other sites', () => {
    const v = (key: string, site: string, type: string, official: boolean) => ({ key, site, type, official })
    expect(pickTrailer([v('a', 'YouTube', 'Teaser', true), v('b', 'YouTube', 'Trailer', false), v('c', 'YouTube', 'Trailer', true)])).toBe('c')
    expect(pickTrailer([v('a', 'Vimeo', 'Trailer', true)])).toBeNull()
  })
})
