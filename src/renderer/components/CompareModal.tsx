import { motion } from 'framer-motion'
import type { GitHubProject } from '../types'

interface Props {
  projects: GitHubProject[]
  open: boolean
  onClose: () => void
}

function fmt(n: number): string {
  if (n >= 10000) return `${(n / 1000).toFixed(1)}k`
  return String(n)
}

const HEADERS = ['项目名', '描述', '语言', '⭐总数', '本周⭐', '月⭐', '复刻数', '增长率', 'URL']
const FIELDS: { key: keyof GitHubProject; label: string }[] = [
  { key: 'name', label: '项目名' },
  { key: 'description', label: '描述' },
  { key: 'language', label: '语言' },
  { key: 'stars', label: '⭐总数' },
  { key: 'starsThisWeek', label: '本周⭐' },
  { key: 'starsThisMonth', label: '月⭐' },
  { key: 'forks', label: '复刻数' },
  { key: 'growthRate', label: '增长率' },
]

function getFieldValue(p: GitHubProject, key: keyof GitHubProject): string | number {
  if (key === 'description') {
    const desc = p.description.length > 40 ? p.description.slice(0, 40) + '...' : p.description
    return desc
  }
  if (key === 'growthRate') return `${p.growthRate.toFixed(1)}%`
  if (key === 'url') return p.url
  return String(p[key] as string | number)
}

function getNumericFields(): (keyof GitHubProject)[] {
  return ['stars', 'starsThisWeek', 'starsThisMonth', 'forks', 'growthRate']
}

function createHighlightSorter(projects: GitHubProject[], key: keyof GitHubProject) {
  const vals = projects.map(p => {
    if (key === 'growthRate') return p.growthRate
    return Number(p[key])
  })
  const max = Math.max(...vals)
  const min = Math.min(...vals)
  return (p: GitHubProject): string | null => {
    const v = key === 'growthRate' ? p.growthRate : Number(p[key])
    if (v === max && max !== min) return 'text-emerald-400 font-bold bg-emerald-500/8'
    if (v === min && max !== min) return 'text-rose-400 font-bold bg-rose-500/8'
    return null
  }
}

export default function CompareModal({ projects, open, onClose }: Props) {
  if (!open) return null

  const numericKeys = getNumericFields()
  const highlightFns = numericKeys.map(k => ({
    key: k,
    getClass: createHighlightSorter(projects, k),
  }))

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />

      <motion.div
        className="relative w-[95vw] max-w-5xl max-h-[85vh] bg-[#0a0c18] border border-white/[0.06] rounded-2xl shadow-2xl overflow-hidden"
        initial={{ scale: 0.92, y: 40 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.92, y: 40 }}
        transition={{ type: 'spring', damping: 28, stiffness: 280 }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/[0.04]">
          <h2 className="text-sm font-display font-bold text-text-primary">项目对比</h2>
          <button onClick={onClose}
            className="w-8 h-8 rounded-lg border border-white/[0.06] flex items-center justify-center
              hover:border-white/[0.15] hover:bg-white/[0.04] transition-all duration-300">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-text-secondary">
              <path strokeLinecap="round" d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Table */}
        <div className="overflow-auto max-h-[calc(85vh-64px)]">
          <table className="w-full text-[11px]">
            <thead>
              <tr className="border-b border-white/[0.04] bg-white/[0.02]">
                {HEADERS.map(h => (
                  <th key={h} className="px-4 py-3 text-left font-semibold text-text-tertiary whitespace-nowrap">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {projects.map(p => (
                <tr key={p.id} className="border-b border-white/[0.02] hover:bg-white/[0.02] transition-colors">
                  <td className="px-4 py-3 font-display font-bold text-text-primary whitespace-nowrap">{p.name}</td>
                  <td className="px-4 py-3 text-text-secondary max-w-[200px] truncate" title={p.description}>
                    {p.description.length > 45 ? p.description.slice(0, 45) + '...' : p.description}
                  </td>
                  <td className="px-4 py-3 text-text-secondary whitespace-nowrap">{p.language}</td>
                  {numericKeys.map(nk => {
                    const hf = highlightFns.find(h => h.key === nk)
                    const cls = hf?.getClass(p) || 'text-text-secondary'
                    const val = nk === 'growthRate' ? `${p.growthRate.toFixed(1)}%` : fmt(Number(p[nk]))
                    return (
                      <td key={nk} className={`px-4 py-3 font-display font-bold tabular-nums whitespace-nowrap ${cls}`}>
                        {val}
                      </td>
                    )
                  })}
                  <td className="px-4 py-3">
                    <a href={p.url} target="_blank" rel="noopener noreferrer"
                      className="text-indigo-400 hover:text-indigo-300 underline underline-offset-2 whitespace-nowrap">
                      GitHub
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Legend */}
        <div className="flex items-center gap-4 px-6 py-3 border-t border-white/[0.04] text-[10px]">
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded bg-emerald-500/20" />
            <span className="text-text-tertiary">最大值</span>
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded bg-rose-500/20" />
            <span className="text-text-tertiary">最小值</span>
          </span>
        </div>
      </motion.div>
    </motion.div>
  )
}
