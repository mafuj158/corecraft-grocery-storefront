export function ProductSkeletonGrid({ count = 8 }: { count?: number }) {
  return (
    <div
      aria-label="Loading grocery products"
      className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4"
    >
      {Array.from({ length: count }, (_, idx) => (
        <div
          key={idx}
          className="flex flex-col justify-between rounded-2xl border border-border bg-surface p-3"
        >
          <div>
            <div className="aspect-[4/3] w-full animate-pulse rounded-xl bg-raised" />
            <div className="mt-3 h-4 w-4/5 animate-pulse rounded bg-raised" />
            <div className="mt-1.5 h-4 w-1/2 animate-pulse rounded bg-raised" />
            <div className="mt-2.5 flex justify-between">
              <div className="h-3 w-10 animate-pulse rounded bg-raised" />
              <div className="h-3 w-16 animate-pulse rounded bg-raised" />
            </div>
          </div>

          <div className="mt-3 border-t border-border/70 pt-2.5">
            <div className="mb-2.5 h-5 w-16 animate-pulse rounded bg-raised" />
            <div className="h-10 w-full animate-pulse rounded-xl bg-raised" />
          </div>
        </div>
      ))}
    </div>
  );
}
