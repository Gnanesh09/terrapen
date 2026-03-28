export function ArticleCardSkeleton() {
  return (
    <div className="bg-white rounded-xl border border-gray-100 p-5 animate-pulse">
      <div className="flex justify-between mb-3">
        <div className="w-16 h-5 bg-gray-200 rounded-full" />
        <div className="w-20 h-4 bg-gray-100 rounded" />
      </div>
      <div className="w-full h-6 bg-gray-200 rounded mb-2" />
      <div className="w-3/4 h-6 bg-gray-200 rounded mb-4" />
      <div className="w-full h-4 bg-gray-100 rounded mb-2" />
      <div className="w-2/3 h-4 bg-gray-100 rounded" />
    </div>
  );
}

export function FeaturedSkeleton() {
  return (
    <div className="bg-gray-200 rounded-2xl min-h-[380px] animate-pulse" />
  );
}
