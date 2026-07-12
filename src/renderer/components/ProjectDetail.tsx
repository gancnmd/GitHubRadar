import { useEffect } from 'react'
import { motion } from 'framer-motion'
import { useTranslation } from '../i18n'
import SparklineChart from './SparklineChart'
import type { GitHubProject } from '../types'
import type { SoundType } from '../hooks/useSound'

interface Props {
  project: GitHubProject
  onClose: () => void
  isBlackHorse: boolean
  isFavorite: boolean
  onToggleFavorite: () => void
  sound: { play: (t: SoundType) => void }
}

function fmt(n: number): string {
  if (n >= 10000) return `${(n / 1000).toFixed(1)}k`
  if (n >= 1000) return `${(n / 1000).toFixed(1)}k`
  return String(n)
}

function fmtDate(s: string): string {
  try { const d = new Date(s); return `${d.getFullYear()}/${String(d.getMonth()+1).padStart(2,'0')}/${String(d.getDate()).padStart(2,'0')}` }
  catch { return s }
}

function StarBar({ label, value, maxVal, color }: { label: string; value: number; maxVal: number; color: string }) {
  const pct = maxVal > 0 ? Math.min((value / maxVal) * 100, 100) : 0
  return (
    <div className="flex items-center gap-2">
      <span className="text-[10px] text-text-tertiary w-14 shrink-0">{label}</span>
      <div className="flex-1 h-3 rounded-full bg-white/[0.04] overflow-hidden">
        <div className="h-full rounded-full transition-all duration-700 ease-out"
          style={{ width: `${pct}%`, backgroundColor: color }} />
      </div>
      <span className="text-[11px] font-display font-bold tabular-nums w-14 text-right" style={{ color }}>
        {fmt(value)}
      </span>
    </div>
  )
}

