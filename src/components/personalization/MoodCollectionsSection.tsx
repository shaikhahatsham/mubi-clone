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
    <section className="mx-auto max-w-7xl px-6 py-12 sm:px-10">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-white/[0.07] pb-4">
        <div>
          <p className="text-[10px] font-medium uppercase tracking-[0.26em] text-cinema-gold">
            Mood Curation · {collections[0]?.mood}
          </p>
          <h2 className="mt-1 font-serif text-3xl font-normal text-cinema-ivory sm:text-4xl">
            {collections[0]?.mood} Programme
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
              className="group relative overflow-hidden border border-white/[0.08] bg-cinema-charcoal transition-colors duration-500 hover:border-cinema-gold/40"
            >
              {leadMovie && (
                <div className="absolute inset-0">
                  <img
                    src={leadMovie.backdropUrl}
                    alt={`${collection.title} backdrop`}
                    className="h-full w-full object-cover opacity-25 transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-cinema-black via-cinema-black/90 to-cinema-black/55" />
                </div>
              )}

              <div className="relative z-10 flex flex-col justify-between gap-6 p-7">
                <div className="space-y-1.5">
                  <span className="text-[10px] font-medium uppercase tracking-[0.24em] text-cinema-gold">
                    {collection.subtitle}
                  </span>
                  <h3 className="font-serif text-2xl font-normal text-cinema-ivory sm:text-3xl">
                    {collection.title}
                  </h3>
                  <p className="max-w-lg text-xs leading-relaxed text-cinema-muted">
                    {collection.description}
                  </p>
                </div>

                {posterPreview.length > 0 && (
                  <div className="grid grid-cols-3 gap-3.5">
                    {posterPreview.map((movie) => (
                      <div
                        key={movie.id}
                        className="group/poster relative overflow-hidden border border-white/10 bg-cinema-surface"
                      >
                        <Link to={`/movie/${movie.id}`} className="block aspect-[2/3]">
                          <img
                            src={movie.posterUrl}
                            alt={movie.title}
                            loading="lazy"
                            className="h-full w-full object-cover transition-transform duration-500 group-hover/poster:scale-[1.04]"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-transparent" />
                          <div className="absolute inset-x-2.5 bottom-2.5">
                            <p className="truncate font-serif text-sm text-cinema-ivory">
                              {movie.title}
                            </p>
                            <p className="font-mono text-[10px] text-cinema-muted">
                              {movie.releaseYear}
                            </p>
                          </div>
                        </Link>
                        <button
                          type="button"
                          onClick={() => onPlayTrailer(movie)}
                          aria-label={`Play ${movie.title}`}
                          className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center bg-black/80 text-cinema-ivory opacity-0 transition hover:bg-cinema-gold hover:text-cinema-black group-hover/poster:opacity-100"
                        >
                          <Play className="h-3 w-3 fill-current" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {leadMovie && (
                  <div className="flex items-center justify-between border-t border-white/[0.07] pt-3.5 text-xs">
                    <span className="text-cinema-muted">
                      Lead Selection: <span className="text-cinema-ivory">{leadMovie.title}</span>
                    </span>
                    <Link
                      to={`/movie/${leadMovie.id}`}
                      className="inline-flex items-center gap-1 text-[10px] font-medium uppercase tracking-[0.2em] text-cinema-gold hover:underline"
                    >
                      View Film
                      <ArrowUpRight className="h-3 w-3" />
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
