import { memo, useCallback, useState } from 'react'
import { motion } from 'framer-motion'
import TiltCard from './TiltCard'
import ContextMenu from './ContextMenu'
import { useTranslation } from '../i18n'
import type { GitHubProject } from '../types'

interface Props {
  project: GitHubProject
  index: number
  isBlackHorse: boolean
  isFavorite: boolean
  onToggleFavorite: () => void
  onSelect: (p: GitHubProject) => void
}

function getRankStyle(index: number) {
  if (index === 0) return { bg: 'from-amber-300 to-yellow-400', text: 'text-amber-50', glow: '0 0 20px rgba(251,191,36,0.25)' }
  if (index === 1) return { bg: 'from-slate-300 to-slate-400', text: 'text-slate-50', glow: '0 0 14px rgba(148,163,184,0.18)' }
  if (index === 2) return { bg: 'from-orange-500 to-amber-600', text: 'text-orange-50', glow: '0 0 14px rgba(245,158,11,0.18)' }
  return { bg: 'from-white/5 to-white/10', text: 'text-text-tertiary', glow: 'none' }
}

function formatStar(n: number): string {
  if (n >= 10000) return `${(n / 1000).toFixed(1)}k`
  if (n >= 1000) return `${(n / 1000).toFixed(1)}k`
  return String(n)
}

function formatDate(dateStr: string): string {
  try {
    const d = new Date(dateStr)
    return `${String(d.getMonth() + 1).padStart(2, '0')}/${String(d.getDate()).padStart(2, '0')}`
  } catch { return dateStr }
}

const LANG_COLORS: Record<string, string> = {
  TypeScript: '#3178c6', JavaScript: '#f1e05a', Python: '#3572A5',
  Rust: '#dea584', Go: '#00ADD8', 'C#': '#178600', 'C++': '#f34b7d', Swift: '#f05138',
}

