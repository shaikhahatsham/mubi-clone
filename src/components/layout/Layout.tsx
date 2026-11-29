import { useEffect, useState, type ReactNode } from 'react';
import { Footer } from '@/components/layout/Footer';
import { Navbar } from '@/components/layout/Navbar';
import { TrailerModal } from '@/components/movie/TrailerModal';
import { PreferencesModal } from '@/components/personalization/PreferencesModal';
import { SearchOverlay } from '@/components/ui/SearchOverlay';
import { usePersonalization } from '@/context/PersonalizationContext';
import type { Movie } from '@/types/movie';

interface LayoutProps {
  children: (controls: { openTrailer: (movie: Movie) => void; openSearch: () => void }) => ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const [searchOpen, setSearchOpen] = useState(false);
  const [trailerMovie, setTrailerMovie] = useState<Movie | null>(null);
  const { onboardingOpen } = usePersonalization();

  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const isInput =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.isContentEditable;

      if (event.key === '/' && !isInput && !searchOpen && !trailerMovie && !onboardingOpen) {
        event.preventDefault();
        setSearchOpen(true);
      }
    };

    window.addEventListener('keydown', handleShortcut);
    return () => window.removeEventListener('keydown', handleShortcut);
  }, [searchOpen, trailerMovie, onboardingOpen]);

  return (
    <div className="flex min-h-screen flex-col bg-cinema-black text-cinema-ivory">
      <Navbar onOpenSearch={() => setSearchOpen(true)} />
      <main className="flex-1">
        {children({
          openTrailer: (movie) => setTrailerMovie(movie),
          openSearch: () => setSearchOpen(true),
        })}
      </main>
      <Footer />

      <SearchOverlay isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
      <TrailerModal movie={trailerMovie} onClose={() => setTrailerMovie(null)} />
      <PreferencesModal />
    </div>
  );
}
