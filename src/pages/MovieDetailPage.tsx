import {
  ArrowLeft,
  Award,
  Bookmark,
  Calendar,
  Check,
  Clock,
  Globe,
  Play,
  Star,
  ThumbsDown,
  ThumbsUp,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { MovieCard } from '@/components/movie/MovieCard';
import { ErrorState } from '@/components/ui/ErrorState';
import { LoadingSkeleton } from '@/components/ui/LoadingSkeleton';
import { usePersonalization } from '@/context/PersonalizationContext';
import { useWatchlist } from '@/context/WatchlistContext';
import { getMovieBundleById } from '@/services/movieService';
import type { Movie } from '@/types/movie';

interface MovieDetailPageProps {
  onPlayTrailer: (movie: Movie) => void;
}

function formatTimestamp(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function MovieDetailPage({ onPlayTrailer }: MovieDetailPageProps) {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { isInWatchlist, toggleWatchlist } = useWatchlist();
  const { getFeedback, setFeedback, getPlaybackProgress } = usePersonalization();

  const [movie, setMovie] = useState<Movie | null>(null);
  const [related, setRelated] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadMovie = useCallback(async () => {
    const numericId = Number(id);
    if (!Number.isFinite(numericId)) {
      setError('Invalid film identifier.');
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const bundle = await getMovieBundleById(numericId);
      if (!bundle.movie) {
        setMovie(null);
        setError('This film could not be found in the current archive.');
      } else {
        setMovie(bundle.movie);
        setRelated(bundle.related);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load film details.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    void loadMovie();
  }, [loadMovie]);

  if (loading) {
    return <LoadingSkeleton variant="detail" />;
  }

  if (error || !movie) {
    return (
      <div className="px-6 pt-32 pb-20">
        <ErrorState
          title="Film Not Found"
          message={error ?? 'Requested film could not be located.'}
          onRetry={() => navigate('/discover')}
        />
      </div>
    );
  }

  const saved = isInWatchlist(movie.id);
  const feedback = getFeedback(movie.id);
  const progress = getPlaybackProgress(movie.id);

  return (
    <div className="pb-16">
      {/* Backdrop Hero */}
      <div className="relative isolate min-h-[56vh] w-full overflow-hidden border-b border-white/10 pt-24">
        <img
          src={movie.backdropUrl}
          alt={`${movie.title} backdrop`}
          className="absolute inset-0 -z-10 h-full w-full object-cover opacity-55"
        />
        <div className="cinema-vignette absolute inset-0 -z-10" />

        <div className="mx-auto max-w-7xl px-6 pb-12 sm:px-10">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="mb-8 inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/50 px-4 py-2 text-xs font-medium uppercase tracking-widest text-cinema-ivory/85 backdrop-blur-sm transition hover:border-cinema-gold/50 hover:text-cinema-ivory"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back
          </button>

          <div className="grid gap-10 lg:grid-cols-[300px_1fr] lg:items-end">
            {/* Poster */}
            <div className="relative mx-auto w-60 overflow-hidden rounded-xl border border-white/15 bg-cinema-surface shadow-poster sm:w-72 lg:mx-0 lg:w-full">
              <img
                src={movie.posterUrl}
                alt={`${movie.title} poster`}
                className="aspect-[2/3] w-full object-cover"
              />
              {progress && progress.progressPercent > 0 && (
                <div className="absolute inset-x-0 bottom-0 h-1.5 bg-black/60">
                  <div
                    className="h-full bg-cinema-gold"
                    style={{ width: `${progress.progressPercent}%` }}
                  />
                </div>
              )}
            </div>

            {/* Metadata */}
            <div className="space-y-5">
              <div className="flex flex-wrap items-center gap-3 text-xs">
                {movie.genres.map((genre) => (
                  <Link
                    key={genre}
                    to={`/discover?genre=${encodeURIComponent(genre)}`}
                    className="rounded-full border border-white/15 bg-black/50 px-3 py-1 uppercase tracking-wider text-cinema-ivory/90 transition hover:border-cinema-gold"
                  >
                    {genre}
                  </Link>
                ))}
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-widePlus text-cinema-gold">
                  Directed by{' '}
                  <Link
                    to={
                      movie.directorId
                        ? `/person/${movie.directorId}`
                        : `/people?q=${encodeURIComponent(movie.director)}`
                    }
                    className="underline decoration-cinema-gold/40 underline-offset-4 transition hover:text-cinema-ivory"
                  >
                    {movie.director}
                  </Link>
                </p>
                <h1 className="mt-2 font-serif text-4xl font-semibold leading-tight text-cinema-ivory sm:text-6xl">
                  {movie.title}
                </h1>
                {movie.originalTitle && (
                  <p className="mt-1 font-serif text-xl italic text-cinema-muted">
                    {movie.originalTitle}
                  </p>
                )}
              </div>

              <p className="font-serif text-lg italic text-cinema-ivory/85">
                “{movie.tagline}”
              </p>

              <div className="flex flex-wrap items-center gap-5 border-y border-white/10 py-3.5 text-xs text-cinema-ivory/85">
                <span className="inline-flex items-center gap-1.5 font-mono">
                  <Star className="h-4 w-4 fill-cinema-gold text-cinema-gold" />
                  <strong className="text-sm text-cinema-ivory">{movie.rating.toFixed(1)}</strong>
                  <span className="text-cinema-muted">({movie.voteCount.toLocaleString()})</span>
                </span>
                <span className="inline-flex items-center gap-1.5 font-mono">
                  <Calendar className="h-3.5 w-3.5 text-cinema-gold" />
                  {movie.releaseDate}
                </span>
                <span className="inline-flex items-center gap-1.5 font-mono">
                  <Clock className="h-3.5 w-3.5 text-cinema-gold" />
                  {movie.runtimeMinutes} min
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Globe className="h-3.5 w-3.5 text-cinema-gold" />
                  {movie.country} · {movie.language}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => onPlayTrailer(movie)}
                  className="inline-flex items-center gap-2.5 rounded-full bg-cinema-ivory px-6 py-3 text-xs font-semibold uppercase tracking-widest text-cinema-black transition hover:bg-cinema-gold"
                >
                  <Play className="h-4 w-4 fill-current" />
                  {progress
                    ? `Resume (${formatTimestamp(progress.currentTimeSeconds)})`
                    : 'Watch Trailer'}
                </button>

                <button
                  type="button"
                  onClick={() => toggleWatchlist(movie)}
                  className={`inline-flex items-center gap-2 rounded-full border px-6 py-3 text-xs font-semibold uppercase tracking-widest transition ${
                    saved
                      ? 'border-cinema-gold bg-cinema-gold/20 text-cinema-gold'
                      : 'border-white/20 bg-black/50 text-cinema-ivory hover:border-white/45 hover:bg-white/10'
                  }`}
                >
                  {saved ? <Check className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
                  {saved ? 'Saved in Watchlist' : 'Add to Watchlist'}
                </button>

                {/* Thumbs Up / Thumbs Down Feedback */}
                <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/45 p-1">
                  <button
                    type="button"
                    onClick={() => setFeedback(movie, 'up')}
                    aria-label="Thumbs up this film"
                    aria-pressed={feedback === 'up'}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-medium uppercase tracking-wider transition ${
                      feedback === 'up'
                        ? 'bg-emerald-500 text-cinema-black'
                        : 'text-cinema-ivory/80 hover:bg-white/10 hover:text-emerald-300'
                    }`}
                  >
                    <ThumbsUp className="h-3.5 w-3.5" />
                    Like
                  </button>
                  <button
                    type="button"
                    onClick={() => setFeedback(movie, 'down')}
                    aria-label="Thumbs down this film"
                    aria-pressed={feedback === 'down'}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-medium uppercase tracking-wider transition ${
                      feedback === 'down'
                        ? 'bg-cinema-crimson text-white'
                        : 'text-cinema-ivory/80 hover:bg-white/10 hover:text-cinema-crimson'
                    }`}
                  >
                    <ThumbsDown className="h-3.5 w-3.5" />
                    Dislike
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Synopsis, Editorial Note, Cast & Awards */}
      <div className="mx-auto mt-12 grid max-w-7xl gap-10 px-6 sm:px-10 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-8">
          <section className="space-y-3">
            <h2 className="text-[11px] font-semibold uppercase tracking-editorial text-cinema-gold">
              Synopsis
            </h2>
            <p className="text-base leading-relaxed text-cinema-ivory/90">{movie.overview}</p>
          </section>

          {movie.curatedNote && (
            <section className="rounded-2xl border border-white/10 bg-cinema-charcoal p-6">
              <h2 className="text-[11px] font-semibold uppercase tracking-editorial text-cinema-gold">
                Curator’s Note
              </h2>
              <p className="mt-3 font-serif text-xl italic leading-relaxed text-cinema-ivory">
                “{movie.curatedNote}”
              </p>
            </section>
          )}
        </div>

        <aside className="space-y-8">
          {movie.cast.length > 0 && (
            <section className="rounded-2xl border border-white/10 bg-cinema-surface/60 p-6">
              <h2 className="text-[11px] font-semibold uppercase tracking-editorial text-cinema-gold">
                Principal Cast
              </h2>
              <ul className="mt-4 divide-y divide-white/10">
                {movie.cast.map((person) => (
                  <li key={person.name} className="flex items-center justify-between gap-4 py-2.5 text-sm">
                    <Link
                      to={
                        person.id
                          ? `/person/${person.id}`
                          : `/people?q=${encodeURIComponent(person.name)}`
                      }
                      className="font-medium text-cinema-ivory transition hover:text-cinema-gold"
                    >
                      {person.name}
                    </Link>
                    <span className="truncate text-right text-xs text-cinema-muted">{person.role}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {movie.awards && movie.awards.length > 0 && (
            <section className="rounded-2xl border border-white/10 bg-cinema-surface/60 p-6">
              <h2 className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-editorial text-cinema-gold">
                <Award className="h-3.5 w-3.5" />
                Festival Recognition
              </h2>
              <ul className="mt-4 space-y-2 text-sm text-cinema-ivory/90">
                {movie.awards.map((award) => (
                  <li key={award} className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-cinema-gold" />
                    {award}
                  </li>
                ))}
              </ul>
            </section>
          )}
        </aside>
      </div>

      {/* Related Films */}
      {related.length > 0 && (
        <section className="mx-auto mt-16 max-w-7xl px-6 sm:px-10">
          <div className="mb-7 border-b border-white/10 pb-4">
            <p className="text-[11px] font-semibold uppercase tracking-editorial text-cinema-gold">
              Double Feature Suggestions
            </p>
            <h2 className="mt-1 font-serif text-3xl font-semibold text-cinema-ivory">
              Related Cinema
            </h2>
          </div>
          <div className="grid grid-cols-2 gap-6 sm:grid-cols-4">
            {related.map((item) => (
              <MovieCard key={item.id} movie={item} onPlayTrailer={onPlayTrailer} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
