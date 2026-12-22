export default function Loading() {
  return (
    <div className="container-page py-8" role="status" aria-live="polite">
      <span className="sr-only">Loading…</span>
      <div className="h-9 w-64 animate-pulse rounded-lg bg-earth-100" />
      <div className="mt-6 h-40 animate-pulse rounded-2xl bg-earth-100" />
      <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => <div key={i} className="aspect-[3/4] animate-pulse rounded-2xl bg-earth-100" />)}
      </div>
    </div>
  );
}
