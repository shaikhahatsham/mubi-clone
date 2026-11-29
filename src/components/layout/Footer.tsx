import { Link } from 'react-router-dom';
import { BrandLogo } from '@/components/ui/BrandLogo';

export function Footer() {
  return (
    <footer className="mt-20 border-t border-white/10 bg-cinema-charcoal/60">
      <div className="mx-auto grid max-w-7xl gap-10 px-6 py-14 sm:grid-cols-2 sm:px-10 lg:grid-cols-4">
        <div className="space-y-4 lg:col-span-2">
          <BrandLogo />
          <p className="max-w-md text-sm leading-relaxed text-cinema-muted">
            A curated cinema discovery platform built for attentive viewers. Explore festival laureates,
            modern world cinema, and hand-picked retrospectives.
          </p>
        </div>

        <div className="space-y-3">
          <h3 className="text-[11px] font-semibold uppercase tracking-editorial text-cinema-ivory">
            Navigate
          </h3>
          <ul className="space-y-2 text-sm text-cinema-muted">
            <li>
              <Link to="/" className="transition hover:text-cinema-gold">
                Home Showcase
              </Link>
            </li>
            <li>
              <Link to="/discover" className="transition hover:text-cinema-gold">
                Discover Catalogue
              </Link>
            </li>
            <li>
              <Link to="/people" className="transition hover:text-cinema-gold">
                Actors &amp; Directors
              </Link>
            </li>
            <li>
              <Link to="/watchlist" className="transition hover:text-cinema-gold">
                My Watchlist
              </Link>
            </li>
          </ul>
        </div>

        <div className="space-y-3">
          <h3 className="text-[11px] font-semibold uppercase tracking-editorial text-cinema-ivory">
            Curated Genres
          </h3>
          <ul className="space-y-2 text-sm text-cinema-muted">
            <li>
              <Link to="/discover?genre=Arthouse" className="transition hover:text-cinema-gold">
                Arthouse Cinema
              </Link>
            </li>
            <li>
              <Link to="/discover?genre=Sci-Fi" className="transition hover:text-cinema-gold">
                Speculative &amp; Sci-Fi
              </Link>
            </li>
            <li>
              <Link to="/discover?genre=Thriller" className="transition hover:text-cinema-gold">
                Modern Thrillers
              </Link>
            </li>
            <li>
              <Link to="/discover?genre=Romance" className="transition hover:text-cinema-gold">
                Poetic Romance
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/5 px-6 py-5 text-center text-xs text-cinema-muted sm:px-10">
        <span>MUBI — Movie Discovery Platform · Built with React, TypeScript &amp; Tailwind CSS</span>
      </div>
    </footer>
  );
}
