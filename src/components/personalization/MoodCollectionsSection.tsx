import { ArrowUpRight, Play } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { Movie } from '@/types/movie';
import type { MoodCollection } from '@/types/personalization';

interface MoodCollectionsSectionProps {
  collections: MoodCollection[];
  onPlayTrailer: (movie: Movie) => void;
}

export function MoodCollectionsSection({
  collections,
  onPlayTrailer,
}: MoodCollectionsSectionProps) {
  if (collections.length === 0) return null;

  return (
    <section className="mx-auto max-w-7xl px-6 py-10 sm:px-10">
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4 border-b border-white/10 pb-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-editorial text-cinema-gold">
            Mood-Matched Visual Curations · {collections[0]?.mood}
          </p>
          <h2 className="mt-1 font-serif text-3xl font-semibold text-cinema-ivory sm:text-4xl">
            Curated For Your {collections[0]?.mood} Mood
          </h2>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {collections.map((collection) => {
          const leadMovie = collection.movies[0];
          const posterPreview = collection.movies.slice(0, 3);

          return (
            <div
              key={collection.id}
              className="group relative overflow-hidden rounded-2xl border border-white/10 bg-cinema-charcoal transition-all duration-500 hover:border-cinema-gold/45 hover:shadow-glow"
            >
              {/* Actual movie backdrop thumbnail */}
              {leadMovie && (
                <div className="absolute inset-0">
                  <img
                    src={leadMovie.backdropUrl}
                    alt={`${collection.title} backdrop`}
                    className="h-full w-full object-cover opacity-35 transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-cinema-black via-cinema-black/85 to-cinema-black/45" />
                </div>
              )}

              <div className="relative z-10 flex flex-col justify-between gap-6 p-6 sm:p-7">
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1.5">
                    <span
                      className="text-[10px] font-semibold uppercase tracking-editorial"
                      style={{ color: collection.accentColor }}
                    >
                      {collection.subtitle}
                    </span>
                    <h3 className="font-serif text-2xl font-semibold text-cinema-ivory sm:text-3xl">
                      {collection.title}
                    </h3>
                    <p className="max-w-lg text-xs leading-relaxed text-cinema-muted sm:text-sm">
                      {collection.description}
                    </p>
                  </div>
                </div>

                {/* Actual movie poster collage strip */}
                {posterPreview.length > 0 && (
                  <div className="grid grid-cols-3 gap-3">
                    {posterPreview.map((movie) => (
                      <div
                        key={movie.id}
                        className="group/poster relative overflow-hidden rounded-lg border border-white/15 bg-cinema-surface"
                      >
                        <Link to={`/movie/${movie.id}`} className="block aspect-[2/3]">
                          <img
                            src={movie.posterUrl}
                            alt={movie.title}
                            loading="lazy"
                            className="h-full w-full object-cover transition-transform duration-500 group-hover/poster:scale-105"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-transparent" />
                          <div className="absolute inset-x-2 bottom-2">
                            <p className="truncate font-serif text-xs font-semibold text-cinema-ivory sm:text-sm">
                              {movie.title}
                            </p>
                            <p className="font-mono text-[10px] text-cinema-muted">
                              {movie.releaseYear} · {movie.rating.toFixed(1)}
                            </p>
                          </div>
                        </Link>
                        <button
                          type="button"
                          onClick={() => onPlayTrailer(movie)}
                          aria-label={`Play ${movie.title}`}
                          className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-black/75 text-cinema-ivory opacity-0 backdrop-blur-sm transition hover:bg-cinema-gold hover:text-cinema-black group-hover/poster:opacity-100"
                        >
                          <Play className="h-3 w-3 fill-current" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {leadMovie && (
                  <div className="flex items-center justify-between border-t border-white/10 pt-3">
                    <span className="text-xs text-cinema-muted">
                      Featuring <strong className="text-cinema-ivory">{leadMovie.title}</strong>
                    </span>
                    <Link
                      to={`/movie/${leadMovie.id}`}
                      className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-widest text-cinema-gold hover:underline"
                    >
                      Open Lead Film
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
