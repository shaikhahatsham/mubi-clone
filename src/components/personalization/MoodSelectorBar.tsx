import { SlidersHorizontal, Sparkles } from 'lucide-react';
import { usePersonalization } from '@/context/PersonalizationContext';
import { ALL_MOODS, MOOD_PROFILES } from '@/utils/moods';

export function MoodSelectorBar() {
  const { activeMood, setActiveMood, preferences, openOnboarding } = usePersonalization();
  const profile = MOOD_PROFILES[activeMood];

  return (
    <section
      aria-label="Mood and taste personalization"
      className="mx-auto max-w-7xl px-6 pt-10 pb-4 sm:px-10"
    >
      <div
        className={`relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-r ${profile.gradientClass} p-6 sm:p-8 transition-colors duration-500`}
      >
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-editorial text-cinema-gold">
              <Sparkles className="h-3.5 w-3.5" />
              MUBI NEXT · Live Mood &amp; Taste Engine
            </p>
            <h2 className="mt-1 font-serif text-2xl font-semibold text-cinema-ivory sm:text-3xl">
              Current Screening Mood:{' '}
              <span style={{ color: profile.accentColor }}>{profile.label}</span>
            </h2>
            <p className="mt-1 text-xs text-cinema-muted sm:text-sm">{profile.tagline}</p>
          </div>

          <button
            type="button"
            onClick={openOnboarding}
            className="inline-flex items-center gap-2 self-start rounded-full border border-white/20 bg-black/45 px-4 py-2 text-xs font-medium uppercase tracking-widest text-cinema-ivory backdrop-blur-sm transition hover:border-cinema-gold/70 hover:text-cinema-gold md:self-auto"
          >
            <SlidersHorizontal className="h-3.5 w-3.5 text-cinema-gold" />
            Edit Taste ({preferences.favoriteGenres.slice(0, 2).join(', ')})
          </button>
        </div>

        <div
          className="mt-6 flex flex-wrap gap-2"
          role="group"
          aria-label="Select current mood"
        >
          {ALL_MOODS.map((mood) => {
            const mProfile = MOOD_PROFILES[mood];
            const isSelected = activeMood === mood;
            return (
              <button
                key={mood}
                type="button"
                onClick={() => setActiveMood(mood)}
                aria-pressed={isSelected}
                className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-medium uppercase tracking-wider transition ${
                  isSelected
                    ? 'border-transparent bg-cinema-ivory text-cinema-black shadow-lg'
                    : 'border-white/15 bg-black/35 text-cinema-ivory/80 hover:border-white/35 hover:text-cinema-ivory'
                }`}
              >
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: mProfile.accentColor }}
                />
                {mProfile.label}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