export default function ProjectDetail({ project, onClose, isBlackHorse, isFavorite, onToggleFavorite, sound }: Props) {
  const { t, lang } = useTranslation()

  useEffect(() => {
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = '' }
  }, [])

  const maxVal = Math.max(project.starsToday, project.starsThisWeek, project.starsThisMonth, 1)

  return (
    <motion.div className="fixed inset-0 z-50 flex justify-end"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />

      <motion.div
        className="relative w-full max-w-xl h-full bg-[#0a0c18] border-l border-white/[0.05] overflow-y-auto shadow-2xl"
        initial={{ x: 400 }} animate={{ x: 0 }} exit={{ x: 400 }}
        transition={{ type: 'spring', damping: 28, stiffness: 280 }}>
        <button onClick={onClose}
          className="absolute top-4 right-4 z-10 w-8 h-8 rounded-lg border border-white/[0.06] flex items-center justify-center
            hover:border-white/[0.15] hover:bg-white/[0.04] transition-all duration-300">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-text-secondary">
            <path strokeLinecap="round" d="M18 6L6 18M6 6l12 12" />
          </svg>
        </button>

        <div className="px-6 pt-8 pb-10">
          {/* Header */}
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-500 flex items-center justify-center text-lg font-bold text-white shadow-lg shadow-indigo-500/20">
              {project.name[0]}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-display font-bold text-text-primary truncate">{project.name}</h2>
                {isBlackHorse && (
                  <span className="shrink-0 text-[10px] px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20">
                    🐴 {t('blackHorse.tag')}
                  </span>
                )}
              </div>
              <span className="text-[11px] text-text-tertiary">{project.fullName}</span>
            </div>
          </div>

          {/* 描述 */}
          <p className="text-sm text-text-secondary leading-relaxed mb-6">
            {lang === 'zh' && project.description_zh ? project.description_zh : project.description}
          </p>

          {/* Star 趋势柱状图 */}
          <section className="mb-6">
            <h3 className="text-[10px] font-semibold text-text-tertiary uppercase tracking-widest mb-3">{t('detail.trendTitle')}</h3>
            <div className="space-y-2 p-3 rounded-xl bg-white/[0.02] border border-white/[0.04]">
              <StarBar label={t('detail.todayNew')} value={project.starsToday} maxVal={maxVal} color="#34d399" />
              <StarBar label={t('detail.weekNew')} value={project.starsThisWeek} maxVal={maxVal} color="#22d3ee" />
              <StarBar label={t('detail.monthNew')} value={project.starsThisMonth} maxVal={maxVal} color="#a78bfa" />
            </div>

            {/* Star 增长迷你折线图 */}
            <SparklineChart
              starsToday={project.starsToday}
              starsThisWeek={project.starsThisWeek}
              starsThisMonth={project.starsThisMonth}
            />
          </section>

          {/* 四维热度 */}
          <section className="mb-6">
            <h3 className="text-[10px] font-semibold text-text-tertiary uppercase tracking-widest mb-3">{t('detail.heatData')}</h3>
            <div className="grid grid-cols-4 gap-2">
              {[
                { l: t('detail.totalStars'), v: project.stars, c: '#f1f1f7' },
                { l: t('detail.today'), v: project.starsToday, c: '#34d399' },
                { l: t('detail.thisWeek'), v: project.starsThisWeek, c: '#22d3ee' },
                { l: t('detail.thisMonth'), v: project.starsThisMonth, c: '#a78bfa' },
              ].map(x => (
                <div key={x.l} className="p-2.5 rounded-lg bg-white/[0.02] border border-white/[0.04] text-center">
                  <div className="text-sm font-display font-bold tabular-nums leading-none" style={{ color: x.c }}>{fmt(x.v)}</div>
                  <div className="text-[10px] text-text-tertiary mt-1">{x.l}</div>
                </div>
              ))}
            </div>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <div className="p-2.5 rounded-lg bg-white/[0.02] border border-white/[0.04] text-center">
                <div className={`text-sm font-display font-bold tabular-nums leading-none ${isBlackHorse ? 'text-amber-400' : 'text-text-secondary'}`}>
                  {project.growthRate > 0 ? '↑' : ''}{project.growthRate.toFixed(1)}%
                </div>
                <div className="text-[10px] text-text-tertiary mt-1">{t('detail.growthRate')}</div>
              </div>
              <div className="p-2.5 rounded-lg bg-white/[0.02] border border-white/[0.04] text-center">
                <div className="text-sm font-display font-bold tabular-nums text-text-secondary leading-none">{fmt(project.forks)}</div>
                <div className="text-[10px] text-text-tertiary mt-1">{t('detail.forks')}</div>
              </div>
            </div>
          </section>

          {/* Topics */}
          <section className="mb-6">
            <h3 className="text-[10px] font-semibold text-text-tertiary uppercase tracking-widest mb-3">{t('detail.topics')}</h3>
            <div className="flex flex-wrap gap-1.5">
              {project.topics.map(topic => (
                <span key={topic} className="text-[10px] px-2.5 py-1 rounded-lg bg-indigo-500/6 text-indigo-300 border border-indigo-500/10">
                  {topic}
                </span>
              ))}
            </div>
          </section>

          {/* Meta */}
          <section className="mb-6">
            <h3 className="text-[10px] font-semibold text-text-tertiary uppercase tracking-widest mb-3">{t('detail.projectInfo')}</h3>
            <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-[11px]">
              {[
                [t('detail.language'), project.language],
                [t('detail.createdAt'), fmtDate(project.createdAt)],
                [t('detail.rankDim'), project.rank === 'daily' ? t('detail.rankDaily') : project.rank === 'weekly' ? t('detail.rankWeekly') : t('detail.rankMonthly')],
                [t('detail.owner'), project.owner],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between py-1.5 border-b border-white/[0.03]">
                  <span className="text-text-tertiary">{k}</span>
                  <span className="text-text-secondary">{v}</span>
                </div>
              ))}
            </div>
          </section>

          {/* Actions */}
          <div className="flex gap-3 mt-8">
            <a href={project.url} target="_blank" rel="noopener noreferrer"
              onClick={() => sound.play('confirm')}
              className="flex-1 h-10 rounded-lg bg-indigo-500 hover:bg-indigo-600 text-white text-sm font-medium
                flex items-center justify-center gap-2 transition-all duration-300">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"/></svg>
              {t('detail.openGitHub')}
            </a>
            <button
              onClick={() => { sound.play('confirm'); navigator.clipboard?.writeText(project.url).catch(() => {}) }}
              className="flex-1 h-10 rounded-lg border border-white/[0.06] hover:border-white/[0.15] bg-transparent
                text-text-secondary text-sm font-medium flex items-center justify-center gap-2 transition-all duration-300">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/>
                <path strokeLinecap="round" d="M8.59 13.51l6.83 3.98M15.41 6.51l-6.82 3.98"/>
              </svg>
              {t('detail.copyLink')}
            </button>
            <button onClick={() => { onToggleFavorite(); sound.play('confirm') }}
              className={`w-10 h-10 rounded-lg border flex items-center justify-center transition-all duration-300
                ${isFavorite ? 'border-amber-500/25 bg-amber-500/10' : 'border-white/[0.06] hover:border-white/[0.15]'}`}
              title={isFavorite ? t('favorite.remove') : t('favorite.add')}>
              <svg width="16" height="16" viewBox="0 0 24 24"
                fill={isFavorite ? '#f59e0b' : 'none'}
                stroke={isFavorite ? '#f59e0b' : 'currentColor'}
                strokeWidth={isFavorite ? '1.5' : '2'}
                className={isFavorite ? '' : 'text-text-tertiary'}>
                <path strokeLinecap="round" d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
              </svg>
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}
