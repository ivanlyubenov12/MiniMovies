import { Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'
import { Browse } from './pages/Browse'
import { Detail } from './pages/Detail'
import { Home } from './pages/Home'
import { MyList } from './pages/MyList'
import { Search } from './pages/Search'
import { Watch } from './pages/Watch'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="movies" element={<Browse type="movie" />} />
        <Route path="series" element={<Browse type="tv" />} />
        <Route path="list" element={<MyList />} />
        <Route path="search" element={<Search />} />
        <Route path="title/:type/:id" element={<Detail />} />
        <Route path="watch/:type/:id" element={<Watch />} />
        <Route path="*" element={<p className="notice page">Page not found. Go back to Home.</p>} />
      </Route>
    </Routes>
  )
}
