import { embedUrl } from './player'

describe('embedUrl', () => {
  it('builds movie and tv urls', () => {
    expect(embedUrl({ type: 'movie', id: 7 })).toBe('https://vidsrc.me/embed/movie/7')
    expect(embedUrl({ type: 'tv', id: 7, season: 2, episode: 3 })).toBe('https://vidsrc.me/embed/tv/7/2/3')
  })
})
