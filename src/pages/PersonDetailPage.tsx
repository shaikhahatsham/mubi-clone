import { ArrowLeft, Calendar, Film, MapPin } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { MovieCard } from '@/components/movie/MovieCard';
import { ErrorState } from '@/components/ui/ErrorState';
import { LoadingSkeleton } from '@/components/ui/LoadingSkeleton';
import { getPersonProfileById } from '@/services/peopleService';
import type { Movie } from '@/types/movie';
import type { PersonProfile } from '@/types/person';

interface PersonDetailPageProps {
  onPlayTrailer: (movie: Movie) => void;
}

export function PersonDetailPage({ onPlayTrailer }: PersonDetailPageProps) {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [person, setPerson] = useState<PersonProfile | null>(null);
  const [activeTab, setActiveTab] = useState<'directed' | 'acted'>('directed');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadProfile = useCallback(async () => {
    const numericId = Number(id);
    if (!Number.isFinite(numericId)) {
      setError('Invalid profile identifier.');
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const result = await getPersonProfileById(numericId);
      if (!result.person) {
        setPerson(null);
        setError('This actor or director profile could not be found.');
      } else {
        setPerson(result.person);
        if (result.person.role === 'Director' && result.person.directedMovies.length > 0) {
          setActiveTab('directed');
        } else if (result.person.actedMovies.length > 0) {
          setActiveTab('acted');
        } else {
          setActiveTab('directed');
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load profile details.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    void loadProfile();
  }, [loadProfile]);

  if (loading) {
    return <LoadingSkeleton variant="detail" />;
  }

  if (error || !person) {
    return (
      <div className="px-6 pt-32 pb-20">
        <ErrorState
          title="Profile Not Found"
          message={error ?? 'Requested profile could not be located.'}
          onRetry={() => navigate('/people')}
        />
      </div>
    );
  }

  const filmography =
    activeTab === 'directed' ? person.directedMovies : person.actedMovies;

  return (
    <div className="mx-auto max-w-7xl px-6 pt-28 pb-16 sm:px-10">
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="mb-8 inline-flex items-center gap-2 border border-white/15 px-4 py-2 text-[11px] font-medium uppercase tracking-[0.2em] text-cinema-muted transition hover:border-cinema-gold/50 hover:text-cinema-ivory"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back
      </button>

      {/* Profile Header */}
      <div className="grid gap-10 border-b border-white/[0.08] pb-12 lg:grid-cols-[280px_1fr] lg:items-start">
        <div className="mx-auto w-56 overflow-hidden border border-white/10 bg-cinema-surface shadow-poster sm:w-64 lg:mx-0 lg:w-full">
          <img
            src={person.profileUrl}
            alt={person.name}
            className="aspect-[3/4] w-full object-cover object-top"
          />
        </div>

        <div className="space-y-5">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.26em] text-cinema-gold">
              {person.role} · {person.knownForDepartment}
            </p>
            <h1 className="mt-2 font-serif text-4xl font-normal text-cinema-ivory sm:text-6xl">
              {person.name}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-5 border-y border-white/[0.08] py-3 text-xs text-cinema-muted">
            {person.birthday && (
              <span className="inline-flex items-center gap-1.5 font-mono">
                <Calendar className="h-3.5 w-3.5 text-cinema-gold" />
                Born {person.birthday}
              </span>
            )}
            {person.placeOfBirth && (
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-cinema-gold" />
                {person.placeOfBirth}
              </span>
            )}
            <span className="inline-flex items-center gap-1.5 font-mono">
              <Film className="h-3.5 w-3.5 text-cinema-gold" />
              {person.directedMovies.length > 0 && `${person.directedMovies.length} Directed`}
              {person.directedMovies.length > 0 && person.actedMovies.length > 0 && ' · '}
              {person.actedMovies.length > 0 && `${person.actedMovies.length} Acting Credits`}
            </span>
          </div>

          <div className="space-y-2">
            <h2 className="text-[10px] font-medium uppercase tracking-[0.24em] text-cinema-gold">
              Biography
            </h2>
            <p className="max-w-3xl text-sm leading-relaxed text-cinema-ivory/85 sm:text-base">
              {person.biography}
            </p>
          </div>
        </div>
      </div>

      {/* Popular Works */}
      {person.popularMovies.length > 0 && (
        <section className="mt-12">
          <div className="mb-8 border-b border-white/[0.07] pb-4">
            <p className="text-[10px] font-medium uppercase tracking-[0.26em] text-cinema-gold">
              Essential Selections
            </p>
            <h2 className="mt-1 font-serif text-3xl font-normal text-cinema-ivory">
              Popular Films {person.role === 'Director' ? `Directed by ${person.name}` : `Featuring ${person.name}`}
            </h2>
          </div>

          <div className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-4">
            {person.popularMovies.slice(0, 4).map((movie) => (
              <MovieCard key={`pop-${movie.id}`} movie={movie} onPlayTrailer={onPlayTrailer} />
            ))}
          </div>
        </section>
      )}

      {/* Full Filmography */}
      <section className="mt-14">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-white/[0.07] pb-4">
          <div>
            <p className="text-[10px] font-medium uppercase tracking-[0.26em] text-cinema-gold">
              Complete Credits
            </p>
            <h2 className="mt-1 font-serif text-3xl font-normal text-cinema-ivory">
              Filmography
            </h2>
          </div>

          <div className="flex items-center gap-6" role="group">
            {person.directedMovies.length > 0 && (
              <button
                type="button"
                onClick={() => setActiveTab('directed')}
                className={`pb-1 text-[11px] font-medium uppercase tracking-[0.2em] transition ${
                  activeTab === 'directed'
                    ? 'border-b border-cinema-gold text-cinema-ivory'
                    : 'text-cinema-muted hover:text-cinema-ivory'
                }`}
              >
                Directed ({person.directedMovies.length})
              </button>
            )}
            {person.actedMovies.length > 0 && (
              <button
                type="button"
                onClick={() => setActiveTab('acted')}
                className={`pb-1 text-[11px] font-medium uppercase tracking-[0.2em] transition ${
                  activeTab === 'acted'
                    ? 'border-b border-cinema-gold text-cinema-ivory'
                    : 'text-cinema-muted hover:text-cinema-ivory'
                }`}
              >
                Acting ({person.actedMovies.length})
              </button>
            )}
          </div>
        </div>

        {filmography.length === 0 ? (
          <div className="border border-white/[0.08] bg-cinema-charcoal/50 px-6 py-12 text-center text-xs text-cinema-muted">
            No additional filmography credits available in this category.
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 lg:grid-cols-5">
            {filmography.map((movie) => (
              <MovieCard key={`filmo-${activeTab}-${movie.id}`} movie={movie} onPlayTrailer={onPlayTrailer} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
