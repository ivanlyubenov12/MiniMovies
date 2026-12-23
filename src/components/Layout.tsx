import { useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useDebounce } from '../hooks/useDebounce'
import { AccountButton } from './AccountButton'
import { PlayerHost } from './PlayerHost'

const links = [
  { to: '/', label: 'Home', end: true },
  { to: '/movies', label: 'Movies' },
  { to: '/series', label: 'Series' },
  { to: '/list', label: 'My list' },
]

export function Layout() {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [text, setText] = useState('')
  const q = useDebounce(text.trim())

  useEffect(() => {
    if (q) navigate(`/search?q=${encodeURIComponent(q)}`, { replace: pathname === '/search' })
    // only react to the debounced query
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q])

  return (
    <div className="shell">
      <nav className="rail" aria-label="Main">
        <NavLink to="/" className="wordmark">
          MiniMovies
        </NavLink>
        <ul>
          {links.map((l) => (
            <li key={l.to}>
              <NavLink to={l.to} end={l.end} className={({ isActive }) => `rail-link ${isActive ? 'is-active' : ''}`}>
                {l.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
      <div className="main">
        <header className="topbar">
          <input
            className="searchbox"
            type="search"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Search movies and series"
            aria-label="Search movies and series"
          />
          <AccountButton />
        </header>
        <Outlet />
      </div>
      <PlayerHost />
    </div>
  )
}
