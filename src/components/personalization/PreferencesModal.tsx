import { Check, ChevronLeft, ChevronRight, Clock, Film, Globe, Sliders, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { usePersonalization } from '@/context/PersonalizationContext';
import { getAllGenres } from '@/services/movieService';
import type { Genre } from '@/types/movie';
import type { CinemaStyle, DurationPreference, Mood } from '@/types/personalization';
import { ALL_MOODS, AVAILABLE_LANGUAGES, MOOD_PROFILES } from '@/utils/moods';

const DURATION_OPTIONS: Array<{ value: DurationPreference; label: string; detail: string }> = [
  { value: 'Short', label: 'Short Features', detail: 'Under 100 min' },
  { value: 'Medium', label: 'Standard Runtime', detail: '100 – 130 min' },
  { value: 'Long', label: 'Epic & Expansive', detail: '130+ min' },
];

const CINEMA_STYLE_OPTIONS: CinemaStyle[] = [
  'World Cinema',
  'Festival Laureates',
  'Independent & Arthouse',
  'Contemporary Hits',
  'Neo-Noir & Mystery',
  'Documentary & Non-Fiction',
];

const STEP_LABELS = ['Genres', 'Languages', 'Moods', 'Runtime & Style'];

export function PreferencesModal() {
  const {
    preferences,
    onboardingOpen,
    closeOnboarding,
    dismissOnboarding,
    savePreferences,
  } = usePersonalization();

  const [step, setStep] = useState(0);
  const [favoriteGenres, setFavoriteGenres] = useState<Genre[]>(preferences.favoriteGenres);
  const [preferredLanguages, setPreferredLanguages] = useState<string[]>(
    preferences.preferredLanguages
  );
  const [favoriteMoods, setFavoriteMoods] = useState<Mood[]>(preferences.favoriteMoods);
  const [preferredDurations, setPreferredDurations] = useState<DurationPreference[]>(
    preferences.preferredDurations
  );
  const [cinemaStyles, setCinemaStyles] = useState<CinemaStyle[]>(preferences.cinemaStyles);

  const genres = getAllGenres();

  useEffect(() => {
    if (!onboardingOpen) return;
    setStep(0);
    setFavoriteGenres(preferences.favoriteGenres);
    setPreferredLanguages(preferences.preferredLanguages);
    setFavoriteMoods(preferences.favoriteMoods);
    setPreferredDurations(preferences.preferredDurations);
    setCinemaStyles(preferences.cinemaStyles);
  }, [onboardingOpen, preferences]);

  useEffect(() => {
    if (!onboardingOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (preferences.onboardingCompleted) {
          closeOnboarding();
        } else {
          dismissOnboarding();
        }
      }
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [onboardingOpen, preferences.onboardingCompleted, closeOnboarding, dismissOnboarding]);

  if (!onboardingOpen) return null;

  const toggleItem = <T,>(list: T[], item: T, setter: (next: T[]) => void, minOne = false) => {
    if (list.includes(item)) {
      if (minOne && list.length === 1) return;
      setter(list.filter((entry) => entry !== item));
    } else {
      setter([...list, item]);
    }
  };

  const handleSave = () => {
    savePreferences({
      favoriteGenres: favoriteGenres.length > 0 ? favoriteGenres : ['Drama'],
      preferredLanguages: preferredLanguages.length > 0 ? preferredLanguages : ['English'],
      favoriteMoods: favoriteMoods.length > 0 ? favoriteMoods : ['Thoughtful'],
      preferredDurations: preferredDurations.length > 0 ? preferredDurations : ['Medium'],
      cinemaStyles: cinemaStyles.length > 0 ? cinemaStyles : ['World Cinema'],
    });
  };

  const handleClose = () => {
    if (preferences.onboardingCompleted) {
      closeOnboarding();
    } else {
      dismissOnboarding();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-md animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="mubi-next-onboarding-title"
      onClick={handleClose}
    >
      <div
        className="relative flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden border border-white/15 bg-cinema-charcoal shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between border-b border-white/[0.08] px-7 py-6">
          <div>
            <p className="text-[10px] font-medium uppercase tracking-[0.26em] text-cinema-gold">
              MUBI NEXT · Taste Profile
            </p>
            <h2
              id="mubi-next-onboarding-title"
              className="mt-1 font-serif text-3xl font-normal text-cinema-ivory"
            >
              Curate Your Cinema Profile
            </h2>
          </div>

          <button
            type="button"
            onClick={handleClose}
            aria-label="Close preferences"
            className="flex h-8 w-8 items-center justify-center border border-white/15 text-cinema-muted transition hover:border-white/40 hover:text-cinema-ivory"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="grid grid-cols-4 border-b border-white/[0.08] bg-cinema-black/60 px-7">
          {STEP_LABELS.map((label, idx) => (
            <button
              key={label}
              type="button"
              onClick={() => setStep(idx)}
              className={`border-b-2 py-3 text-center text-[10px] font-medium uppercase tracking-[0.18em] transition ${
                idx === step
                  ? 'border-cinema-gold text-cinema-ivory'
                  : 'border-transparent text-cinema-muted hover:text-cinema-ivory'
              }`}
            >
              0{idx + 1}. {label}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto px-7 py-7">
          {step === 0 && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-cinema-muted">
                <Film className="h-3.5 w-3.5 text-cinema-gold" />
                <span>Favourite Genres</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {genres.map((genre) => {
                  const selected = favoriteGenres.includes(genre);
                  return (
                    <button
                      key={genre}
                      type="button"
                      onClick={() => toggleItem(favoriteGenres, genre, setFavoriteGenres)}
                      className={`inline-flex items-center gap-1.5 border px-4 py-2 text-[11px] font-medium uppercase tracking-[0.18em] transition ${
                        selected
                          ? 'border-cinema-ivory bg-cinema-ivory text-cinema-black'
                          : 'border-white/15 bg-cinema-surface text-cinema-muted hover:border-white/40 hover:text-cinema-ivory'
                      }`}
                    >
                      {selected && <Check className="h-3 w-3" />}
                      {genre}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-cinema-muted">
                <Globe className="h-3.5 w-3.5 text-cinema-gold" />
                <span>Preferred Languages</span>
              </div>
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                {AVAILABLE_LANGUAGES.map((lang) => {
                  const selected = preferredLanguages.includes(lang);
                  return (
                    <button
                      key={lang}
                      type="button"
                      onClick={() => toggleItem(preferredLanguages, lang, setPreferredLanguages)}
                      className={`flex items-center justify-between border px-4 py-3 text-xs uppercase tracking-[0.14em] transition ${
                        selected
                          ? 'border-cinema-gold bg-cinema-gold/10 text-cinema-ivory'
                          : 'border-white/10 bg-cinema-surface text-cinema-muted hover:border-white/30 hover:text-cinema-ivory'
                      }`}
                    >
                      <span>{lang}</span>
                      {selected && <Check className="h-3.5 w-3.5 text-cinema-gold" />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div className="text-xs uppercase tracking-[0.18em] text-cinema-muted">
                Select Favourite Moods
              </div>
              <div className="grid gap-2.5 sm:grid-cols-2">
                {ALL_MOODS.map((mood) => {
                  const profile = MOOD_PROFILES[mood];
                  const selected = favoriteMoods.includes(mood);
                  return (
                    <button
                      key={mood}
                      type="button"
                      onClick={() => toggleItem(favoriteMoods, mood, setFavoriteMoods)}
                      className={`border p-4 text-left transition ${
                        selected
                          ? 'border-cinema-gold bg-cinema-gold/10'
                          : 'border-white/10 bg-cinema-surface hover:border-white/30'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-serif text-lg text-cinema-ivory">
                          {profile.label}
                        </span>
                        {selected && <Check className="h-3.5 w-3.5 text-cinema-gold" />}
                      </div>
                      <p className="mt-1 text-xs text-cinema-muted">{profile.tagline}</p>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6">
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-cinema-muted">
                  <Clock className="h-3.5 w-3.5 text-cinema-gold" />
                  <span>Preferred Runtime</span>
                </div>
                <div className="grid gap-2.5 sm:grid-cols-3">
                  {DURATION_OPTIONS.map((opt) => {
                    const selected = preferredDurations.includes(opt.value);
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() =>
                          toggleItem(preferredDurations, opt.value, setPreferredDurations)
                        }
                        className={`border p-3.5 text-left transition ${
                          selected
                            ? 'border-cinema-gold bg-cinema-gold/10 text-cinema-ivory'
                            : 'border-white/10 bg-cinema-surface text-cinema-muted hover:border-white/30'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-medium uppercase tracking-wider text-cinema-ivory">
                            {opt.label}
                          </span>
                          {selected && <Check className="h-3.5 w-3.5 text-cinema-gold" />}
                        </div>
                        <p className="mt-1 font-mono text-[10px] text-cinema-muted">{opt.detail}</p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-cinema-muted">
                  <Sliders className="h-3.5 w-3.5 text-cinema-gold" />
                  <span>Cinema Sensibility</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {CINEMA_STYLE_OPTIONS.map((style) => {
                    const selected = cinemaStyles.includes(style);
                    return (
                      <button
                        key={style}
                        type="button"
                        onClick={() => toggleItem(cinemaStyles, style, setCinemaStyles)}
                        className={`inline-flex items-center gap-1.5 border px-4 py-2 text-[11px] uppercase tracking-[0.16em] transition ${
                          selected
                            ? 'border-cinema-ivory bg-cinema-ivory text-cinema-black'
                            : 'border-white/15 bg-cinema-surface text-cinema-muted hover:border-white/35 hover:text-cinema-ivory'
                        }`}
                      >
                        {selected && <Check className="h-3 w-3" />}
                        {style}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] bg-cinema-black/80 px-7 py-4">
          <button
            type="button"
            onClick={handleClose}
            className="text-[11px] font-medium uppercase tracking-[0.2em] text-cinema-muted transition hover:text-cinema-ivory"
          >
            {preferences.onboardingCompleted ? 'Cancel' : 'Skip'}
          </button>

          <div className="flex items-center gap-2.5">
            {step > 0 && (
              <button
                type="button"
                onClick={() => setStep((s) => Math.max(0, s - 1))}
                className="inline-flex items-center gap-1 border border-white/15 px-4 py-2.5 text-[11px] uppercase tracking-[0.18em] text-cinema-ivory transition hover:border-white/40"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                Back
              </button>
            )}

            {step < STEP_LABELS.length - 1 ? (
              <button
                type="button"
                onClick={() => setStep((s) => Math.min(STEP_LABELS.length - 1, s + 1))}
                className="inline-flex items-center gap-1.5 bg-cinema-ivory px-6 py-2.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-cinema-black transition hover:bg-cinema-gold"
              >
                Next
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSave}
                className="inline-flex items-center gap-1.5 bg-cinema-gold px-6 py-2.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-cinema-black transition hover:bg-cinema-ivory"
              >
                <Check className="h-3.5 w-3.5" />
                Save Profile
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
