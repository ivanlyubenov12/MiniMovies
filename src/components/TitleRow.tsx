import { useQuery } from '@tanstack/react-query'
import type { Page } from '../api/tmdb'
import { Poster } from './Poster'
import { Row, RowSkeleton } from './Row'

export function TitleRow({ title, queryKey, fn }: { title: string; queryKey: unknown[]; fn: () => Promise<Page> }) {
  const { data, error } = useQuery({ queryKey, queryFn: fn })
  if (error) return null
  if (!data) return <RowSkeleton title={title} />
  return (
    <Row title={title}>
      {data.items.map((t) => (
        <Poster key={`${t.type}-${t.id}`} {...t} />
      ))}
    </Row>
  )
}