function ProjectCard({ project, index, isBlackHorse, isFavorite, onToggleFavorite, onSelect }: Props) {
  const { t, lang } = useTranslation()
  const [ctxMenu, setCtxMenu] = useState<{ x: number; y: number } | null>(null)
  const [copyTooltip, setCopyTooltip] = useState(false)

  const rank = index + 1
  const r = getRankStyle(index)

  const handleClick = useCallback(() => onSelect(project), [project, onSelect])

  const handleContextMenu = useCallback((e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setCtxMenu({ x: e.clientX, y: e.clientY })
  }, [])

  const handleCopyRepoUrl = useCallback(async () => {
    const cloneUrl = `git clone ${project.url}.git`
    try {
      await navigator.clipboard.writeText(cloneUrl)
    } catch {
      const ta = document.createElement('textarea')
      ta.value = cloneUrl
      ta.style.position = 'fixed'; ta.style.opacity = '0'
      document.body.appendChild(ta)
      ta.select(); document.execCommand('copy')
      document.body.removeChild(ta)
    }
    setCopyTooltip(true)
    setTimeout(() => setCopyTooltip(false), 2000)
  }, [project.url])

  const ctxMenuItems = [
    {
      label: t('contextMenu.copyUrl'),
      icon: '📋',
      onClick: handleCopyRepoUrl,
    },
    {
      label: t('contextMenu.openGitHub'),
      icon: '🔗',
      onClick: () => window.open(project.url, '_blank', 'noopener'),
    },
    {
      label: isFavorite ? t('contextMenu.unfavorite') : t('contextMenu.favorite'),
      icon: '⭐',
      onClick: onToggleFavorite,
    },
    {
      label: t('contextMenu.viewDetail'),
      icon: '📊',
      onClick: handleClick,
    },
  ]

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: index * 0.04, duration: 0.45, ease: 'easeOut' }}
        onContextMenu={handleContextMenu}
      >
        <TiltCard tiltMax={6}>
          <div
            onClick={handleClick}
            className={`group relative flex items-stretch gap-4 p-4
            bg-card-glass border border-white/[0.05] rounded-xl backdrop-blur-md
            hover:border-indigo-500/30 hover:shadow-lg hover:shadow-indigo-500/5
            transition-all duration-300 cursor-pointer
            ${isBlackHorse ? 'black-horse-card' : ''}
            ${index < 3 ? `card-top3-${rank}` : ''}`}>
            {/* 黑马标记 */}
            {isBlackHorse && (
              <div className="absolute left-0 top-0 bottom-0 w-0.5 bg-gradient-to-b from-amber-400 to-orange-500 rounded-l-xl black-horse-pulse" />
            )}

            {/* 收藏星标按钮 */}
            <button
              onClick={e => { e.stopPropagation(); onToggleFavorite() }}
              className="absolute top-2 right-2 w-6 h-6 flex items-center justify-center rounded-md
                transition-all duration-200 z-10
                hover:bg-amber-500/10"
              title={isFavorite ? t('favorite.remove') : t('favorite.add')}
            >
              <svg width="14" height="14" viewBox="0 0 24 24"
                fill={isFavorite ? '#f59e0b' : 'none'}
                stroke={isFavorite ? '#f59e0b' : 'currentColor'}
                strokeWidth="1.5"
                className={isFavorite ? 'text-amber-400' : 'text-text-tertiary/30 group-hover:text-text-tertiary/60 transition-colors'}>
                <path strokeLinecap="round" d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
              </svg>
            </button>

            {/* 左侧排名 */}
            <div
              className={`shrink-0 flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-br ${r.bg} border border-white/10`}
              style={{ boxShadow: r.glow }}>
              <span className={`text-lg font-display font-black tracking-tighter ${r.text}`}>
                #{rank}
              </span>
            </div>

            {/* 中间主体 */}
            <div className="flex-1 min-w-0 flex flex-col justify-center gap-1.5">
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-text-primary truncate group-hover:text-indigo-400 transition-colors duration-300">
                  {project.name}
                </h3>
                <span className="text-[10px] text-text-tertiary/60 shrink-0">{project.owner}</span>
                {isBlackHorse && (
                  <span className="shrink-0 text-[10px] px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20">
                    🐴 {t('blackHorse.tag')}
                  </span>
                )}
              </div>

              {project.topics.length > 0 && (
                <div className="flex gap-1.5 flex-wrap">
                  {project.topics.slice(0, 2).map(topic => (
                    <span key={topic} className="text-[10px] px-2 py-0.5 rounded-md bg-indigo-500/8 text-indigo-400 border border-indigo-500/10">
                      {topic}
                    </span>
                  ))}
                </div>
              )}

              <p className="text-[11px] text-text-secondary/70 leading-relaxed line-clamp-1">
                {lang === 'zh' && project.description_zh ? project.description_zh : project.description}
              </p>

              <div className="flex items-center gap-3 text-[10px] text-text-tertiary/50">
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: LANG_COLORS[project.language] || '#6b7280' }} />
                  {project.language}
                </span>
                <span className="opacity-30">|</span>
                <span>{formatDate(project.createdAt)}</span>
              </div>
            </div>

            {/* 右侧热度 */}
            <div className="shrink-0 flex flex-col items-end justify-center gap-1.5 min-w-[85px]">
              <span className={`text-sm font-display font-bold tabular-nums ${project.starsToday > 0 ? 'text-emerald-400' : 'text-text-tertiary'}`}>
                +{formatStar(project.starsToday)}
              </span>
              <span className="text-lg font-display font-bold text-text-primary tabular-nums leading-none">
                {formatStar(project.stars)}
              </span>
              <span className={`text-[11px] font-display font-bold tabular-nums ${isBlackHorse ? 'text-amber-400' : 'text-text-tertiary/60'}`}>
                {project.growthRate > 0 ? '↑' : ''}{project.growthRate.toFixed(1)}%
              </span>
            </div>

            {/* 底部快捷操作栏 */}
            <div className="absolute bottom-2 right-2 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
              {/* 复制仓库地址 */}
              <button
                onClick={e => { e.stopPropagation(); handleCopyRepoUrl() }}
                className="h-6 px-2 rounded text-[10px] flex items-center gap-1
                  bg-white/[0.04] border border-white/[0.06] text-text-tertiary
                  hover:bg-white/[0.08] hover:text-text-secondary transition-all duration-200"
                title={t('copy.repoUrl')}
              >
                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="9" y="9" width="13" height="13" rx="2"/><path strokeLinecap="round" d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/>
                </svg>
              </button>
              {/* 外链 */}
              <a
                href={project.url} target="_blank" rel="noopener noreferrer"
                onClick={e => e.stopPropagation()}
                className="h-6 px-2 rounded text-[10px] flex items-center gap-1
                  bg-white/[0.04] border border-white/[0.06] text-text-tertiary
                  hover:bg-white/[0.08] hover:text-text-secondary transition-all duration-200"
              >
                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6M15 3h6v6M10 14L21 3"/>
                </svg>
              </a>
            </div>

            {/* 复制成功 tooltip */}
            {copyTooltip && (
              <div className="absolute bottom-10 right-2 px-2.5 py-1 rounded-md bg-emerald-500 text-white text-[10px] font-medium shadow-lg z-20 animate-scale-in">
                {t('copy.copied')}
              </div>
            )}
          </div>
        </TiltCard>
      </motion.div>

      {/* 右键上下文菜单 */}
      {ctxMenu && (
        <ContextMenu
          x={ctxMenu.x}
          y={ctxMenu.y}
          items={ctxMenuItems}
          onClose={() => setCtxMenu(null)}
        />
      )}
    </>
  )
}

export default memo(ProjectCard, (prev, next) =>
  prev.project.id === next.project.id &&
  prev.index === next.index &&
  prev.isBlackHorse === next.isBlackHorse &&
  prev.isFavorite === next.isFavorite
)
