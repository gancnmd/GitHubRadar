import { useState, useMemo, useEffect, useCallback, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import SplashScreen from './components/SplashScreen'
import ParticleBackground from './components/ParticleBackground'
import ProjectCard from './components/ProjectCard'
import ProjectDetail from './components/ProjectDetail'
import SkeletonCard from './components/SkeletonCard'
import ShortcutOverlay from './components/ShortcutOverlay'
import GlobalSearchResults from './components/GlobalSearchResults'
import LanguageDonut from './components/LanguageDonut'
import OfflineBanner from './components/OfflineBanner'
import CompareModal from './components/CompareModal'
import ExportMenu from './components/ExportMenu'
import ThemeSwitcher from './components/ThemeSwitcher'
import SubscribePanel from './components/SubscribePanel'
import UpdateBanner from './components/UpdateBanner'
import { useSound } from './hooks/useSound'
import { useFavorites } from './hooks/useFavorites'
import { useAutoRefresh } from './hooks/useAutoRefresh'
import { useOfflineCache } from './hooks/useOfflineCache'
import { useFavoritesOrder } from './hooks/useFavoritesOrder'
import { useTranslation, type Lang } from './i18n'
import { useTheme, type BrandColor } from './hooks/useTheme'
import { useNotification } from './hooks/useNotification'
import {
  loadProjects, clearCache, loadFromOfflineCache, getCacheAge,
  extractCategories, extractBlackHorses,
  sortProjects, searchProjects, filterByTopic,
} from './data/data-loader'
import { searchGitHub } from './services/github-api'
import type { GitHubProject, SortKey, CategoryItem, TrendingData, NavMode, SearchMode, GlobalSearchResult } from './types'

const SORT_OPTIONS: { key: SortKey; icon: string; i18nKey: string }[] = [
  { key: 'starsToday',     icon: '🔥', i18nKey: 'sort.starsToday' },
  { key: 'stars',           icon: '⭐', i18nKey: 'sort.stars' },
  { key: 'starsThisWeek',   icon: '📈', i18nKey: 'sort.starsThisWeek' },
  { key: 'starsThisMonth',  icon: '🚀', i18nKey: 'sort.starsThisMonth' },
  { key: 'growthRate',     icon: '📊', i18nKey: 'sort.growthRate' },
]

function getParticleColor(navMode: NavMode, activeTopic: string | null, brand: BrandColor, brandColors: Record<BrandColor, { 400: string; 500: string; 600: string }>): string {
  const bc = brandColors[brand]
  if (activeTopic) return `rgba(${hexToRgb(bc['500'])},0.3)`
  switch (navMode) {
    case 'all':       return `rgba(${hexToRgb(bc['500'])},0.3)`
    case 'today':     return 'rgba(52,211,153,0.3)'
    case 'blackHorses': return 'rgba(245,158,11,0.3)'
    case 'favorites': return 'rgba(251,191,36,0.3)'
  }
}

function hexToRgb(hex: string): string {
  const r = parseInt(hex.slice(1, 3), 16)
  const g = parseInt(hex.slice(3, 5), 16)
  const b = parseInt(hex.slice(5, 7), 16)
  return `${r},${g},${b}`
}

function getFreshness(generatedAt: string, t: (k: string, vars?: Record<string, string | number>) => string): string {
  try {
    const gen = new Date(generatedAt).getTime()
    const now = Date.now()
    const diffMin = Math.floor((now - gen) / 60000)
    if (diffMin < 1) return t('freshness.justNow')
    if (diffMin < 60) return t('freshness.minutesAgo', { n: diffMin })
    const diffHr = Math.floor(diffMin / 60)
    return t('freshness.hoursAgo', { n: diffHr })
  } catch {
    return ''
  }
}

const waterfallVariants = {
  exit: (i: number) => ({
    opacity: 0, scale: 0.92, y: 20,
    transition: { delay: i * 0.03, duration: 0.25, ease: 'easeIn' as const },
  }),
  enter: (i: number) => ({
    opacity: 1, scale: 1, y: 0,
    transition: { delay: i * 0.04, duration: 0.4, ease: 'easeOut' as const },
  }),
}

function App() {
  const { t, lang, setLang } = useTranslation()
  const [showSplash, setShowSplash] = useState(false)
  const [appReady, setAppReady] = useState(false)
  const sound = useSound()
  const [soundOn, setSoundOn] = useState(true)
  const { favorites, toggleFavorite, isFavorite, favoriteCount } = useFavorites()
  const theme = useTheme()
  const notify = useNotification()
  const [subscribeOpen, setSubscribeOpen] = useState(false)

  const [data, setData] = useState<TrendingData | null>(null)
  const [loading, setLoading] = useState(true)

  const [navMode, setNavMode] = useState<NavMode>('all')
  const [activeTopic, setActiveTopic] = useState<string | null>(null)
  const [sortBy, setSortBy] = useState<SortKey>('starsToday')
  const [searchQuery, setSearchQuery] = useState('')
  const [debouncedQuery, setDebouncedQuery] = useState('')
  const [selectedProject, setSelectedProject] = useState<GitHubProject | null>(null)

  const [searchMode, setSearchMode] = useState<SearchMode>('local')
  const [globalResults, setGlobalResults] = useState<GlobalSearchResult[]>([])
  const [globalLoading, setGlobalLoading] = useState(false)
  const [globalError, setGlobalError] = useState<string | null>(null)
  const [showShortcuts, setShowShortcuts] = useState(false)

  // Phase 6: Compare
  const [compareIds, setCompareIds] = useState<Set<string>>(new Set())
  const [showCompare, setShowCompare] = useState(false)

  // Phase 6: Offline cache
  const { isOffline, cacheAge, saveToCache, formatCacheAge } = useOfflineCache()

  const filterKey = `${navMode}-${activeTopic ?? 'none'}-${sortBy}-${debouncedQuery}`

  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  useEffect(() => {
    debounceRef.current = setTimeout(() => setDebouncedQuery(searchQuery), 300)
    return () => { if (debounceRef.current) clearTimeout(debounceRef.current) }
  }, [searchQuery])

  const globalDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  useEffect(() => {
    if (searchMode !== 'global' || !searchQuery.trim()) {
      setGlobalResults([]); setGlobalError(null); setGlobalLoading(false)
      return
    }
    globalDebounceRef.current = setTimeout(async () => {
      setGlobalLoading(true); setGlobalError(null)
      try {
        const results = await searchGitHub(searchQuery.trim())
        setGlobalResults(results)
      } catch (err: any) {
        if (err.message === 'RATE_LIMITED') setGlobalError(t('searchMode.rateLimited'))
        else setGlobalError(t('searchMode.error'))
        setGlobalResults([])
      } finally { setGlobalLoading(false) }
    }, 300)
    return () => { if (globalDebounceRef.current) clearTimeout(globalDebounceRef.current) }
  }, [searchQuery, searchMode])

  const fetchData = useCallback(async (isRefresh = false) => {
    try {
      clearCache()
      const result = await loadProjects()
      setData(result)
      saveToCache(result)

      // Phase 6: Archive data via IPC
      if (isRefresh && window.api?.archiveData) {
        window.api.archiveData().catch(() => {})
      }
    } catch (err) {
      console.error('Failed to load data:', err)
      // Phase 6: Offline fallback
      if (!navigator.onLine) {
        const cached = loadFromOfflineCache()
        if (cached) setData(cached)
      }
    }
    finally { setLoading(false) }
  }, [saveToCache])

  // Phase 6: Auto refresh
  const { lastRefresh, refreshing, autoPoll, refresh, toggleAutoPoll, formatTimestamp } = useAutoRefresh(
    useCallback(async () => { await fetchData(true) }, [fetchData])
  )

  useEffect(() => {
    const visited = localStorage.getItem('opencompass_visited')
    if (!visited) { setShowSplash(true); localStorage.setItem('opencompass_visited', '1') }
    else { setAppReady(true); fetchData() }
  }, [fetchData])

  const handleSplashComplete = useCallback(() => {
    setShowSplash(false); setAppReady(true); fetchData()
  }, [fetchData])

  const categories = useMemo<CategoryItem[]>(() => {
    if (!data?.projects) return []
    return extractCategories(data.projects)
  }, [data])

  const blackHorses = useMemo<GitHubProject[]>(() => {
    if (!data?.projects) return []
    return extractBlackHorses(data.projects)
  }, [data])

  const blackHorseIds = useMemo(() => new Set(blackHorses.map(p => p.id)), [blackHorses])

  const favProjectIds = useMemo(() => [...favorites], [favorites])

  // Phase 6: Favorites order
  const { order: favoritesOrder, moveItem } = useFavoritesOrder(favProjectIds)

  const favProjectsOrdered = useMemo<GitHubProject[]>(() => {
    if (!data?.projects) return []
    const map = new Map(data.projects.map(p => [p.id, p]))
    return favoritesOrder.map(id => map.get(id)).filter(Boolean) as GitHubProject[]
  }, [data, favoritesOrder])

  const filteredProjects = useMemo(() => {
    if (!data?.projects) return []

    let base: GitHubProject[]
    if (navMode === 'favorites') {
      base = favProjectsOrdered
    } else if (navMode === 'blackHorses') {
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
    if (navMode === 'favorites' && !debouncedQuery) return base

    return sortProjects(base, sortBy)
  }, [data, navMode, activeTopic, blackHorses, debouncedQuery, sortBy, favProjectsOrdered])

  const compareProjects = useMemo(() =>
    filteredProjects.filter(p => compareIds.has(p.id)).slice(0, 4),
  [filteredProjects, compareIds])

  const stats = useMemo(() => {
    if (!data?.projects) return { total: 0, languages: 0, blackHorseCount: 0 }
    const langs = new Set(data.projects.map(p => p.language))
    return { total: data.totalProjects, languages: langs.size, blackHorseCount: blackHorses.length }
  }, [data, blackHorses])

  const freshness = useMemo(() => {
    if (!data?.generatedAt) return ''
    return getFreshness(data.generatedAt, t)
  }, [data?.generatedAt, t])

  const particleColor = useMemo(() => getParticleColor(navMode, activeTopic, theme.brand, theme.brandColors), [navMode, activeTopic, theme.brand, theme.brandColors])

  const handleNav = useCallback((mode: NavMode) => {
    setNavMode(mode); setActiveTopic(null); setSortBy('starsToday'); setCompareIds(new Set()); sound.play('click')
  }, [sound])
  const handleTopic = useCallback((topic: string) => {
    setNavMode('all'); setActiveTopic(topic); setSortBy('starsToday'); setCompareIds(new Set()); sound.play('click')
  }, [sound])

  const toggleLang = useCallback(() => {
    setLang(lang === 'zh' ? 'en' : 'zh'); sound.play('switch')
  }, [lang, setLang, sound])

  // Phase 6: Compare toggle
  const toggleCompare = useCallback((id: string) => {
    setCompareIds(prev => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else if (next.size < 4) next.add(id)
      return next
    })
  }, [])

  // Phase 6: DnD handlers
  const dragItemRef = useRef<number | null>(null)
  const handleDragStart = useCallback((index: number) => {
    dragItemRef.current = index
  }, [])
  const handleDragOver = useCallback((e: React.DragEvent, index: number) => {
    e.preventDefault()
    if (dragItemRef.current === null || dragItemRef.current === index) return
    moveItem(dragItemRef.current, index)
    dragItemRef.current = index
  }, [moveItem])
  const handleDragEnd = useCallback(() => {
    dragItemRef.current = null
  }, [])

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (showSplash) return
      if (showShortcuts) { if (e.key === 'Escape') setShowShortcuts(false); return }
      if (selectedProject) { if (e.key === 'Escape') setSelectedProject(null); return }
      if (e.key === 'r' || e.key === 'R') { refresh(); sound.play('whoosh') }
      if (e.key === '?' && !(e.target instanceof HTMLInputElement)) {
        e.preventDefault(); setShowShortcuts(true)
      }
      if (e.key === 'g' || e.key === 'G') {
        if (!(e.target instanceof HTMLInputElement)) {
          setSearchMode(m => m === 'local' ? 'global' : 'local'); sound.play('switch')
        }
      }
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
  }, [showSplash, selectedProject, refresh, sound, showShortcuts])

  const toggleSound = useCallback(() => { sound.toggle(); setSoundOn(s => !s) }, [sound])

  if (showSplash) return <SplashScreen onComplete={handleSplashComplete} />
  if (!appReady) return null

  const showGlobalInHeader = searchMode === 'global' && searchQuery.trim().length > 0
  const showLocalInHeader = searchMode === 'local'

  return (
    <div className="min-h-screen bg-bg-deep relative">
      <ParticleBackground color={particleColor} />

      <div className="relative z-10">
        {/* Phase 6: Refresh progress bar */}
        {refreshing && (
          <div className="fixed top-0 left-0 right-0 z-50 h-0.5 bg-white/[0.04]">
            <div className="h-full bg-gradient-to-r from-indigo-500 to-violet-500 animate-refresh-bar" />
          </div>
        )}

        {/* Phase 6: Offline banner */}
        <AnimatePresence>
          {isOffline && <OfflineBanner cacheAge={cacheAge} formatCacheAge={formatCacheAge} />}
        </AnimatePresence>

        {/* === Header === */}
        <header className="sticky top-0 z-40 backdrop-blur-xl bg-bg-deep/85 border-b border-white/[0.04]">
          <div className="max-w-[1100px] mx-auto px-6 h-14 flex items-center gap-4">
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

            <div className="flex items-center gap-3 text-[10px] text-text-tertiary shrink-0 px-2">
              <span className="text-text-disabled">|</span>
              <span>{t('stats.summary', { total: stats.total, blackHorses: stats.blackHorseCount, languages: stats.languages })}</span>
              {freshness && (
                <>
                  <span className="text-text-disabled">|</span>
                  <span className="flex items-center gap-1 text-text-tertiary/70">
                    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="opacity-50">
                      <circle cx="12" cy="12" r="10"/><path strokeLinecap="round" d="M12 6v6l4 2"/>
                    </svg>
                    {freshness}
                  </span>
                </>
              )}
              {data?.projects && (
                <div className="hidden lg:block shrink-0"><LanguageDonut projects={data.projects} /></div>
              )}
            </div>

            <button onClick={toggleLang}
              className="shrink-0 h-6.5 px-2.5 rounded-md border text-[10px] font-semibold transition-all duration-300
                bg-indigo-500/10 text-indigo-400 border-indigo-500/25 hover:bg-indigo-500/15">
              {lang === 'zh' ? 'EN' : '中'}
            </button>

            {/* Phase 7: Theme switcher */}
            <ThemeSwitcher
              mode={theme.mode}
              brand={theme.brand}
              brandColors={theme.brandColors}
              setMode={theme.setMode}
              setBrand={theme.setBrand}
            />

            {/* Phase 6: Refresh + timestamp + auto-poll */}
            <div className="flex items-center gap-1 shrink-0">
              <button onClick={() => { sound.play('whoosh'); refresh() }}
                disabled={refreshing}
                className={`w-7 h-7 rounded-md border border-white/[0.06] flex items-center justify-center
                  hover:border-white/[0.15] transition-all duration-300 ${refreshing ? 'animate-spin-slow' : ''}`}
                title={t('nav.refresh') + ' (R)'}>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-text-secondary">
                  <path strokeLinecap="round" d="M23 4v6h-6M1 20v-6h6M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0020.49 15"/>
                </svg>
              </button>
              <button onClick={toggleAutoPoll}
                className={`w-7 h-7 rounded-md border flex items-center justify-center transition-all duration-300
                  ${autoPoll ? 'border-emerald-500/25 bg-emerald-500/10' : 'border-white/[0.06] hover:border-white/[0.15]'}`}
                title={autoPoll ? t('refresh.pollOn') : t('refresh.pollOff')}>
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke={autoPoll ? '#34d399' : '#5c5c78'} strokeWidth="2">
                  <circle cx="12" cy="12" r="10"/><path strokeLinecap="round" d="M12 6v6l4 2"/>
                </svg>
              </button>
              {lastRefresh && (
                <span className="text-[9px] text-text-tertiary/60 whitespace-nowrap ml-1">
                  {formatTimestamp(lastRefresh)}
                </span>
              )}
            </div>

            {/* Phase 6: Export button */}
            <ExportMenu
              projects={filteredProjects}
              data={data}
              searchQuery={debouncedQuery}
              navMode={navMode}
              activeTopic={activeTopic}
              sortBy={sortBy}
            />

            <div className="flex-1 max-w-sm relative ml-auto">
              <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-3 h-3 text-text-tertiary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeWidth="2" d="M21 21l-4.35-4.35M11 19a8 8 0 100-16 8 8 0 000 16z"/>
              </svg>
              <input id="search-input" type="text" placeholder={t('search.placeholder')} value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full h-8 pl-8 pr-24 rounded-lg text-xs
                  text-text-primary placeholder:text-text-tertiary
                  bg-white/[0.03] border border-white/[0.05]
                  focus:border-indigo-500/30 focus:bg-white/[0.05] outline-none transition-all duration-300"/>
              <div className="absolute right-1 top-1/2 -translate-y-1/2 flex items-center gap-1">
                <button onClick={() => setSearchMode(m => m === 'local' ? 'global' : 'local')}
                  className={`h-5.5 px-2 rounded text-[9px] font-semibold transition-all duration-300 border
                    ${searchMode === 'global'
                      ? 'bg-cyan-500/10 text-cyan-400 border-cyan-500/25'
                      : 'bg-white/[0.04] text-text-tertiary border-white/[0.05] hover:text-text-secondary'}`}>
                  {searchMode === 'global' ? t('searchMode.global') : t('searchMode.local')}
                </button>
                <kbd className="text-[9px] text-text-tertiary bg-white/[0.04] px-1 py-0.5 rounded border border-white/[0.05]">/</kbd>
              </div>
            </div>

            <button onClick={toggleSound}
              className="w-7 h-7 rounded-lg border border-white/[0.06] flex items-center justify-center hover:border-white/[0.15] transition-all duration-300 shrink-0"
              title={soundOn ? t('sound.on') : t('sound.off')}>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke={soundOn ? '#9ca3b0' : '#3a3a50'} strokeWidth="2">
                <path strokeLinecap="round" d="M11 5L6 9H2v6h4l5 4V5z"/>
                {soundOn && <><path strokeLinecap="round" d="M15.54 8.46a5 5 0 010 7.07"/><path strokeLinecap="round" d="M19.07 4.93a10 10 0 010 14.14"/></>}
                {!soundOn && <path strokeLinecap="round" d="M23 9l-6 6M17 9l6 6"/>}
              </svg>
            </button>

            {/* Phase 7: Subscribe notification */}
            <SubscribePanel
              open={subscribeOpen}
              onClose={() => setSubscribeOpen(prev => !prev)}
              enabled={notify.enabled}
              categories={notify.categories}
              permission={notify.permission}
              toggleEnabled={notify.toggleEnabled}
              toggleCategory={notify.toggleCategory}
              requestPermission={notify.requestPermission}
            />
          </div>

          {/* === 导航分类 === */}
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
            {favoriteCount > 0 && (
              <button onClick={() => handleNav('favorites')}
                className={`shrink-0 h-6.5 px-3 rounded-md text-[11px] font-medium transition-all duration-300
                  ${navMode === 'favorites' && !activeTopic
                    ? 'bg-amber-500/10 text-amber-400 border border-amber-500/25'
                    : 'text-text-tertiary hover:text-text-secondary border border-transparent hover:border-white/[0.06]'}`}>
                ⭐ {t('favorite.nav')}
                <span className="ml-0.5 text-[9px] opacity-70">({favoriteCount})</span>
              </button>
            )}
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

          {/* === 排序切换栏 + Compare controls === */}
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

            {/* Phase 6: Compare controls (only in favorites) */}
            {navMode === 'favorites' && filteredProjects.length >= 2 && (
              <>
                <span className="text-text-disabled mx-2 opacity-20">|</span>
                <span className="text-[9px] text-text-tertiary shrink-0">{t('compare.selectPrompt')}</span>
                <button
                  onClick={() => {
                    if (compareIds.size >= 2 && compareIds.size <= 4) setShowCompare(true)
                  }}
                  disabled={compareIds.size < 2 || compareIds.size > 4}
                  className={`shrink-0 h-6 px-2.5 rounded text-[10px] font-medium transition-all duration-300
                    ${compareIds.size >= 2
                      ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/25 cursor-pointer'
                      : 'bg-white/[0.02] text-text-tertiary/40 border border-white/[0.03] cursor-not-allowed'}`}>
                  {t('compare.select')} ({compareIds.size})
                </button>
                {compareIds.size > 0 && (
                  <button
                    onClick={() => setCompareIds(new Set())}
                    className="shrink-0 h-6 px-2 rounded text-[10px] text-text-tertiary hover:text-text-secondary transition-colors">
                    {t('compare.deselectAll')}
                  </button>
                )}
              </>
            )}
          </div>
        </header>

        {/* === 主体内容 === */}
        <main className="max-w-[1100px] mx-auto px-6 py-6">
          {loading ? (
            <div className="space-y-3">
              {Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)}
            </div>
          ) : (
            <>
              {(searchMode === 'global' && searchQuery.trim()) && (
                <div className="mb-6">
                  <GlobalSearchResults results={globalResults} loading={globalLoading} query={debouncedQuery} />
                  {globalError && (
                    <div className="mt-3 p-3 rounded-lg bg-rose-500/5 border border-rose-500/15 text-[11px] text-rose-400">{globalError}</div>
                  )}
                </div>
              )}

              {showLocalInHeader && filteredProjects.length > 0 ? (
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
                    {navMode === 'favorites' && (
                      <span className="text-[10px] px-2 py-0.5 rounded bg-amber-500/8 text-amber-400/80 border border-amber-500/15">
                        ⭐ {t('favorite.nav')} ({favoriteCount})
                      </span>
                    )}
                    {debouncedQuery && (
                      <span className="text-[11px] text-text-tertiary">{t('stats.searchResult', { query: debouncedQuery })}</span>
                    )}
                  </div>

                  <AnimatePresence mode="wait">
                    <motion.div key={filterKey} className="space-y-3">
                      {filteredProjects.map((project, idx) => {
                        const isFavoritesView = navMode === 'favorites'
                        return (
                          <motion.div
                            key={project.id}
                            custom={idx}
                            variants={waterfallVariants}
                            initial="enter"
                            animate="enter"
                            exit="exit"
                            layout
                            draggable={isFavoritesView}
                            onDragStart={isFavoritesView ? () => handleDragStart(idx) : undefined}
                            onDragOver={isFavoritesView ? (e) => handleDragOver(e, idx) : undefined}
                            onDragEnd={isFavoritesView ? handleDragEnd : undefined}
                            className={`relative ${isFavoritesView && compareIds.has(project.id) ? 'ring-1 ring-cyan-500/30 rounded-xl' : ''}`}
                          >
                            {/* Phase 6: Drag handle + compare checkbox in favorites */}
                            {isFavoritesView && (
                              <div className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-7 z-20 flex flex-col items-center gap-1">
                                <button
                                  className="w-5 h-5 flex items-center justify-center rounded text-text-tertiary/30 hover:text-text-tertiary/70 cursor-grab active:cursor-grabbing transition-colors"
                                  title={t('drag.handle')}>
                                  <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor">
                                    <circle cx="9" cy="5" r="1.5"/><circle cx="15" cy="5" r="1.5"/>
                                    <circle cx="9" cy="12" r="1.5"/><circle cx="15" cy="12" r="1.5"/>
                                    <circle cx="9" cy="19" r="1.5"/><circle cx="15" cy="19" r="1.5"/>
                                  </svg>
                                </button>
                                <button
                                  onClick={(e) => { e.stopPropagation(); toggleCompare(project.id) }}
                                  className={`w-5 h-5 flex items-center justify-center rounded border text-[9px] font-bold transition-all duration-200
                                    ${compareIds.has(project.id)
                                      ? 'bg-cyan-500/20 border-cyan-500/40 text-cyan-400'
                                      : 'border-white/[0.08] text-text-tertiary/30 hover:border-white/[0.15]'}`}>
                                  {compareIds.has(project.id) ? '✓' : ''}
                                </button>
                              </div>
                            )}

                            <ProjectCard
                              project={project}
                              index={idx}
                              isBlackHorse={blackHorseIds.has(project.id)}
                              isFavorite={isFavorite(project.id)}
                              onToggleFavorite={() => toggleFavorite(project.id)}
                              onSelect={p => { setSelectedProject(p); sound.play('click') }}
                            />
                          </motion.div>
                        )
                      })}
                    </motion.div>
                  </AnimatePresence>
                </div>
              ) : showLocalInHeader && filteredProjects.length === 0 ? (
                <motion.div className="flex flex-col items-center justify-center py-20 text-text-tertiary" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                  <div className="w-16 h-16 rounded-full bg-white/[0.02] border border-white/[0.04] flex items-center justify-center mb-4">
                    <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                      <circle cx="11" cy="11" r="8"/><path strokeLinecap="round" d="M21 21l-4.35-4.35"/>
                    </svg>
                  </div>
                  <p className="text-sm">{t('empty.title')}</p>
                  <p className="text-xs mt-1">{t('empty.subtitle')}</p>
                </motion.div>
              ) : null}
            </>
          )}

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

      {/* Phase 6: Compare Modal */}
      <AnimatePresence>
        {showCompare && (
          <CompareModal projects={compareProjects} open={showCompare} onClose={() => setShowCompare(false)} />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {selectedProject && (
          <ProjectDetail
            project={selectedProject}
            isBlackHorse={blackHorseIds.has(selectedProject.id)}
            isFavorite={isFavorite(selectedProject.id)}
            onToggleFavorite={() => toggleFavorite(selectedProject.id)}
            onClose={() => { setSelectedProject(null); sound.play('click') }}
            sound={sound}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showShortcuts && (
          <ShortcutOverlay open={showShortcuts} onClose={() => setShowShortcuts(false)} />
        )}
      </AnimatePresence>

      {/* Phase 7: Auto-update banner */}
      <UpdateBanner />
    </div>
  )
}

export default App
