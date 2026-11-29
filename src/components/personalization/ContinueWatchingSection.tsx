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
      className="mx-auto max-w-7xl px-6 py-10 sm:px-10"
    >
      <div className="mb-7 flex items-end justify-between gap-4 border-b border-white/10 pb-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-editorial text-cinema-gold">
            Pick Up Where You Left Off
          </p>
          <h2 className="mt-1 font-serif text-3xl font-semibold text-cinema-ivory sm:text-4xl">
            Continue Watching
          </h2>
        </div>
        <span className="font-mono text-xs text-cinema-muted">
          {continueWatchingList.length} in progress
        </span>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {continueWatchingList.slice(0, 4).map((entry) => (
          <article
            key={entry.movie.id}
            className="group relative overflow-hidden rounded-xl border border-white/10 bg-cinema-surface transition hover:border-cinema-gold/50"
          >
            <div className="relative aspect-video w-full overflow-hidden bg-cinema-black">
              <img
                src={entry.movie.backdropUrl || entry.movie.posterUrl}
                alt={entry.movie.title}
                className="h-full w-full object-cover opacity-85 transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-cinema-black via-black/30 to-transparent" />

              <button
                type="button"
                onClick={() => removeFromContinueWatching(entry.movie.id)}
                aria-label={`Remove ${entry.movie.title} from Continue Watching`}
                className="absolute right-2.5 top-2.5 flex h-7 w-7 items-center justify-center rounded-full border border-white/20 bg-black/70 text-cinema-ivory/80 backdrop-blur-sm transition hover:border-cinema-crimson hover:text-cinema-crimson"
              >
                <X className="h-3.5 w-3.5" />
              </button>

              <button
                type="button"
                onClick={() => onResumeMovie(entry.movie)}
                className="absolute inset-0 flex items-center justify-center"
                aria-label={`Resume ${entry.movie.title} at ${formatDuration(entry.currentTimeSeconds)}`}
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-full border border-white/30 bg-black/70 text-cinema-ivory backdrop-blur-md transition group-hover:scale-110 group-hover:border-cinema-gold group-hover:bg-cinema-gold group-hover:text-cinema-black">
                  <Play className="h-5 w-5 fill-current pl-0.5" />
                </span>
              </button>

              <span className="absolute bottom-3 left-3 rounded-full bg-black/75 px-2.5 py-0.5 font-mono text-[10px] text-cinema-gold backdrop-blur-sm">
                {formatDuration(entry.currentTimeSeconds)} / {formatDuration(entry.durationSeconds)} ·{' '}
                {entry.progressPercent}%
              </span>

              {/* Progress bar */}
              <div className="absolute inset-x-0 bottom-0 h-1 bg-white/20">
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
                  className="block truncate font-serif text-lg font-semibold text-cinema-ivory transition hover:text-cinema-gold"
                >
                  {entry.movie.title}
                </Link>
                <p className="truncate text-xs text-cinema-muted">
                  {entry.movie.director} · {entry.movie.releaseYear}
                </p>
              </div>

              <button
                type="button"
                onClick={() => markAsCompleted(entry.movie)}
                title="Mark as completed"
                aria-label={`Mark ${entry.movie.title} as completed`}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/15 text-cinema-muted transition hover:border-emerald-400 hover:text-emerald-300"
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
