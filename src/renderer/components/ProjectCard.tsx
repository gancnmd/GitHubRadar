import { memo, useCallback } from 'react'
import { motion } from 'framer-motion'
import type { GitHubProject } from '../types'

interface Props {
  project: GitHubProject
  index: number
  onSelect: (p: GitHubProject) => void
  onHover: () => void
}

function getRankStyle(index: number) {
  if (index === 0) return {
    bg: 'bg-gradient-to-br from-amber-400 to-yellow-500',
    text: 'text-amber-100',
    glow: 'shadow-lg shadow-amber-500/20',
    border: 'border-amber-500/30',
  }
  if (index === 1) return {
    bg: 'bg-gradient-to-br from-slate-300 to-slate-400',
    text: 'text-slate-100',
    glow: 'shadow-lg shadow-slate-400/15',
    border: 'border-slate-400/25',
  }
  if (index === 2) return {
    bg: 'bg-gradient-to-br from-orange-600 to-amber-700',
    text: 'text-orange-100',
    glow: 'shadow-lg shadow-orange-600/15',
    border: 'border-orange-600/25',
  }
  return {
    bg: 'bg-white/5',
    text: 'text-text-tertiary',
    glow: '',
    border: 'border-white/5',
  }
}

function formatStar(n: number): string {
  if (n >= 10000) return `${(n / 1000).toFixed(1)}k`
  if (n >= 1000) return `${(n / 1000).toFixed(1)}k`
  return String(n)
}

function formatDate(dateStr: string): string {
  try {
    const d = new Date(dateStr)
    return `${d.getFullYear()}/${String(d.getMonth() + 1).padStart(2, '0')}/${String(d.getDate()).padStart(2, '0')}`
  } catch { return dateStr }
}

const LANGUAGE_COLORS: Record<string, string> = {
  TypeScript: '#3178c6',
  JavaScript: '#f1e05a',
  Python: '#3572A5',
  Rust: '#dea584',
  Go: '#00ADD8',
  'C#': '#178600',
}

function ProjectCard({ project, index, onSelect, onHover }: Props) {
  const rank = index + 1
  const r = getRankStyle(index)

  const handleClick = useCallback(() => onSelect(project), [project, onSelect])

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.03, duration: 0.4, ease: 'easeOut' }}
    >
      <div
        onMouseEnter={onHover}
        onClick={handleClick}
        className={`group relative flex items-stretch gap-4 p-4 rounded-xl cursor-pointer
          bg-bg-card border border-border-card
          hover:border-border-active hover:-translate-y-0.5
          transition-all duration-300 ${index < 3 ? 'card-top3' : ''}`}
      >
        {/* 左侧排名数字 */}
        <div className={`shrink-0 flex items-center justify-center w-12 h-12 rounded-xl ${r.bg} ${r.glow} border ${r.border}`}>
          <span className={`text-lg font-display font-bold ${r.text}`}>
            #{rank}
          </span>
        </div>

        {/* 中间主体 */}
        <div className="flex-1 min-w-0 flex flex-col justify-center gap-1.5">
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-semibold text-text-primary truncate group-hover:text-brand-400 transition-colors duration-300">
              {project.name}
            </h3>
            <span className="text-[11px] text-text-tertiary shrink-0">{project.owner}</span>
          </div>

          {/* AI 分类标签 */}
          {project.topics.length > 0 && (
            <div className="flex gap-1.5 flex-wrap">
              {project.topics.slice(0, 2).map(topic => (
                <span key={topic}
                  className="text-[10px] px-2 py-0.5 rounded-md bg-brand-500/8 text-brand-400 border border-brand-500/10">
                  {topic}
                </span>
              ))}
            </div>
          )}

          {/* 简介 */}
          <p className="text-[11px] text-text-secondary leading-relaxed line-clamp-1">
            {project.description}
          </p>

          {/* 底部行 */}
          <div className="flex items-center gap-3 text-[10px] text-text-tertiary">
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: LANGUAGE_COLORS[project.language] || '#6b7280' }} />
              {project.language}
            </span>
            <span className="text-text-disabled">|</span>
            <span>{formatDate(project.createdAt)}</span>
          </div>
        </div>

        {/* 右侧热度数据 */}
        <div className="shrink-0 flex flex-col items-end justify-center gap-1 min-w-[80px]">
          {project.starsToday > 0 && (
            <span className="text-xs font-semibold text-accent-emerald flex items-center gap-0.5">
              +{formatStar(project.starsToday)}
              <span className="text-[9px] font-normal text-accent-emerald/60">today</span>
            </span>
          )}
          <span className="text-lg font-display font-bold text-text-primary">
            {formatStar(project.stars)}
          </span>
          <span className="text-[9px] text-text-tertiary -mt-1">stars</span>
        </div>
      </div>
    </motion.div>
  )
}

export default memo(ProjectCard)
