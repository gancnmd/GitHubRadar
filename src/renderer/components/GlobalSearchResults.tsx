import { motion } from 'framer-motion'
import type { GlobalSearchResult } from '../types'

interface Props {
  results: GlobalSearchResult[]
  loading: boolean
  query: string
}

function fmt(n: number): string {
  if (n >= 10000) return `${(n / 1000).toFixed(1)}k`
  if (n >= 1000) return `${(n / 1000).toFixed(1)}k`
  return String(n)
}

function SkeletonLine() {
  return (
    <div className="relative overflow-hidden p-4 bg-card-glass border border-white/[0.05] rounded-xl">
      <div className="flex items-stretch gap-4">
        <div className="shrink-0 w-10 h-10 rounded-lg bg-white/[0.04] animate-pulse" />
        <div className="flex-1 min-w-0 flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <div className="h-4 w-36 bg-white/[0.04] rounded animate-pulse" />
            <div className="h-3 w-16 bg-white/[0.02] rounded animate-pulse" />
          </div>
          <div className="h-3 w-56 bg-white/[0.02] rounded animate-pulse" />
          <div className="flex items-center gap-3">
            <div className="h-3 w-14 bg-white/[0.02] rounded animate-pulse" />
            <div className="h-3 w-14 bg-white/[0.02] rounded animate-pulse" />
            <div className="h-3 w-12 bg-white/[0.02] rounded animate-pulse" />
          </div>
        </div>
      </div>
      <div className="absolute inset-0 -translate-x-full animate-[shimmer_2s_infinite]"
        style={{ background: 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.02) 50%, transparent 100%)' }} />
    </div>
  )
}

export default function GlobalSearchResults({ results, loading, query }: Props) {
  if (loading) {
    return (
      <div className="space-y-3">
        <div className="flex items-center gap-2 pb-1">
          <span className="text-[10px] px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
            GitHub
          </span>
          <span className="text-[11px] text-text-tertiary">搜索中...</span>
        </div>
        {Array.from({ length: 6 }).map((_, i) => (
          <SkeletonLine key={i} />
        ))}
      </div>
    )
  }

  if (results.length === 0 && query) {
    return (
      <div className="space-y-3">
        <div className="flex items-center gap-2 pb-1">
          <span className="text-[10px] px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
            GitHub
          </span>
          <span className="text-[11px] text-text-tertiary">"{query}" 无结果</span>
        </div>
      </div>
    )
  }

  if (results.length === 0) return null

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 pb-1">
        <span className="text-[10px] px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
          GitHub
        </span>
        <span className="text-[11px] text-text-tertiary">全局搜索 "{query}" — {results.length} 结果</span>
      </div>
      {results.map((r, i) => (
        <motion.a
          key={r.id}
          href={r.url}
          target="_blank"
          rel="noopener noreferrer"
          className="block"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.05, duration: 0.3 }}
        >
          <div className="p-4 bg-card-glass border border-white/[0.05] rounded-xl
            hover:border-cyan-500/25 hover:shadow-lg hover:shadow-cyan-500/5
            transition-all duration-300 group">
            <div className="flex items-start gap-3">
              <div className="shrink-0 w-10 h-10 rounded-lg bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-sm font-bold text-cyan-400">
                {r.name[0]}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-bold text-text-primary truncate group-hover:text-cyan-400 transition-colors">
                    {r.name}
                  </h3>
                  <span className="text-[10px] text-text-tertiary/60 shrink-0">{r.owner}</span>
                </div>
                {r.description && (
                  <p className="text-[11px] text-text-secondary/70 mt-1 line-clamp-1">{r.description}</p>
                )}
                <div className="flex items-center gap-3 mt-2 text-[10px] text-text-tertiary/50">
                  <span className="flex items-center gap-1">
                    <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor" className="opacity-50"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
                    {fmt(r.stars)}
                  </span>
                  <span className="flex items-center gap-1">
                    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="opacity-50"><path strokeLinecap="round" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z"/></svg>
                    {fmt(r.forks)}
                  </span>
                  {r.language && (
                    <span className="flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                      {r.language}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </motion.a>
      ))}
    </div>
  )
}
