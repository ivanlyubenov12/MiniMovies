import { Link } from 'react-router-dom'
import { Poster } from '../components/Poster'
import { keyOf, useLibrary } from '../lib/library'

export function MyList() {
  const lib = useLibrary()
  const items = Object.values(lib.list).sort((a, b) => b.addedAt - a.addedAt)
  return (
    <div className="page">
      <h1 className="page-title">My list</h1>
      {items.length === 0 ? (
        <p className="notice">
          Your list is empty. Press + on any poster to save it here, or <Link to="/movies">browse movies</Link>.
        </p>
      ) : (
        <div className="grid">
          {items.map((t) => (
            <Poster key={keyOf(t)} {...t} />
          ))}
        </div>
      )}
    </div>
  )
}
