export default function SkeletonCard() {
  return (
    <div className="relative overflow-hidden p-4 bg-card-glass border border-white/[0.05] rounded-xl animate-pulse">
      <div className="flex items-stretch gap-4">
        {/* Rank */}
        <div className="shrink-0 w-12 h-12 rounded-xl bg-white/[0.04]" />

        {/* Content */}
        <div className="flex-1 min-w-0 flex flex-col gap-2.5">
          <div className="flex items-center gap-2">
            <div className="h-4 w-32 bg-white/[0.04] rounded" />
            <div className="h-3 w-16 bg-white/[0.02] rounded" />
          </div>
          <div className="flex gap-1.5">
            <div className="h-5 w-14 bg-indigo-500/[0.06] rounded-md" />
            <div className="h-5 w-20 bg-indigo-500/[0.06] rounded-md" />
          </div>
          <div className="h-3 w-48 bg-white/[0.02] rounded" />
          <div className="flex items-center gap-2">
            <div className="h-2.5 w-16 bg-white/[0.02] rounded" />
            <div className="h-2.5 w-10 bg-white/[0.02] rounded" />
          </div>
        </div>

        {/* Stats */}
        <div className="shrink-0 flex flex-col items-end gap-1.5 min-w-[85px]">
          <div className="h-4 w-12 bg-white/[0.04] rounded" />
          <div className="h-5 w-14 bg-white/[0.04] rounded" />
          <div className="h-4 w-10 bg-white/[0.02] rounded" />
        </div>
      </div>

      {/* Shimmer overlay */}
      <div className="absolute inset-0 -translate-x-full animate-[shimmer_2s_infinite]"
        style={{
          background: 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.02) 50%, transparent 100%)',
        }}
      />
    </div>
  )
}
