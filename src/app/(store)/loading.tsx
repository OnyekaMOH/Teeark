export default function StoreLoading() {
  return (
    <div className="mx-auto max-w-7xl px-5 py-16 md:px-8" role="status" aria-live="polite">
      <p className="sr-only">Loading</p>
      <div className="h-10 w-64 animate-pulse bg-linen" />
      <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="space-y-3">
            <div className="aspect-[4/5] animate-pulse bg-linen" />
            <div className="h-4 w-3/4 animate-pulse bg-linen" />
            <div className="h-4 w-1/3 animate-pulse bg-linen" />
          </div>
        ))}
      </div>
    </div>
  );
}
