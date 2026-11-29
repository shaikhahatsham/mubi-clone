import {
  CheckCircle2,
  ExternalLink,
  Film,
  Loader2,
  Pause,
  Play,
  ThumbsDown,
  ThumbsUp,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { usePersonalization } from '@/context/PersonalizationContext';
import { getMovieById } from '@/services/movieService';
import type { Movie } from '@/types/movie';

interface TrailerModalProps {
  movie: Movie | null;
  onClose: () => void;
}

interface YTPlayerInstance {
  getCurrentTime?: () => number;
  getDuration?: () => number;
  seekTo?: (seconds: number, allowSeekAhead: boolean) => void;
  destroy?: () => void;
}

declare global {
  interface Window {
    YT?: {
      Player: new (
        element: HTMLElement | string,
        options: {
          videoId: string;
          playerVars?: Record<string, string | number>;
          events?: {
            onReady?: (event: { target: YTPlayerInstance }) => void;
            onStateChange?: (event: { data: number; target: YTPlayerInstance }) => void;
          };
        }
      ) => YTPlayerInstance;
      PlayerState?: {
        PLAYING: number;
        PAUSED: number;
        ENDED: number;
      };
    };
    onYouTubeIframeAPIReady?: () => void;
  }
}

const DEFAULT_SCREENING_SECONDS = 150;

function formatTimestamp(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function TrailerModal({ movie, onClose }: TrailerModalProps) {
  const {
    getPlaybackProgress,
    updatePlaybackProgress,
    markAsCompleted,
    getFeedback,
    setFeedback,
  } = usePersonalization();

  const [resolvedMovie, setResolvedMovie] = useState<Movie | null>(movie);
  const [loadingTrailer, setLoadingTrailer] = useState(false);
  const [currentSeconds, setCurrentSeconds] = useState(0);
  const [durationSeconds, setDurationSeconds] = useState(DEFAULT_SCREENING_SECONDS);
  const [isPlayingTimer, setIsPlayingTimer] = useState(true);
  const [resumedFromSeconds, setResumedFromSeconds] = useState<number | null>(null);

  const playerContainerRef = useRef<HTMLDivElement>(null);
  const ytPlayerRef = useRef<YTPlayerInstance | null>(null);
  const latestStateRef = useRef({ current: 0, duration: DEFAULT_SCREENING_SECONDS });

  // Resolve full movie metadata & saved playback timestamp on open
  useEffect(() => {
    setResolvedMovie(movie);
    if (!movie) return;

    const saved = getPlaybackProgress(movie.id);
    const startSec = saved ? saved.currentTimeSeconds : 0;
    const initialDuration = saved ? saved.durationSeconds : DEFAULT_SCREENING_SECONDS;

    setCurrentSeconds(startSec);
    setDurationSeconds(initialDuration);
    setResumedFromSeconds(startSec > 2 ? startSec : null);
    setIsPlayingTimer(true);
    latestStateRef.current = { current: startSec, duration: initialDuration };

    if (movie.trailerYoutubeId) {
      setLoadingTrailer(false);
      return;
    }

    let cancelled = false;
    setLoadingTrailer(true);

    getMovieById(movie.id)
      .then((detailed) => {
        if (!cancelled && detailed) {
          setResolvedMovie(detailed);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoadingTrailer(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [movie, getPlaybackProgress]);

  const activeMovie = resolvedMovie ?? movie;
  const youtubeId = activeMovie?.trailerYoutubeId;

  // Keep latestStateRef synced
  useEffect(() => {
    latestStateRef.current = { current: currentSeconds, duration: durationSeconds };
  }, [currentSeconds, durationSeconds]);

  // Attach YouTube IFrame API when available so real player timestamps sync automatically
  useEffect(() => {
    if (!movie || !youtubeId || !playerContainerRef.current) return;

    let disposed = false;

    const mountYtPlayer = () => {
      if (disposed || !window.YT?.Player || !playerContainerRef.current) return;
      try {
        ytPlayerRef.current = new window.YT.Player(playerContainerRef.current, {
          videoId: youtubeId,
          playerVars: {
            autoplay: 1,
            rel: 0,
            modestbranding: 1,
            start: Math.floor(latestStateRef.current.current),
            enablejsapi: 1,
          },
          events: {
            onReady: (event) => {
              const ytDur = event.target.getDuration?.();
              if (ytDur && ytDur > 10) {
                setDurationSeconds(Math.round(ytDur));
              }
            },
            onStateChange: (event) => {
              const states = window.YT?.PlayerState;
              if (!states) return;
              if (event.data === states.PLAYING) {
                setIsPlayingTimer(true);
              } else if (event.data === states.PAUSED) {
                setIsPlayingTimer(false);
              } else if (event.data === states.ENDED && activeMovie) {
                markAsCompleted(activeMovie);
                setIsPlayingTimer(false);
              }
            },
          },
        });
      } catch {
        // Fallback iframe renders seamlessly if YT API fails in restricted environments
      }
    };

    if (window.YT?.Player) {
      mountYtPlayer();
    } else {
      const existingScript = document.querySelector('script[src*="youtube.com/iframe_api"]');
      if (!existingScript) {
        const script = document.createElement('script');
        script.src = 'https://www.youtube.com/iframe_api';
        script.async = true;
        document.head.appendChild(script);
      }
      const prevCallback = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        prevCallback?.();
        mountYtPlayer();
      };
    }

    return () => {
      disposed = true;
      ytPlayerRef.current?.destroy?.();
      ytPlayerRef.current = null;
    };
  }, [movie, youtubeId, activeMovie, markAsCompleted]);

  // Track playback seconds & persist progress every 2 seconds
  useEffect(() => {
    if (!activeMovie || !isPlayingTimer) return;

    const interval = window.setInterval(() => {
      const ytTime = ytPlayerRef.current?.getCurrentTime?.();
      const ytDur = ytPlayerRef.current?.getDuration?.();

      const nextDuration =
        ytDur && ytDur > 10 ? Math.round(ytDur) : latestStateRef.current.duration;

      setDurationSeconds(nextDuration);
      setCurrentSeconds((prev) => {
        const nextTime =
          typeof ytTime === 'number' && ytTime > 0 ? Math.round(ytTime) : Math.min(prev + 1, nextDuration);
        if (nextTime % 2 === 0 || nextTime >= nextDuration) {
          updatePlaybackProgress(activeMovie, nextTime, nextDuration);
        }
        return nextTime;
      });
    }, 1000);

    return () => window.clearInterval(interval);
  }, [activeMovie, isPlayingTimer, updatePlaybackProgress]);

  const handleCloseAndPersist = () => {
    if (activeMovie && latestStateRef.current.current >= 2) {
      updatePlaybackProgress(
        activeMovie,
        latestStateRef.current.current,
        latestStateRef.current.duration
      );
    }
    onClose();
  };

  useEffect(() => {
    if (!movie) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        handleCloseAndPersist();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [movie]);

  if (!movie || !activeMovie) return null;

  const feedback = getFeedback(activeMovie.id);
  const progressPercent = Math.min(
    100,
    Math.round((currentSeconds / Math.max(durationSeconds, 1)) * 100)
  );

  const embedUrl = youtubeId
    ? `https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1&rel=0&modestbranding=1&start=${Math.floor(
        resumedFromSeconds ?? 0
      )}`
    : null;
  const watchUrl = youtubeId
    ? `https://www.youtube.com/watch?v=${youtubeId}`
    : `https://www.youtube.com/results?search_query=${encodeURIComponent(
        `${activeMovie.title} ${activeMovie.releaseYear} official trailer`
      )}`;

  const handleSeek = (nextSeconds: number) => {
    setCurrentSeconds(nextSeconds);
    ytPlayerRef.current?.seekTo?.(nextSeconds, true);
    updatePlaybackProgress(activeMovie, nextSeconds, durationSeconds);
  };

  const handleComplete = () => {
    markAsCompleted(activeMovie);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-md animate-fade-in sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="trailer-modal-title"
      onClick={handleCloseAndPersist}
    >
      <div
        className="relative w-full max-w-5xl overflow-hidden rounded-2xl border border-white/15 bg-cinema-charcoal shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4 sm:px-6">
          <div className="min-w-0 pr-4">
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-[11px] font-medium uppercase tracking-editorial text-cinema-gold">
                Screening Room · {activeMovie.releaseYear}
              </p>
              {resumedFromSeconds !== null && (
                <span className="rounded-full border border-cinema-gold/40 bg-cinema-gold/15 px-2.5 py-0.5 font-mono text-[10px] text-cinema-gold">
                  Resumed from {formatTimestamp(resumedFromSeconds)}
                </span>
              )}
            </div>
            <h2
              id="trailer-modal-title"
              className="truncate font-serif text-xl font-semibold text-cinema-ivory sm:text-2xl"
            >
              {activeMovie.title}
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <a
              href={watchUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden items-center gap-1.5 rounded-full border border-white/15 px-3.5 py-1.5 text-xs font-medium text-cinema-ivory/80 transition hover:border-cinema-gold/60 hover:text-cinema-ivory sm:inline-flex"
            >
              YouTube
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
            <button
              type="button"
              onClick={handleCloseAndPersist}
              aria-label="Close screening modal"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/5 text-cinema-ivory transition hover:border-white/35 hover:bg-white/15"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="relative aspect-video w-full bg-black">
          {loadingTrailer ? (
            <div className="flex h-full flex-col items-center justify-center gap-3 text-cinema-muted">
              <Loader2 className="h-8 w-8 animate-spin text-cinema-gold" />
              <span className="text-xs uppercase tracking-widest">Loading screening stream...</span>
            </div>
          ) : youtubeId ? (
            <div className="relative h-full w-full">
              <div ref={playerContainerRef} className="h-full w-full" />
              {/* Static fallback iframe if YT JS API has not replaced the container */}
              {!window.YT?.Player && embedUrl && (
                <iframe
                  src={embedUrl}
                  title={`${activeMovie.title} trailer`}
                  className="absolute inset-0 h-full w-full border-0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                />
              )}
            </div>
          ) : (
            <div className="flex h-full flex-col items-center justify-center px-6 text-center">
              <Film className="mb-3 h-10 w-10 text-cinema-gold/70" />
              <p className="font-serif text-xl text-cinema-ivory">
                Trailer embed unavailable
              </p>
              <p className="mt-1 max-w-md text-sm text-cinema-muted">
                You can still track playback progress below or open the official trailer on YouTube.
              </p>
              <a
                href={watchUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-flex items-center gap-2 rounded-full bg-cinema-ivory px-5 py-2.5 text-xs font-semibold uppercase tracking-widest text-cinema-black transition hover:bg-cinema-gold"
              >
                Search on YouTube
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          )}
        </div>

        {/* Interactive Playback Progress & Feedback HUD */}
        <div className="space-y-3 border-t border-white/10 bg-cinema-black/75 px-5 py-4 sm:px-6">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setIsPlayingTimer((prev) => !prev)}
              aria-label={isPlayingTimer ? 'Pause progress tracking' : 'Resume progress tracking'}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/5 text-cinema-ivory transition hover:border-cinema-gold"
            >
              {isPlayingTimer ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            </button>

            <span className="font-mono text-xs text-cinema-ivory">
              {formatTimestamp(currentSeconds)}{' '}
              <span className="text-cinema-muted">/ {formatTimestamp(durationSeconds)}</span>
            </span>

            <input
              type="range"
              min={0}
              max={durationSeconds}
              value={currentSeconds}
              onChange={(e) => handleSeek(Number(e.target.value))}
              aria-label="Playback progress scrubber"
              className="h-1.5 flex-1 cursor-pointer accent-[#d4b475]"
            />

            <span className="font-mono text-xs text-cinema-gold">{progressPercent}%</span>

            <button
              type="button"
              onClick={handleComplete}
              className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/40 bg-emerald-500/10 px-3 py-1.5 text-[11px] font-medium uppercase tracking-wider text-emerald-300 transition hover:bg-emerald-500/20"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              Mark Completed
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-xs text-cinema-muted">
            <span>
              Directed by <strong className="font-medium text-cinema-ivory">{activeMovie.director}</strong> ·{' '}
              {activeMovie.country} · {activeMovie.runtimeMinutes} min
            </span>

            <div className="flex items-center gap-2">
              <span className="text-[11px] uppercase tracking-wider text-cinema-muted">
                Rate film:
              </span>
              <button
                type="button"
                onClick={() => setFeedback(activeMovie, 'up')}
                aria-pressed={feedback === 'up'}
                className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-[11px] transition ${
                  feedback === 'up'
                    ? 'border-emerald-400 bg-emerald-500/20 text-emerald-300'
                    : 'border-white/15 text-cinema-ivory/80 hover:border-emerald-400/60'
                }`}
              >
                <ThumbsUp className="h-3 w-3" />
                Like
              </button>
              <button
                type="button"
                onClick={() => setFeedback(activeMovie, 'down')}
                aria-pressed={feedback === 'down'}
                className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-[11px] transition ${
                  feedback === 'down'
                    ? 'border-cinema-crimson bg-cinema-crimson/20 text-cinema-crimson'
                    : 'border-white/15 text-cinema-ivory/80 hover:border-cinema-crimson/60'
                }`}
              >
                <ThumbsDown className="h-3 w-3" />
                Dislike
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
