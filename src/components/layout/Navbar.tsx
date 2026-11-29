import { Bookmark, Menu, Search, SlidersHorizontal, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { BrandLogo } from '@/components/ui/BrandLogo';
import { usePersonalization } from '@/context/PersonalizationContext';
import { useWatchlist } from '@/context/WatchlistContext';

interface NavbarProps {
  onOpenSearch: () => void;
}

export function Navbar({ onOpenSearch }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { watchlistIds } = useWatchlist();
  const { activeMood, openOnboarding } = usePersonalization();
  const location = useLocation();

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `relative py-1 text-[11px] font-medium uppercase tracking-[0.22em] transition ${
      isActive
        ? 'text-cinema-ivory after:absolute after:inset-x-0 after:-bottom-1 after:h-px after:bg-cinema-gold'
        : 'text-cinema-muted hover:text-cinema-ivory'
    }`;

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-all duration-500 ${
        scrolled
          ? 'border-b border-white/[0.07] bg-cinema-black/92 backdrop-blur-xl'
          : 'bg-gradient-to-b from-cinema-black/90 via-cinema-black/45 to-transparent'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6 sm:px-10">
        <Link to="/" aria-label="MUBI Home">
          <BrandLogo />
        </Link>

        {/* Desktop navigation */}
        <nav aria-label="Primary" className="hidden items-center gap-9 md:flex">
          <NavLink to="/" end className={navLinkClass}>
            Home
          </NavLink>
          <NavLink to="/discover" className={navLinkClass}>
            Discover
          </NavLink>
          <NavLink to="/people" className={navLinkClass}>
            People
          </NavLink>
          <NavLink to="/watchlist" className={navLinkClass}>
            <span className="inline-flex items-center gap-1.5">
              Watchlist
              {watchlistIds.length > 0 && (
                <span className="font-mono text-[10px] text-cinema-gold">
                  ({watchlistIds.length})
                </span>
              )}
            </span>
          </NavLink>
        </nav>

        {/* Minimal utility actions */}
        <div className="flex items-center gap-5">
          <button
            type="button"
            onClick={openOnboarding}
            aria-label="Edit taste and preferences"
            className="hidden items-center gap-2 text-[11px] font-medium uppercase tracking-[0.2em] text-cinema-muted transition hover:text-cinema-ivory sm:inline-flex"
          >
            <SlidersHorizontal className="h-3.5 w-3.5 text-cinema-gold" />
            <span className="hidden lg:inline">Taste</span>
          </button>

          <button
            type="button"
            onClick={onOpenSearch}
            aria-label="Open search"
            className="inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.2em] text-cinema-muted transition hover:text-cinema-ivory"
          >
            <Search className="h-3.5 w-3.5 text-cinema-ivory/80" />
            <span className="hidden sm:inline">Search</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="flex h-9 w-9 items-center justify-center text-cinema-ivory md:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="border-t border-white/10 bg-cinema-black/98 px-6 py-6 backdrop-blur-xl md:hidden">
          <nav aria-label="Mobile" className="flex flex-col space-y-5">
            <NavLink to="/" end className={navLinkClass}>
              Home
            </NavLink>
            <NavLink to="/discover" className={navLinkClass}>
              Discover
            </NavLink>
            <NavLink to="/people" className={navLinkClass}>
              People
            </NavLink>
            <NavLink to="/watchlist" className={navLinkClass}>
              <span className="inline-flex items-center gap-2">
                <Bookmark className="h-3.5 w-3.5" />
                Watchlist ({watchlistIds.length})
              </span>
            </NavLink>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                openOnboarding();
              }}
              className="inline-flex items-center gap-2 text-left text-[11px] font-medium uppercase tracking-[0.2em] text-cinema-gold"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              Taste Profile · {activeMood}
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
