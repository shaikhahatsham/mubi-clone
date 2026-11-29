import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Layout } from '@/components/layout/Layout';
import { PersonalizationProvider } from '@/context/PersonalizationContext';
import { WatchlistProvider } from '@/context/WatchlistContext';
import { DiscoverPage } from '@/pages/DiscoverPage';
import { HomePage } from '@/pages/HomePage';
import { MovieDetailPage } from '@/pages/MovieDetailPage';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { PeoplePage } from '@/pages/PeoplePage';
import { PersonDetailPage } from '@/pages/PersonDetailPage';
import { WatchlistPage } from '@/pages/WatchlistPage';

export function App() {
  return (
    <PersonalizationProvider>
      <WatchlistProvider>
        <BrowserRouter>
          <Layout>
            {({ openTrailer }) => (
              <Routes>
                <Route path="/" element={<HomePage onPlayTrailer={openTrailer} />} />
                <Route path="/discover" element={<DiscoverPage onPlayTrailer={openTrailer} />} />
                <Route path="/people" element={<PeoplePage />} />
                <Route
                  path="/person/:id"
                  element={<PersonDetailPage onPlayTrailer={openTrailer} />}
                />
                <Route path="/watchlist" element={<WatchlistPage onPlayTrailer={openTrailer} />} />
                <Route path="/movie/:id" element={<MovieDetailPage onPlayTrailer={openTrailer} />} />
                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            )}
          </Layout>
        </BrowserRouter>
      </WatchlistProvider>
    </PersonalizationProvider>
  );
}

export default App;
