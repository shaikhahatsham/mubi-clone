interface BrandLogoProps {
  compact?: boolean;
  className?: string;
}

export function BrandLogo({ compact = false, className = '' }: BrandLogoProps) {
  return (
    <span className={`group inline-flex items-center gap-3 select-none ${className}`}>
      {/* Original geometric M-aperture cinema emblem (no copyrighted MUBI assets) */}
      <svg
        width="30"
        height="22"
        viewBox="0 0 30 22"
        fill="none"
        aria-hidden="true"
        className="shrink-0 transition-transform duration-300 group-hover:scale-105"
      >
        <rect x="2" y="3" width="4" height="16" rx="1.5" className="fill-cinema-ivory" />
        <path
          d="M6 4.5L15 13.5L24 4.5"
          stroke="currentColor"
          strokeWidth="3.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="text-cinema-ivory"
        />
        <rect x="24" y="3" width="4" height="16" rx="1.5" className="fill-cinema-ivory" />
        <circle cx="15" cy="5" r="2.2" className="fill-cinema-gold" />
      </svg>

      {!compact && (
        <span className="flex flex-col leading-none">
          <span className="font-sans text-lg font-extrabold tracking-[0.26em] text-cinema-ivory">
            MUBI
          </span>
          <span className="mt-0.5 text-[9px] font-medium uppercase tracking-[0.24em] text-cinema-muted">
            Movie Discovery
          </span>
        </span>
      )}
    </span>
  );
}
