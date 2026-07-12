import { useState, useMemo, useEffect, useCallback, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import SplashScreen from './components/SplashScreen'
import ParticleBackground from './components/ParticleBackground'
import ProjectCard from './components/ProjectCard'
import ProjectDetail from './components/ProjectDetail'
import { useSound } from './hooks/useSound'
import { useTranslation, type Lang } from './i18n'
import {
  loadProjects, clearCache, extractCategories, extractBlackHorses,
  sortProjects, searchProjects, filterByTopic,
} from './data/data-loader'
import type { GitHubProject, SortKey, CategoryItem, TrendingData, NavMode } from './types'

const SORT_OPTIONS: { key: SortKey; icon: string; i18nKey: string }[] = [
  { key: 'starsToday',     icon: '🔥', i18nKey: 'sort.starsToday' },
  { key: 'stars',           icon: '⭐', i18nKey: 'sort.stars' },
  { key: 'starsThisWeek',   icon: '📈', i18nKey: 'sort.starsThisWeek' },
  { key: 'starsThisMonth',  icon: '🚀', i18nKey: 'sort.starsThisMonth' },
  { key: 'growthRate',     icon: '📊', i18nKey: 'sort.growthRate' },
]

function App() {
  const { t, lang, setLang } = useTranslation()
  const [showSplash, setShowSplash] = useState(false)
  const [appReady, setAppReady] = useState(false)
  const sound = useSound()
  const [soundOn, setSoundOn] = useState(true)

  const [data, setData] = useState<TrendingData | null>(null)
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)

  const [navMode, setNavMode] = useState<NavMode>('all')
  const [activeTopic, setActiveTopic] = useState<string | null>(null)
  const [sortBy, setSortBy] = useState<SortKey>('starsToday')
  const [searchQuery, setSearchQuery] = useState('')
  const [debouncedQuery, setDebouncedQuery] = useState('')
  const [selectedProject, setSelectedProject] = useState<GitHubProject | null>(null)

  // 300ms debounce
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  useEffect(() => {
    debounceRef.current = setTimeout(() => setDebouncedQuery(searchQuery), 300)
    return () => { if (debounceRef.current) clearTimeout(debounceRef.current) }
  }, [searchQuery])

  const fetchData = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) { clearCache(); setRefreshing(true) }
      const result = await loadProjects()
      setData(result)
    } catch (err) { console.error('Failed to load data:', err) }
    finally { setLoading(false); setRefreshing(false) }
  }, [])

  useEffect(() => {
    const visited = localStorage.getItem('opencompass_visited')
    if (!visited) { setShowSplash(true); localStorage.setItem('opencompass_visited', '1') }
    else { setAppReady(true); fetchData() }
  }, [fetchData])

  const handleSplashComplete = useCallback(() => {
    setShowSplash(false); setAppReady(true); fetchData()
  }, [fetchData])

  // 动态分类
  const categories = useMemo<CategoryItem[]>(() => {
    if (!data?.projects) return []
    return extractCategories(data.projects)
  }, [data])

  // 黑马列表
  const blackHorses = useMemo<GitHubProject[]>(() => {
    if (!data?.projects) return []
    return extractBlackHorses(data.projects)
  }, [data])

  const blackHorseIds = useMemo(() => new Set(blackHorses.map(p => p.id)), [blackHorses])

  // 筛选 + 排序（使用 debouncedQuery）
  const filteredProjects = useMemo(() => {
    if (!data?.projects) return []
    let base: GitHubProject[]

    if (navMode === 'blackHorses') {
      base = blackHorses
    } else if (navMode === 'today') {
      base = data.projects.sort((a, b) => b.starsToday - a.starsToday)
    } else if (activeTopic) {
      base = filterByTopic(data.projects, activeTopic)
    } else {
      base = data.projects
    }

    base = searchProjects(base, debouncedQuery)

    if (navMode === 'all' && !activeTopic && !debouncedQuery && sortBy === 'starsToday') {
      return [...base].sort((a, b) => b.starsToday - a.starsToday)
    }
    if (navMode === 'today' && !debouncedQuery && sortBy === 'starsToday') return base

    return sortProjects(base, sortBy)
  }, [data, navMode, activeTopic, blackHorses, debouncedQuery, sortBy])

  // 统计
  const stats = useMemo(() => {
    if (!data?.projects) return { total: 0, languages: 0, blackHorseCount: 0 }
    const langs = new Set(data.projects.map(p => p.language))
    return {
      total: data.totalProjects,
      languages: langs.size,
      blackHorseCount: blackHorses.length,
    }
  }, [data, blackHorses])

  const handleNav = useCallback((mode: NavMode) => {
    setNavMode(mode); setActiveTopic(null); setSortBy('starsToday'); sound.play('click')
  }, [sound])
  const handleTopic = useCallback((topic: string) => {
    setNavMode('all'); setActiveTopic(topic); setSortBy('starsToday'); sound.play('click')
  }, [sound])

  const toggleLang = useCallback(() => {
    setLang(lang === 'zh' ? 'en' : 'zh')
    sound.play('switch')
  }, [lang, setLang, sound])

  // 键盘快捷键
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (showSplash) return
      if (selectedProject) { if (e.key === 'Escape') setSelectedProject(null); return }
      if (e.key === 'r' || e.key === 'R') { fetchData(true); sound.play('whoosh') }
      if (e.key === '/' && !(e.target instanceof HTMLInputElement)) {
        e.preventDefault(); document.getElementById('search-input')?.focus()
      }
      const numMap: Record<string, number> = { '1': 0, '2': 1, '3': 2, '4': 3, '5': 4 }
      if (numMap[e.key] !== undefined) {
        setSortBy(SORT_OPTIONS[numMap[e.key]].key); sound.play('switch')
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [showSplash, selectedProject, fetchData, sound])

  const toggleSound = useCallback(() => { sound.toggle(); setSoundOn(s => !s) }, [sound])

  if (showSplash) return <SplashScreen onComplete={handleSplashComplete} />
  if (!appReady) return null

  return (
    <div className="min-h-screen bg-bg-deep relative">
      <ParticleBackground />

      <div className="relative z-10">
        {/* === Header === */}
        <header className="sticky top-0 z-40 backdrop-blur-xl bg-bg-deep/85 border-b border-white/[0.04]">
          <div className="max-w-[1100px] mx-auto px-6 h-14 flex items-center gap-4">
            {/* Logo */}
            <div className="flex items-center gap-2.5 shrink-0">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-500 flex items-center justify-center">
                <div className="w-3 h-3 border-2 border-white/80 rounded-full relative">
                  <div className="absolute top-1/2 left-1/2 w-1 h-[5px] bg-white/80 -translate-x-1/2 -translate-y-full"/>
                </div>
              </div>
              <div>
                <h1 className="text-sm font-display font-bold tracking-tight leading-none">{t('app.title')}</h1>
                <p className="text-[9px] text-text-tertiary leading-none mt-0.5">{t('app.subtitle')}</p>
              </div>
            </div>

            {/* 统计摘要条 */}
            <div className="flex items-center gap-3 text-[10px] text-text-tertiary shrink-0 px-2">
              <span className="text-text-disabled">|</span>
              <span>
                {t('stats.summary', { total: stats.total, blackHorses: stats.blackHorseCount, languages: stats.languages })}
              </span>
            </div>

            {/* 语言切换 */}
            <button onClick={toggleLang}
              className="shrink-0 h-6.5 px-2.5 rounded-md border text-[10px] font-semibold transition-all duration-300
                bg-indigo-500/10 text-indigo-400 border-indigo-500/25 hover:bg-indigo-500/15"
              title="Switch Language">
              {lang === 'zh' ? 'EN' : '中'}
            </button>

            {/* 刷新 */}
            <button onClick={() => { sound.play('whoosh'); fetchData(true) }}
              disabled={refreshing}
              className={`w-7 h-7 rounded-md border border-white/[0.06] flex items-center justify-center
                hover:border-white/[0.15] transition-all duration-300 shrink-0 ${refreshing ? 'animate-spin-slow' : ''}`}
              title={t('nav.refresh') + ' (R)'}>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-text-secondary">
                <path strokeLinecap="round" d="M23 4v6h-6M1 20v-6h6M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0020.49 15"/>
              </svg>
            </button>

            {/* 搜索 */}
            <div className="flex-1 max-w-sm relative ml-auto">
              <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-3 h-3 text-text-tertiary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeWidth="2" d="M21 21l-4.35-4.35M11 19a8 8 0 100-16 8 8 0 000 16z"/>
              </svg>
              <input id="search-input" type="text" placeholder={t('search.placeholder')} value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full h-8 pl-8 pr-12 bg-white/[0.03] border border-white/[0.05] rounded-lg text-xs
                  text-text-primary placeholder:text-text-tertiary
                  focus:border-indigo-500/30 focus:bg-white/[0.05] outline-none transition-all duration-300"/>
              <kbd className="absolute right-2 top-1/2 -translate-y-1/2 text-[9px] text-text-tertiary bg-white/[0.04] px-1 py-0.5 rounded border border-white/[0.05]">/</kbd>
            </div>

            {/* 音效 */}
            <button onClick={toggleSound}
              className="w-7 h-7 rounded-lg border border-white/[0.06] flex items-center justify-center hover:border-white/[0.15] transition-all duration-300 shrink-0"
              title={soundOn ? t('sound.on') : t('sound.off')}>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke={soundOn ? '#9ca3b0' : '#3a3a50'} strokeWidth="2">
                <path strokeLinecap="round" d="M11 5L6 9H2v6h4l5 4V5z"/>
                {soundOn && <><path strokeLinecap="round" d="M15.54 8.46a5 5 0 010 7.07"/><path strokeLinecap="round" d="M19.07 4.93a10 10 0 010 14.14"/></>}
                {!soundOn && <path strokeLinecap="round" d="M23 9l-6 6M17 9l6 6"/>}
              </svg>
            </button>
          </div>

          {/* === 五大核心分类 + 动态标签 === */}
          <nav className="max-w-[1100px] mx-auto px-6 h-9 flex items-center gap-1 overflow-x-auto scrollbar-none border-t border-white/[0.03]">
            {([
              ['all', 'nav.all'],
              ['today', 'nav.today'],
              ['blackHorses', 'nav.blackHorses'],
            ] as [NavMode, string][]).map(([k, i18k]) => {
              const active = navMode === k && !activeTopic
              const baseCls = 'shrink-0 h-6.5 px-3 rounded-md text-[11px] font-medium transition-all duration-300'
              const isBH = k === 'blackHorses'
              const activeCls = active
                ? (isBH ? 'bg-amber-500/10 text-amber-400 border-amber-500/25'
                       : 'bg-indigo-500/12 text-indigo-400 border border-indigo-500/25')
                : 'text-text-tertiary hover:text-text-secondary border border-transparent hover:border-white/[0.06]'
              return (
                <button key={k} onClick={() => handleNav(k)} className={`${baseCls} ${activeCls}`}>
                  {k === 'today' ? '🔥 ' : k === 'blackHorses' ? '🐴 ' : ''}{t(i18k)}
                  {k === 'blackHorses' && stats.blackHorseCount > 0 && (
                    <span className="ml-0.5 text-[9px] opacity-70">({stats.blackHorseCount})</span>
                  )}
                </button>
              )
            })}
            <span className="text-text-disabled mx-1 opacity-20">|</span>
            {categories.map(cat => {
              const active = activeTopic === cat.key
              return (
                <button key={cat.key} onClick={() => handleTopic(cat.key)}
                  className={`shrink-0 h-6.5 px-2.5 rounded-md text-[11px] font-medium transition-all duration-300
                    ${active ? 'bg-indigo-500/12 text-indigo-400 border border-indigo-500/25'
                      : 'text-text-tertiary hover:text-text-secondary border border-transparent hover:border-white/[0.06]'}`}>
                  {cat.label}
                </button>
              )
            })}
          </nav>

          {/* === 排序切换栏 === */}
          <div className="max-w-[1100px] mx-auto px-6 h-8 flex items-center gap-1 border-t border-white/[0.03] overflow-x-auto scrollbar-none">
            <span className="text-[9px] text-text-tertiary mr-1 shrink-0">{t('nav.sortBy')}</span>
            {SORT_OPTIONS.map((opt, i) => {
              const active = sortBy === opt.key
              return (
                <button key={opt.key} onClick={() => { setSortBy(opt.key); sound.play('switch') }}
                  className={`shrink-0 h-6 px-2.5 rounded text-[10px] font-medium transition-all duration-300
                    ${active ? 'bg-white/[0.06] text-text-primary border border-white/[0.08]'
                      : 'text-text-tertiary hover:text-text-secondary border border-transparent'}`}
                  title={`${t('sort.starsToday')} ${i + 1}`}>
                  <span className="mr-1">{opt.icon}</span>{t(opt.i18nKey)}
                </button>
              )
            })}
          </div>
        </header>

        {/* === 主体内容 === */}
        <main className="max-w-[1100px] mx-auto px-6 py-6">
          {loading ? (
            <div className="flex items-center justify-center py-32">
              <div className="flex flex-col items-center gap-4">
                <div className="w-8 h-8 border-2 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin"/>
                <p className="text-xs text-text-tertiary">{t('loading.text')}</p>
              </div>
            </div>
          ) : filteredProjects.length > 0 ? (
            <div className="space-y-3">
              <div className="flex items-center gap-3 pb-2 animate-fade-in-up">
                <span className="text-[11px] text-text-tertiary">
                  {t('stats.total', { total: filteredProjects.length })}
                </span>
                {navMode === 'blackHorses' && (
                  <span className="text-[10px] px-2 py-0.5 rounded bg-amber-500/8 text-amber-400/80 border border-amber-500/15">
                    🐴 {t('stats.blackHorseTag')}
                  </span>
                )}
                {debouncedQuery && (
                  <span className="text-[11px] text-text-tertiary">{t('stats.searchResult', { query: debouncedQuery })}</span>
                )}
              </div>

              {filteredProjects.map((project, idx) => (
                <ProjectCard
                  key={project.id}
                  project={project}
                  index={idx}
                  isBlackHorse={blackHorseIds.has(project.id)}
                  onSelect={p => { setSelectedProject(p); sound.play('click') }}
                />
              ))}
            </div>
          ) : (
            <motion.div className="flex flex-col items-center justify-center py-20 text-text-tertiary" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <div className="w-16 h-16 rounded-full bg-white/[0.02] border border-white/[0.04] flex items-center justify-center mb-4">
                <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                  <circle cx="11" cy="11" r="8"/><path strokeLinecap="round" d="M21 21l-4.35-4.35"/>
                </svg>
              </div>
              <p className="text-sm">{t('empty.title')}</p>
              <p className="text-xs mt-1">{t('empty.subtitle')}</p>
            </motion.div>
          )}

          {/* === 底部统计 === */}
          <footer className="mt-12 pt-6 border-t border-white/[0.04]">
            <div className="flex items-center justify-center gap-8 text-[11px] text-text-tertiary">
              <span>{t('footer.collected', { total: stats.total })}</span>
              <span>{t('stats.languages', { count: stats.languages })}</span>
              <span>{t('stats.source')}</span>
            </div>
            <div className="text-center mt-3 text-[10px] text-text-disabled">
              {t('footer.shortcuts')}
            </div>
          </footer>
        </main>
      </div>

      {/* === 详情面板 === */}
      <AnimatePresence>
        {selectedProject && (
          <ProjectDetail
            project={selectedProject}
            isBlackHorse={blackHorseIds.has(selectedProject.id)}
            onClose={() => { setSelectedProject(null); sound.play('click') }}
            sound={sound}
          />
        )}
      </AnimatePresence>
    </div>
  )
}

export default App
