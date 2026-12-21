export function ProductCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="rounded-xl border border-border-subtle bg-surface p-2 flex flex-col gap-2.5 animate-pulse"
    >
      <div className="aspect-square w-full rounded-lg bg-skeleton" />
      <div className="space-y-2 px-0.5 pb-1">
        <div className="h-3.5 w-11/12 rounded bg-skeleton" />
        <div className="flex items-center justify-between gap-2 pt-0.5">
          <div className="h-4 w-20 rounded bg-skeleton" />
          <div className="h-8 w-9 rounded-full bg-skeleton" />
        </div>
        <div className="h-3 w-2/3 rounded bg-skeleton" />
      </div>
    </div>
  );
}
