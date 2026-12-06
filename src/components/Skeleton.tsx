// Loading placeholders. The pulse only runs when the user allows motion.

interface SkeletonProps {
  className?: string;
}

export function SkeletonLine({ className = '' }: SkeletonProps) {
  return (
    <div
      className={`motion-safe:animate-pulse rounded bg-surface-strong ${className}`}
    />
  );
}

export function SkeletonBlock({ className = '' }: SkeletonProps) {
  return (
    <div
      className={`motion-safe:animate-pulse rounded-lg bg-surface-strong ${className}`}
    />
  );
}

export function NotesSkeleton() {
  return (
    <div className="p-4 space-y-2">
      <div className="flex items-center justify-between mb-3">
        <SkeletonLine className="h-4 w-16" />
        <SkeletonBlock className="h-6 w-6" />
      </div>
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="p-2 rounded-lg border border-line-subtle space-y-1">
          <SkeletonLine className="h-3 w-3/4" />
          <SkeletonLine className="h-3 w-1/2" />
        </div>
      ))}
    </div>
  );
}
