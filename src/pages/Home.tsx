import { useQuery } from '@tanstack/react-query'
import { discover, shelf, trending } from '../api/tmdb'
import { ContinueRow } from '../components/ContinueRow'
import { Hero } from '../components/Hero'
import { Poster } from '../components/Poster'
import { Row } from '../components/Row'
import { TitleRow } from '../components/TitleRow'
import { keyOf, useLibrary } from '../lib/library'
import { resumeLabel, watchPath } from '../lib/resume'

export function Home() {
  const lib = useLibrary()
  const { data } = useQuery({ queryKey: ['trending'], queryFn: trending })
  const last = Object.values(lib.history).sort((a, b) => b.updatedAt - a.updatedAt)[0]
  const feature = data?.items.find((t) => t.backdrop)
  const saved = Object.values(lib.list).sort((a, b) => b.addedAt - a.addedAt)

  return (
    <>
      {last ? (
        <Hero
          backdrop={last.backdrop}
          title={last.title}
          meta={resumeLabel(last)}
          playTo={watchPath(last)}
          playLabel={last.type === 'tv' ? `Resume S${last.season} E${last.episode}` : 'Resume'}
          infoTo={`/title/${last.type}/${last.id}`}
        />
      ) : feature ? (
        <Hero
          backdrop={feature.backdrop}
          title={feature.title}
          meta={`${feature.type === 'tv' ? 'Series' : 'Movie'}, ${feature.year}`}
          overview={feature.overview}
          playTo={feature.type === 'tv' ? `/watch/tv/${feature.id}?s=1&e=1` : `/watch/movie/${feature.id}`}
          playLabel="Play"
          infoTo={`/title/${feature.type}/${feature.id}`}
        />
      ) : (
        <div className="hero hero-empty" />
      )}
      <div className="shelves">
        <ContinueRow />
        {saved.length > 0 && (
          <Row title="My list">
            {saved.map((t) => (
              <Poster key={keyOf(t)} {...t} />
            ))}
          </Row>
        )}
        <TitleRow title="Trending this week" queryKey={['trending']} fn={trending} />
        <TitleRow title="Popular movies" queryKey={['shelf', 'movie', 'popular']} fn={() => shelf('movie', 'popular')} />
        <TitleRow title="Popular series" queryKey={['shelf', 'tv', 'popular']} fn={() => shelf('tv', 'popular')} />
        <TitleRow title="Top rated movies" queryKey={['shelf', 'movie', 'top_rated']} fn={() => shelf('movie', 'top_rated')} />
        <TitleRow title="Top rated series" queryKey={['shelf', 'tv', 'top_rated']} fn={() => shelf('tv', 'top_rated')} />
        <TitleRow title="Animation" queryKey={['discover', 'movie', 16]} fn={() => discover('movie', 1, 16)} />
      </div>
    </>
  )
}
