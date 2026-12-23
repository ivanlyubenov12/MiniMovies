import { keyOf, mergeLibraries, type Library } from './library'

const entry = { type: 'movie' as const, id: 1, title: 'A', poster: '/a', backdrop: null }

describe('library', () => {
  it('keys movies and shows separately', () => {
    expect(keyOf({ type: 'movie', id: 1 })).not.toBe(keyOf({ type: 'tv', id: 1 }))
  })

  it('merges two libraries without losing anything', () => {
    const k = keyOf(entry)
    const a: Library = {
      history: { [k]: { ...entry, updatedAt: 10 } },
      list: { [k]: { ...entry, addedAt: 1 } },
      watched: { 'tv-2': ['1:1'] },
      updatedAt: 10,
    }
    const b: Library = {
      history: { [k]: { ...entry, season: 2, updatedAt: 20 } },
      list: {},
      watched: { 'tv-2': ['1:2'] },
      updatedAt: 20,
    }
    const m = mergeLibraries(a, b)
    expect(m.history[k].updatedAt).toBe(20)
    expect(Object.keys(m.list)).toEqual([k])
    expect(m.watched['tv-2'].sort()).toEqual(['1:1', '1:2'])
    expect(m.updatedAt).toBe(20)
  })
})
