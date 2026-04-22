import { Toaster as SonnerToaster } from "sonner"
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import PageNotFound from './lib/PageNotFound';
import { PlayerProvider } from '@/lib/PlayerContext';
import AppLayout from '@/components/layout/AppLayout';
import Home from '@/pages/Home';
import SearchPage from '@/pages/SearchPage';
import Library from '@/pages/Library';
import PlaylistDetail from '@/pages/PlaylistDetail';

function App() {
  return (
    <Router>
      <PlayerProvider>
        <Routes>
          <Route element={<AppLayout />}>
            <Route path="/" element={<Home />} />
            <Route path="/search" element={<SearchPage />} />
            <Route path="/library" element={<Library />} />
            <Route path="/playlist/:id" element={<PlaylistDetail />} />
          </Route>
          <Route path="*" element={<PageNotFound />} />
        </Routes>
      </PlayerProvider>
      <SonnerToaster position="bottom-left" theme="dark" />
    </Router>
  )
}

export default App