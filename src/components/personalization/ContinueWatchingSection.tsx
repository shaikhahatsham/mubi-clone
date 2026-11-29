import { CheckCircle2, Play, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { usePersonalization } from '@/context/PersonalizationContext';
import type { Movie } from '@/types/movie';

interface ContinueWatchingSectionProps {
  onResumeMovie: (movie: Movie) => void;
}

function formatDuration(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function ContinueWatchingSection({ onResumeMovie }: ContinueWatchingSectionProps) {
  const { continueWatchingList, removeFromContinueWatching, markAsCompleted } =
    usePersonalization();

  if (continueWatchingList.length === 0) return null;

  return (
    <section
      aria-label="Continue watching"
      className="mx-auto max-w-7xl px-6 py-12 sm:px-10"
    >
      <div className="mb-8 flex items-end justify-between gap-4 border-b border-white/[0.07] pb-4">
        <div>
          <p className="text-[10px] font-medium uppercase tracking-[0.26em] text-cinema-gold">
            Resume Screening
          </p>
          <h2 className="mt-1 font-serif text-3xl font-normal text-cinema-ivory sm:text-4xl">
            Continue Watching
          </h2>
        </div>
        <span className="font-mono text-[11px] uppercase tracking-widest text-cinema-muted">
          {continueWatchingList.length} Active
        </span>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {continueWatchingList.slice(0, 4).map((entry) => (
          <article
            key={entry.movie.id}
            className="group relative overflow-hidden border border-white/[0.08] bg-cinema-charcoal transition hover:border-cinema-gold/40"
          >
            <div className="relative aspect-video w-full overflow-hidden bg-cinema-black">
              <img
                src={entry.movie.backdropUrl || entry.movie.posterUrl}
                alt={entry.movie.title}
                className="h-full w-full object-cover opacity-80 transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-cinema-black via-black/25 to-transparent" />

              <button
                type="button"
                onClick={() => removeFromContinueWatching(entry.movie.id)}
                aria-label={`Remove ${entry.movie.title} from Continue Watching`}
                className="absolute right-2.5 top-2.5 flex h-7 w-7 items-center justify-center border border-white/20 bg-black/75 text-cinema-ivory/80 transition hover:border-cinema-crimson hover:text-cinema-crimson"
              >
                <X className="h-3.5 w-3.5" />
              </button>

              <button
                type="button"
                onClick={() => onResumeMovie(entry.movie)}
                className="absolute inset-0 flex items-center justify-center"
                aria-label={`Resume ${entry.movie.title} at ${formatDuration(entry.currentTimeSeconds)}`}
              >
                <span className="flex h-11 w-11 items-center justify-center border border-white/35 bg-black/75 text-cinema-ivory backdrop-blur-sm transition group-hover:border-cinema-gold group-hover:bg-cinema-gold group-hover:text-cinema-black">
                  <Play className="h-4 w-4 fill-current pl-0.5" />
                </span>
              </button>

              <span className="absolute bottom-3 left-3 bg-black/80 px-2 py-0.5 font-mono text-[10px] text-cinema-gold">
                {formatDuration(entry.currentTimeSeconds)} / {formatDuration(entry.durationSeconds)} ·{' '}
                {entry.progressPercent}%
              </span>

              <div className="absolute inset-x-0 bottom-0 h-[2px] bg-white/15">
                <div
                  className="h-full bg-cinema-gold transition-all"
                  style={{ width: `${entry.progressPercent}%` }}
                />
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 p-4">
              <div className="min-w-0">
                <Link
                  to={`/movie/${entry.movie.id}`}
                  className="block truncate font-serif text-lg text-cinema-ivory transition hover:text-cinema-gold"
                >
                  {entry.movie.title}
                </Link>
                <p className="truncate text-[11px] uppercase tracking-wider text-cinema-muted">
                  {entry.movie.director} · {entry.movie.releaseYear}
                </p>
              </div>

              <button
                type="button"
                onClick={() => markAsCompleted(entry.movie)}
                title="Mark as completed"
                aria-label={`Mark ${entry.movie.title} as completed`}
                className="flex h-8 w-8 shrink-0 items-center justify-center border border-white/15 text-cinema-muted transition hover:border-cinema-gold hover:text-cinema-gold"
              >
                <CheckCircle2 className="h-4 w-4" />
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
