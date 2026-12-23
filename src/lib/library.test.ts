import { keyOf } from './library'

describe('library', () => {
  it('keys movies and shows separately', () => {
    expect(keyOf({ type: 'movie', id: 1 })).not.toBe(keyOf({ type: 'tv', id: 1 }))
  })
})
