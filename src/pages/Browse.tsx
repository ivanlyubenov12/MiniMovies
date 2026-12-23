import { useInfiniteQuery, useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { discover, genres, type MediaType } from '../api/tmdb'
import { Poster } from '../components/Poster'

export function Browse({ type }: { type: MediaType }) {
  const [genre, setGenre] = useState<number>()
  const genreList = useQuery({ queryKey: ['genres', type], queryFn: () => genres(type), staleTime: Infinity })
  const feed = useInfiniteQuery({
    queryKey: ['browse', type, genre],
    queryFn: ({ pageParam }) => discover(type, pageParam, genre),
    initialPageParam: 1,
    getNextPageParam: (last) => (last.page < Math.min(last.totalPages, 500) ? last.page + 1 : undefined),
  })
  const items = feed.data?.pages.flatMap((p) => p.items) ?? []

  return (
    <div className="page">
      <h1 className="page-title">{type === 'movie' ? 'Movies' : 'Series'}</h1>
      <div className="chips" role="group" aria-label="Genre">
        <button className={`chip ${genre === undefined ? 'is-active' : ''}`} onClick={() => setGenre(undefined)}>
          All
        </button>
        {genreList.data?.map((g) => (
          <button key={g.id} className={`chip ${genre === g.id ? 'is-active' : ''}`} onClick={() => setGenre(g.id)}>
            {g.name}
          </button>
        ))}
      </div>
      {feed.error && <p className="notice">Couldn't load titles: {(feed.error as Error).message}</p>}
      <div className="grid">
        {items.map((t) => (
          <Poster key={`${t.type}-${t.id}`} {...t} />
        ))}
        {feed.isPending && Array.from({ length: 18 }, (_, i) => <div key={i} className="poster poster-skeleton" aria-hidden />)}
      </div>
      {feed.hasNextPage && (
        <button className="btn load-more" onClick={() => feed.fetchNextPage()} disabled={feed.isFetchingNextPage}>
          {feed.isFetchingNextPage ? 'Loading…' : 'Show more'}
        </button>
      )}
    </div>
  )
}
