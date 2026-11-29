interface BrandLogoProps {
  compact?: boolean;
  className?: string;
}

export function BrandLogo({ compact = false, className = '' }: BrandLogoProps) {
  return (
    <span className={`group inline-flex items-center gap-2.5 select-none ${className}`}>
      {!compact && (
        <span className="font-sans text-xl font-extrabold tracking-[0.12em] text-white">
          MUBI
        </span>
      )}

      {/* Original minimalist cinema-aperture mark (non-copyrighted geometric asset) */}
      <svg
        width="20"
        height="18"
        viewBox="0 0 20 18"
        fill="none"
        aria-hidden="true"
        className="shrink-0 text-white transition-transform duration-300 group-hover:scale-105"
      >
        <rect x="1" y="2" width="3.5" height="14" rx="1" fill="currentColor" />
        <rect x="6.5" y="5" width="3.5" height="11" rx="1" fill="currentColor" fillOpacity="0.85" />
        <rect x="12" y="2" width="3.5" height="8" rx="1" fill="currentColor" />
        <circle cx="17.2" cy="13.8" r="2.2" fill="currentColor" />
      </svg>
    </span>
  );
}
