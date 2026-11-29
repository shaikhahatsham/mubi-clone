import { ArrowRight, Film, Search, Star, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getAllMovies } from '@/services/movieService';
import type { Movie } from '@/types/movie';

interface SearchOverlayProps {
  isOpen: boolean;
  onClose: () => void;
}

export function SearchOverlay({ isOpen, onClose }: SearchOverlayProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!isOpen) return;

    const timer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 40);

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleEscape);

    return () => {
      window.clearTimeout(timer);
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleEscape);
    };
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen) return;

    let cancelled = false;
    setLoading(true);

    const debounce = window.setTimeout(async () => {
      try {
        const items = await getAllMovies({
          search: query,
          sortBy: 'rating',
        });
        if (!cancelled) {
          setResults(items.slice(0, 6));
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }, 120);

    return () => {
      cancelled = true;
      window.clearTimeout(debounce);
    };
  }, [query, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = query.trim();
    onClose();
    navigate(trimmed ? `/discover?q=${encodeURIComponent(trimmed)}` : '/discover');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/85 px-4 pt-16 backdrop-blur-md animate-fade-in sm:pt-24"
      role="dialog"
      aria-modal="true"
      aria-label="Search films"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl overflow-hidden rounded-2xl border border-white/15 bg-cinema-charcoal shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <form onSubmit={handleSubmit} className="flex items-center border-b border-white/10 px-5 py-4">
          <Search className="mr-3 h-5 w-5 shrink-0 text-cinema-gold" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by title, director, country, genre, or year..."
            className="w-full bg-transparent text-base text-cinema-ivory placeholder:text-cinema-muted focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="mr-2 rounded-full px-2 py-1 text-xs text-cinema-muted hover:text-cinema-ivory"
            >
              Clear
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 text-cinema-muted transition hover:border-white/35 hover:text-cinema-ivory"
          >
            <X className="h-4 w-4" />
          </button>
        </form>

        <div className="max-h-[60vh] overflow-y-auto p-3 sm:p-4">
          {loading ? (
            <div className="space-y-2 p-2">
              {Array.from({ length: 3 }).map((_, idx) => (
                <div key={idx} className="h-16 animate-pulse rounded-lg bg-white/5" />
              ))}
            </div>
          ) : results.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <Film className="mb-3 h-8 w-8 text-cinema-muted/70" />
              <p className="font-serif text-xl text-cinema-ivory">No matching films found</p>
              <p className="mt-1 text-xs text-cinema-muted">
                Try searching for a director like “Wong Kar-wai” or genre like “Sci-Fi”.
              </p>
            </div>
          ) : (
            <div className="space-y-1.5">
              <p className="px-2 pb-1 text-[10px] font-semibold uppercase tracking-editorial text-cinema-muted">
                {query.trim() ? 'Matching Films' : 'Recommended from the Archive'}
              </p>
              {results.map((movie) => (
                <Link
                  key={movie.id}
                  to={`/movie/${movie.id}`}
                  onClick={onClose}
                  className="group flex items-center gap-4 rounded-xl p-2.5 transition hover:bg-white/5"
                >
                  <img
                    src={movie.posterUrl}
                    alt={movie.title}
                    className="h-16 w-11 shrink-0 rounded object-cover border border-white/10"
                  />
                  <div className="min-w-0 flex-1">
                    <h4 className="truncate font-serif text-lg font-semibold text-cinema-ivory group-hover:text-cinema-gold">
                      {movie.title}
                    </h4>
                    <p className="truncate text-xs text-cinema-muted">
                      {movie.director} · {movie.releaseYear} · {movie.genres.slice(0, 2).join(', ')}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 font-mono text-xs text-cinema-ivory/80">
                    <Star className="h-3 w-3 fill-cinema-gold text-cinema-gold" />
                    {movie.rating.toFixed(1)}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-white/10 bg-cinema-black/60 px-5 py-3 text-xs text-cinema-muted">
          <span>Press Enter to view full catalogue results</span>
          <Link
            to={query.trim() ? `/discover?q=${encodeURIComponent(query.trim())}` : '/discover'}
            onClick={onClose}
            className="inline-flex items-center gap-1 font-medium text-cinema-gold hover:underline"
          >
            Open Catalogue
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
