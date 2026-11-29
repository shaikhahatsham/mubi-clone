import { Home } from 'lucide-react';
import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <div className="flex min-h-[75vh] flex-col items-center justify-center px-6 pt-24 text-center">
      <p className="font-mono text-xs uppercase tracking-editorial text-cinema-gold">Reel 404</p>
      <h1 className="mt-3 font-serif text-5xl font-semibold text-cinema-ivory sm:text-6xl">
        Scene Missing
      </h1>
      <p className="mt-3 max-w-md text-sm text-cinema-muted">
        The frame or route you requested isn’t in this reel. Return to the main programme to continue exploring.
      </p>
      <Link
        to="/"
        className="mt-8 inline-flex items-center gap-2 rounded-full bg-cinema-ivory px-6 py-3 text-xs font-semibold uppercase tracking-widest text-cinema-black transition hover:bg-cinema-gold"
      >
        <Home className="h-4 w-4" />
        Return Home
      </Link>
    </div>
  );
}
