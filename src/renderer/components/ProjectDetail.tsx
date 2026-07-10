import { useEffect } from 'react'
import { motion } from 'framer-motion'
import type { GitHubProject } from '../types'
import type { SoundType } from '../hooks/useSound'

interface Props {
  project: GitHubProject
  onClose: () => void
  sound: { play: (t: SoundType) => void }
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

export default function ProjectDetail({ project, onClose, sound }: Props) {
  useEffect(() => {
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = '' }
  }, [])

  const shareText = `Check out ${project.fullName} on GitHub: ${project.url}`

  const handleShare = () => {
    sound.play('confirm')
    navigator.clipboard?.writeText(project.url).catch(() => {})
  }

  return (
    <motion.div className="fixed inset-0 z-50 flex justify-end"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />

      <motion.div
        className="relative w-full max-w-xl h-full bg-bg-base border-l border-border-card overflow-y-auto shadow-2xl"
        initial={{ x: 400, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        exit={{ x: 400, opacity: 0 }}
        transition={{ type: 'spring', damping: 30, stiffness: 300 }}
      >
        <button onClick={onClose}
          className="absolute top-4 right-4 z-10 w-8 h-8 rounded-lg border border-border-card flex items-center justify-center
            hover:border-border-hover hover:bg-bg-hover transition-all duration-300">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-text-secondary">
            <path strokeLinecap="round" d="M18 6L6 18M6 6l12 12" />
          </svg>
        </button>

        <div className="px-6 pt-8 pb-10">
          {/* 标题区域 */}
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-brand-500 to-accent-violet flex items-center justify-center text-lg font-bold text-white shadow-lg shadow-brand-500/20">
              {project.name[0]}
            </div>
            <div>
              <h2 className="text-xl font-display font-bold text-text-primary">{project.name}</h2>
              <span className="text-[11px] text-text-tertiary">{project.owner}</span>
            </div>
          </div>

          {/* 描述 */}
          <p className="text-sm text-text-secondary leading-relaxed mb-6">{project.description}</p>

          {/* Star 趋势 */}
          <div className="grid grid-cols-4 gap-3 mb-6">
            {[
              { label: '总 Star', value: project.stars, color: 'text-text-primary' },
              { label: '今日新增', value: project.starsToday, color: 'text-accent-emerald' },
              { label: '本周新增', value: project.starsThisWeek, color: 'text-accent-cyan' },
              { label: '本月新增', value: project.starsThisMonth, color: 'text-accent-violet' },
            ].map(item => (
              <div key={item.label} className="p-3 rounded-lg bg-bg-card border border-border-card text-center">
                <div className={`text-lg font-display font-bold ${item.color}`}>{formatStar(item.value)}</div>
                <div className="text-[10px] text-text-tertiary mt-0.5">{item.label}</div>
              </div>
            ))}
          </div>

          {/* Topics 标签 */}
          <section className="mb-6">
            <h3 className="text-xs font-semibold text-text-secondary uppercase tracking-wider mb-3">Topics</h3>
            <div className="flex flex-wrap gap-2">
              {project.topics.map(t => (
                <span key={t} className="text-[11px] px-2.5 py-1 rounded-lg bg-brand-500/8 text-brand-400 border border-brand-500/10">
                  {t}
                </span>
              ))}
            </div>
          </section>

          {/* 元信息 */}
          <section className="mb-6">
            <h3 className="text-xs font-semibold text-text-secondary uppercase tracking-wider mb-3">项目信息</h3>
            <div className="grid grid-cols-2 gap-3 text-[11px]">
              {[
                { label: '编程语言', value: project.language },
                { label: 'Forks', value: formatStar(project.forks) },
                { label: '创建时间', value: formatDate(project.createdAt) },
                { label: '排序维度', value: project.rank === 'daily' ? '每日' : project.rank === 'weekly' ? '每周' : '每月' },
              ].map(({ label, value }) => (
                <div key={label} className="flex justify-between py-2 border-b border-border-subtle">
                  <span className="text-text-tertiary">{label}</span>
                  <span className="text-text-secondary">{value}</span>
                </div>
              ))}
            </div>
          </section>

          {/* 操作按钮 */}
          <div className="flex gap-3 mt-8">
            <a href={project.url} target="_blank" rel="noopener noreferrer"
              onClick={() => sound.play('confirm')}
              className="flex-1 h-10 rounded-lg bg-brand-500 hover:bg-brand-600 text-white text-sm font-medium
                flex items-center justify-center gap-2 transition-all duration-300">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" /></svg>
              在 GitHub 打开
            </a>
            <button onClick={handleShare}
              className="flex-1 h-10 rounded-lg border border-border-card hover:border-border-active bg-transparent text-text-secondary
                text-sm font-medium flex items-center justify-center gap-2 transition-all duration-300">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" />
                <path strokeLinecap="round" d="M8.59 13.51l6.83 3.98M15.41 6.51l-6.82 3.98" />
              </svg>
              复制链接
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}
