interface LoadingSkeletonProps {
  variant?: 'hero' | 'row' | 'grid' | 'detail';
}

export function LoadingSkeleton({ variant = 'row' }: LoadingSkeletonProps) {
  if (variant === 'hero') {
    return (
      <div className="relative h-[78vh] min-h-[540px] w-full animate-pulse bg-cinema-charcoal">
        <div className="mx-auto flex h-full max-w-7xl flex-col justify-end px-6 pb-16 sm:px-10">
          <div className="mb-4 h-4 w-36 rounded bg-white/10" />
          <div className="mb-4 h-14 w-2/3 max-w-xl rounded bg-white/10" />
          <div className="mb-6 h-5 w-1/2 max-w-lg rounded bg-white/10" />
          <div className="flex gap-3">
            <div className="h-11 w-40 rounded-full bg-white/15" />
            <div className="h-11 w-40 rounded-full bg-white/10" />
          </div>
        </div>
      </div>
    );
  }

  if (variant === 'detail') {
    return (
      <div className="mx-auto max-w-7xl animate-pulse px-6 py-24 sm:px-10">
        <div className="grid gap-10 lg:grid-cols-[320px_1fr]">
          <div className="aspect-[2/3] w-full rounded-xl bg-cinema-surface" />
          <div className="space-y-5 pt-4">
            <div className="h-4 w-44 rounded bg-white/10" />
            <div className="h-12 w-3/4 rounded bg-white/10" />
            <div className="h-24 w-full rounded bg-white/10" />
            <div className="flex gap-3">
              <div className="h-11 w-40 rounded-full bg-white/15" />
              <div className="h-11 w-44 rounded-full bg-white/10" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  const count = variant === 'grid' ? 8 : 5;
  return (
    <div
      className={
        variant === 'grid'
          ? 'grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-4'
          : 'grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-5'
      }
    >
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="animate-pulse space-y-3">
          <div className="aspect-[2/3] w-full rounded-lg bg-cinema-surface" />
          <div className="h-4 w-3/4 rounded bg-white/10" />
          <div className="h-3 w-1/2 rounded bg-white/10" />
        </div>
      ))}
    </div>
  );
}
