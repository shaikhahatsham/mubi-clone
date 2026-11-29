import { Bookmark, Compass, Home, Menu, Search, SlidersHorizontal, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { BrandLogo } from '@/components/ui/BrandLogo';
import { usePersonalization } from '@/context/PersonalizationContext';
import { useWatchlist } from '@/context/WatchlistContext';
import { MOOD_PROFILES } from '@/utils/moods';

interface NavbarProps {
  onOpenSearch: () => void;
}

export function Navbar({ onOpenSearch }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { watchlistIds } = useWatchlist();
  const { activeMood, openOnboarding } = usePersonalization();
  const location = useLocation();

  const moodColor = MOOD_PROFILES[activeMood].accentColor;

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `inline-flex items-center gap-2 text-xs font-medium uppercase tracking-editorial transition ${
      isActive ? 'text-cinema-gold' : 'text-cinema-ivory/80 hover:text-cinema-ivory'
    }`;

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-all duration-300 ${
        scrolled
          ? 'border-b border-white/10 bg-cinema-black/90 backdrop-blur-lg'
          : 'bg-gradient-to-b from-cinema-black/90 via-cinema-black/55 to-transparent'
      }`}
    >
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6 sm:px-10">
        <Link to="/" aria-label="MUBI Home">
          <BrandLogo />
        </Link>

        {/* Desktop navigation */}
        <nav aria-label="Primary" className="hidden items-center gap-8 md:flex">
          <NavLink to="/" end className={navLinkClass}>
            <Home className="h-3.5 w-3.5" />
            Home
          </NavLink>
          <NavLink to="/discover" className={navLinkClass}>
            <Compass className="h-3.5 w-3.5" />
            Discover
          </NavLink>
          <NavLink to="/watchlist" className={navLinkClass}>
            <Bookmark className="h-3.5 w-3.5" />
            Watchlist
            {watchlistIds.length > 0 && (
              <span className="rounded-full bg-cinema-gold/20 px-2 py-0.5 font-mono text-[10px] text-cinema-gold">
                {watchlistIds.length}
              </span>
            )}
          </NavLink>
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={openOnboarding}
            aria-label="Edit taste and preferences"
            className="hidden items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-medium uppercase tracking-widest text-cinema-ivory transition hover:border-cinema-gold/60 hover:bg-white/10 sm:inline-flex"
          >
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: moodColor }}
              aria-hidden="true"
            />
            <SlidersHorizontal className="h-3.5 w-3.5 text-cinema-gold" />
            <span className="hidden lg:inline">Preferences</span>
          </button>

          <button
            type="button"
            onClick={onOpenSearch}
            className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-medium uppercase tracking-widest text-cinema-ivory transition hover:border-cinema-gold/60 hover:bg-white/10"
          >
            <Search className="h-3.5 w-3.5 text-cinema-gold" />
            <span className="hidden sm:inline">Search</span>
            <kbd className="hidden rounded border border-white/15 px-1.5 py-0.5 font-mono text-[10px] text-cinema-muted lg:inline">
              /
            </kbd>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/5 text-cinema-ivory md:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <div className="border-t border-white/10 bg-cinema-charcoal/98 px-6 py-6 backdrop-blur-xl md:hidden">
          <nav aria-label="Mobile" className="flex flex-col space-y-4">
            <NavLink to="/" end className={navLinkClass}>
              <Home className="h-4 w-4" />
              Home
            </NavLink>
            <NavLink to="/discover" className={navLinkClass}>
              <Compass className="h-4 w-4" />
              Discover
            </NavLink>
            <NavLink to="/watchlist" className={navLinkClass}>
              <Bookmark className="h-4 w-4" />
              Watchlist
              {watchlistIds.length > 0 && (
                <span className="rounded-full bg-cinema-gold/20 px-2 py-0.5 font-mono text-[10px] text-cinema-gold">
                  {watchlistIds.length}
                </span>
              )}
            </NavLink>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                openOnboarding();
              }}
              className="inline-flex items-center gap-2 text-left text-xs font-medium uppercase tracking-editorial text-cinema-gold"
            >
              <SlidersHorizontal className="h-4 w-4" />
              Preferences ({activeMood})
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
