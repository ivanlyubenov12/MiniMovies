import { useQuery } from '@tanstack/react-query'
import { useSearchParams } from 'react-router-dom'
import { search } from '../api/tmdb'
import { Poster } from '../components/Poster'

export function Search() {
  const [params] = useSearchParams()
  const q = params.get('q')?.trim() ?? ''
  const { data, error, isFetching } = useQuery({
    queryKey: ['search', q],
    queryFn: ({ signal }) => search(q, signal),
    enabled: q.length > 0,
  })

  return (
    <div className="page">
      <h1 className="page-title">{q ? `Results for “${q}”` : 'Search'}</h1>
      {!q && <p className="notice">Type a title in the search box to find movies and series.</p>}
      {error && <p className="notice">Search failed: {(error as Error).message}</p>}
      {q && data && data.length === 0 && !isFetching && <p className="notice">Nothing matches “{q}”. Check the spelling or try a shorter title.</p>}
      <div className="grid">
        {data?.map((t) => <Poster key={`${t.type}-${t.id}`} {...t} />)}
      </div>
    </div>
  )
}
