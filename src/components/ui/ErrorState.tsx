import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ErrorStateProps {
  title?: string;
  message: string;
  onRetry?: () => void;
}

export function ErrorState({
  title = 'Unable to load cinema catalog',
  message,
  onRetry,
}: ErrorStateProps) {
  return (
    <div className="mx-auto flex max-w-lg flex-col items-center justify-center rounded-2xl border border-white/10 bg-cinema-surface/70 px-8 py-14 text-center">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-cinema-crimson/40 bg-cinema-crimson/10 text-cinema-crimson">
        <AlertTriangle className="h-5 w-5" />
      </div>
      <h2 className="font-serif text-2xl font-semibold text-cinema-ivory">{title}</h2>
      <p className="mt-2 text-sm leading-relaxed text-cinema-muted">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-5 py-2.5 text-xs font-medium uppercase tracking-widest text-cinema-ivory transition hover:border-cinema-gold/60 hover:bg-cinema-gold/10"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Try Again
        </button>
      )}
    </div>
  );
}
