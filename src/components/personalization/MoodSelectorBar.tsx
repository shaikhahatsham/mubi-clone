import { SlidersHorizontal } from 'lucide-react';
import { usePersonalization } from '@/context/PersonalizationContext';
import { ALL_MOODS, MOOD_PROFILES } from '@/utils/moods';

export function MoodSelectorBar() {
  const { activeMood, setActiveMood, preferences, openOnboarding } = usePersonalization();
  const profile = MOOD_PROFILES[activeMood];

  return (
    <section
      aria-label="Mood and taste personalization"
      className="border-b border-white/[0.07] bg-cinema-charcoal/70"
    >
      <div className="mx-auto max-w-7xl px-6 py-7 sm:px-10">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="text-[10px] font-medium uppercase tracking-[0.26em] text-cinema-gold">
              Curated Mood
            </p>
            <div className="mt-1 flex flex-wrap items-baseline gap-x-4 gap-y-1">
              <h2 className="font-serif text-2xl font-normal text-cinema-ivory sm:text-3xl">
                {profile.label} Screening
              </h2>
              <p className="text-xs text-cinema-muted">{profile.tagline}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={openOnboarding}
            className="inline-flex items-center gap-2 self-start border border-white/15 px-4 py-2 text-[10px] font-medium uppercase tracking-[0.22em] text-cinema-ivory transition hover:border-cinema-gold hover:text-cinema-gold md:self-auto"
          >
            <SlidersHorizontal className="h-3 w-3 text-cinema-gold" />
            Edit Taste ({preferences.favoriteGenres.slice(0, 2).join(' · ')})
          </button>
        </div>

        {/* Minimal editorial mood tab strip */}
        <div
          className="mt-6 flex items-center gap-6 overflow-x-auto no-scrollbar border-t border-white/[0.06] pt-4"
          role="group"
          aria-label="Select current mood"
        >
          {ALL_MOODS.map((mood) => {
            const isSelected = activeMood === mood;
            return (
              <button
                key={mood}
                type="button"
                onClick={() => setActiveMood(mood)}
                aria-pressed={isSelected}
                className={`relative shrink-0 pb-2 text-[11px] font-medium uppercase tracking-[0.2em] transition ${
                  isSelected
                    ? 'text-cinema-ivory after:absolute after:inset-x-0 after:bottom-0 after:h-px after:bg-cinema-gold'
                    : 'text-cinema-muted hover:text-cinema-ivory'
                }`}
              >
                {mood}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
