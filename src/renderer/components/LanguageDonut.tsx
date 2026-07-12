import { useMemo, useState } from 'react'
import type { GitHubProject } from '../types'

interface LanguageStat {
  language: string
  count: number
  color: string
}

const LANG_COLORS: Record<string, string> = {
  TypeScript: '#3178c6', JavaScript: '#f1e05a', Python: '#3572A5',
  Rust: '#dea584', Go: '#00ADD8', 'C#': '#178600', 'C++': '#f34b7d',
  Swift: '#f05138', Kotlin: '#A97BFF', Java: '#b07219',
  Ruby: '#701516', PHP: '#4F5D95', Dart: '#00B4AB',
  Scala: '#DC322F', Lua: '#000080', Shell: '#89e051',
  HTML: '#e34c26', CSS: '#563d7c', Vue: '#4fc08d',
}

const FALLBACK_COLORS = [
  '#6b7280', '#94a3b8', '#64748b', '#475569', '#334155',
]

export default function LanguageDonut({ projects }: { projects: GitHubProject[] }) {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null)

  const stats = useMemo<LanguageStat[]>(() => {
    const map: Record<string, number> = {}
    projects.forEach(p => {
      map[p.language] = (map[p.language] || 0) + 1
    })
    return Object.entries(map)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([lang, count]) => ({
        language: lang,
        count,
        color: LANG_COLORS[lang] || FALLBACK_COLORS[Object.keys(map).length % FALLBACK_COLORS.length],
      }))
  }, [projects])

  const total = stats.reduce((s, x) => s + x.count, 0)

  // Build SVG arc segments
  const cx = 44, cy = 44, r = 36, strokeW = 12
  const circumference = 2 * Math.PI * r
  let cumulativeAngle = -Math.PI / 2 // start from top

  return (
    <div className="relative flex items-center gap-3 shrink-0">
      <svg width="88" height="88" viewBox="0 0 88 88" className="shrink-0">
        <circle cx={cx} cy={cy} r={r} fill="none" stroke="rgba(255,255,255,0.03)" strokeWidth={strokeW} />

        {stats.map((item, i) => {
          const ratio = item.count / total
          const arcLen = ratio * circumference
          const startAngle = cumulativeAngle
          const endAngle = startAngle + (2 * Math.PI * ratio)
          const largeArc = ratio > 0.5 ? 1 : 0

          const x1 = cx + r * Math.cos(startAngle)
          const y1 = cy + r * Math.sin(startAngle)
          const x2 = cx + r * Math.cos(endAngle)
          const y2 = cy + r * Math.sin(endAngle)

          cumulativeAngle = endAngle

          return (
            <path
              key={item.language}
              d={`M ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2}`}
              fill="none"
              stroke={item.color}
              strokeWidth={strokeW}
              strokeLinecap="butt"
              className="transition-all duration-300 cursor-pointer"
              style={{
                opacity: hoverIdx === null || hoverIdx === i ? 1 : 0.35,
                transform: hoverIdx === i ? 'scale(1.02)' : 'scale(1)',
                transformOrigin: '44px 44px',
              }}
              onMouseEnter={() => setHoverIdx(i)}
              onMouseLeave={() => setHoverIdx(null)}
            />
          )
        })}

        {/* Center text */}
        <text x={cx} y={cy - 4} textAnchor="middle" fill="#f1f1f7" fontSize="9" fontWeight="700" fontFamily="Inter Tight, sans-serif">
          {stats.length}
        </text>
        <text x={cx} y={cy + 8} textAnchor="middle" fill="#5c5c78" fontSize="7" fontFamily="Inter, sans-serif">
          语言
        </text>
      </svg>

      {/* Hover tooltip */}
      {hoverIdx !== null && stats[hoverIdx] && (
        <div className="absolute -right-1 top-1/2 -translate-y-1/2 translate-x-full px-2 py-1 rounded-md
          bg-[#111522] border border-white/[0.08] text-[10px] whitespace-nowrap z-10 shadow-lg">
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: stats[hoverIdx].color }} />
            <span className="text-text-secondary">{stats[hoverIdx].language}</span>
            <span className="text-text-tertiary">{stats[hoverIdx].count}</span>
          </span>
        </div>
      )}
    </div>
  )
}
