export function ProductSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white">
      <div className="relative aspect-[3/4] overflow-hidden bg-gray-100">
        <div className="h-full w-full animate-pulse bg-gradient-to-br from-gray-200 to-gray-100" />
      </div>
      <div className="p-3 sm:p-4">
        <div className="h-2 w-14 animate-pulse rounded-full bg-gray-200" />
        <div className="mt-2 h-5 w-3/4 animate-pulse rounded-full bg-gray-200" />
        <div className="mt-2 flex gap-1">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-2.5 w-2.5 animate-pulse rounded-full bg-gray-200" />
          ))}
        </div>
        <div className="mt-3 flex items-center justify-between gap-2 border-t border-gray-100 pt-3">
          <div className="h-4 w-20 animate-pulse rounded-full bg-gray-200" />
          <div className="h-2.5 w-16 animate-pulse rounded-full bg-gray-200" />
        </div>
      </div>
    </div>
  );
}
