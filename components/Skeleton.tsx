export function SkeletonBox({ className = "" }: { className?: string }) {
  return (
    <div className={`rounded-lg bg-white/5 animate-pulse ${className}`} />
  );
}

export function WeatherSkeleton() {
  return (
    <div className="rounded-2xl bg-gradient-to-br from-blue-600/10 to-violet-600/10 border border-blue-500/20 p-6">
      <div className="flex items-start justify-between mb-6">
        <div className="space-y-2">
          <SkeletonBox className="h-7 w-32" />
          <SkeletonBox className="h-4 w-24" />
        </div>
        <SkeletonBox className="h-12 w-12 rounded-full" />
      </div>
      <SkeletonBox className="h-16 w-28 mb-2" />
      <SkeletonBox className="h-4 w-20 mb-6" />
      <div className="grid grid-cols-4 gap-3">
        {[...Array(4)].map((_, i) => (
          <SkeletonBox key={i} className="h-16 rounded-xl" />
        ))}
      </div>
    </div>
  );
}

export function CardSkeleton() {
  return (
    <div className="rounded-2xl bg-white/3 border border-white/10 p-6">
      <SkeletonBox className="h-5 w-32 mb-5" />
      <div className="space-y-3">
        {[...Array(3)].map((_, i) => (
          <SkeletonBox key={i} className="h-14 rounded-xl" />
        ))}
      </div>
    </div>
  );
}
