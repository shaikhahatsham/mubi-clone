interface BrandLogoProps {
  compact?: boolean;
  className?: string;
}

export function BrandLogo({ compact = false, className = '' }: BrandLogoProps) {
  return (
    <span className={`inline-flex items-center gap-3 select-none ${className}`}>
      <svg
        width="30"
        height="22"
        viewBox="0 0 36 24"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          x="1"
          y="1"
          width="34"
          height="22"
          rx="2"
          stroke="currentColor"
          strokeWidth="1.5"
          className="text-cinema-ivory/80"
        />
        <circle cx="11" cy="12" r="4.5" className="fill-cinema-gold" />
        <circle cx="22" cy="12" r="3" className="fill-cinema-ivory" />
        <circle cx="29.5" cy="12" r="1.5" className="fill-cinema-cobalt" />
      </svg>
      {!compact && (
        <span className="flex flex-col leading-none">
          <span className="font-sans text-sm font-semibold tracking-[0.34em] text-cinema-ivory">
            MUBI
          </span>
          <span className="mt-0.5 text-[9px] font-medium uppercase tracking-[0.26em] text-cinema-muted">
            Movie Discovery
          </span>
        </span>
      )}
    </span>
  );
}
