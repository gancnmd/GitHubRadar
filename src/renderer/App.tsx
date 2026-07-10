import { useState, useMemo, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import SplashScreen from './components/SplashScreen'
import ProjectCard from './components/ProjectCard'
import ProjectDetail from './components/ProjectDetail'
import { useSound } from './hooks/useSound'
import { loadProjects, clearCache, extractCategories, sortProjects, searchProjects } from './data/data-loader'
import type { GitHubProject, SortKey, CategoryItem, TrendingData } from './types'

type CatMode = 'all' | 'today'

const SORT_OPTIONS: { key: SortKey; label: string; icon: string }[] = [
  { key: 'stars', label: '星数最多', icon: '⭐' },
  { key: 'starsToday', label: '今日最热', icon: '🔥' },
  { key: 'starsThisWeek', label: '本周飙升', icon: '📈' },
  { key: 'starsThisMonth', label: '月度黑马', icon: '🚀' },
  { key: 'createdAt', label: '最新发布', icon: '🆕' },
]

function App() {
  const [showSplash, setShowSplash] = useState(false)
  const [appReady, setAppReady] = useState(false)
  const sound = useSound()
  const [soundOn, setSoundOn] = useState(true)

  // 数据状态
  const [data, setData] = useState<TrendingData | null>(null)
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)

  // 筛选状态
  const [catMode, setCatMode] = useState<CatMode>('all')
  const [activeTopic, setActiveTopic] = useState<string | null>(null)
  const [sortBy, setSortBy] = useState<SortKey>('starsToday')
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedProject, setSelectedProject] = useState<GitHubProject | null>(null)

  // 加载数据
  const fetchData = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        clearCache()
        setRefreshing(true)
      }
      const result = await loadProjects()
      setData(result)
    } catch (err) {
      console.error('Failed to load data:', err)
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [])

  // 首次加载
  useEffect(() => {
    const visited = localStorage.getItem('opencompass_visited')
    if (!visited) {
      setShowSplash(true)
      localStorage.setItem('opencompass_visited', '1')
    } else {
      setAppReady(true)
      fetchData()
    }
  }, [fetchData])

  const handleSplashComplete = useCallback(() => {
    setShowSplash(false)
    setAppReady(true)
    fetchData()
  }, [fetchData])

  // 动态分类
  const categories = useMemo<CategoryItem[]>(() => {
    if (!data?.projects) return []
    return extractCategories(data.projects)
  }, [data])

  // 筛选 + 排序
  const filteredProjects = useMemo(() => {
    if (!data?.projects) return []
    let base = data.projects

    // 分类筛选
    if (catMode === 'today') {
      base = base.filter(p => p.starsToday > 0 || p.rank === 'daily')
    } else if (activeTopic) {
      base = base.filter(p => p.topics.includes(activeTopic))
    }

    // 搜索
    base = searchProjects(base, searchQuery)

    // 排序
    return sortProjects(base, sortBy)
  }, [data, catMode, activeTopic, searchQuery, sortBy])

  // 统计信息
  const stats = useMemo(() => {
    if (!data?.projects) return { total: 0, languages: 0, updated: '' }
    const langs = new Set(data.projects.map(p => p.language))
    return { total: data.totalProjects, languages: langs.size, updated: data.generatedAt }
  }, [data])

  // 键盘快捷键
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (showSplash || selectedProject) {
        if (e.key === 'Escape') setSelectedProject(null)
        return
      }
      if (e.key === 'r' || e.key === 'R') { fetchData(true); sound.play('whoosh') }
      if (e.key === '/' && !(e.target instanceof HTMLInputElement)) {
        e.preventDefault(); document.getElementById('search-input')?.focus()
      }
      const numMap: Record<string, number> = { '1': 0, '2': 1, '3': 2, '4': 3, '5': 4 }
      if (numMap[e.key] !== undefined) {
        setSortBy(SORT_OPTIONS[numMap[e.key]].key)
        sound.play('switch')
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [showSplash, selectedProject, fetchData, sound])

  // 刷新
  const handleRefresh = useCallback(() => {
    sound.play('whoosh')
    fetchData(true)
  }, [fetchData, sound])

  const toggleSound = useCallback(() => {
    sound.toggle(); setSoundOn(s => !s)
  }, [sound])

  if (showSplash) return <SplashScreen onComplete={handleSplashComplete} />
  if (!appReady) return null

  return (
    <div className="min-h-screen bg-bg-deep relative">
      <div className="fixed inset-0 bg-mesh bg-dots pointer-events-none" />

      {/* === Header === */}
      <header className="sticky top-0 z-40 backdrop-blur-xl bg-bg-deep/80 border-b border-border-subtle">
        <div className="max-w-[1200px] mx-auto px-6 h-14 flex items-center gap-4">
          {/* Logo */}
          <div className="flex items-center gap-2.5 shrink-0">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-brand-500 to-accent-violet flex items-center justify-center">
              <div className="w-3 h-3 border-2 border-white/80 rounded-full relative">
                <div className="absolute top-1/2 left-1/2 w-1 h-[5px] bg-white/80 -translate-x-1/2 -translate-y-full" />
              </div>
            </div>
            <div>
              <h1 className="text-sm font-display font-bold tracking-tight leading-none">开源指南针</h1>
              <p className="text-[10px] text-text-tertiary leading-none mt-0.5">OpenCompass</p>
            </div>
          </div>

          {/* 更新时间 + 刷新 */}
          <div className="flex items-center gap-2 text-[10px] text-text-tertiary shrink-0">
            <span>更新于 {stats.updated}</span>
            <button
              onClick={handleRefresh}
              disabled={refreshing}
              className={`w-6 h-6 rounded-md border border-border-card flex items-center justify-center
                hover:border-border-hover transition-all duration-300 ${refreshing ? 'animate-spin' : ''}`}
              title="刷新数据 (R)">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-text-secondary">
                <path strokeLinecap="round" d="M23 4v6h-6M1 20v-6h6" />
                <path strokeLinecap="round" d="M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0020.49 15" />
              </svg>
            </button>
          </div>

          {/* 搜索 */}
          <div className="flex-1 max-w-sm relative ml-auto">
            <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-3 h-3 text-text-tertiary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeWidth="2" d="M21 21l-4.35-4.35M11 19a8 8 0 100-16 8 8 0 000 16z" />
            </svg>
            <input id="search-input" type="text" placeholder="搜索项目、语言、标签..." value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              onFocus={() => sound.play('click')}
              className="w-full h-8 pl-8 pr-12 bg-bg-card border border-border-card rounded-lg text-xs text-text-primary placeholder:text-text-tertiary
                focus:border-border-active focus:bg-bg-hover outline-none transition-all duration-300" />
            <kbd className="absolute right-2 top-1/2 -translate-y-1/2 text-[9px] text-text-tertiary bg-bg-elevated px-1 py-0.5 rounded border border-border-subtle">/</kbd>
          </div>

          {/* 音效按钮 */}
          <button onClick={toggleSound}
            className="w-7 h-7 rounded-lg border border-border-card flex items-center justify-center hover:border-border-hover transition-all duration-300 shrink-0"
            title={soundOn ? '关闭音效' : '开启音效'}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke={soundOn ? '#a0a0b8' : '#3a3a50'} strokeWidth="2">
              <path strokeLinecap="round" d="M11 5L6 9H2v6h4l5 4V5z" />
              {soundOn && <><path strokeLinecap="round" d="M15.54 8.46a5 5 0 010 7.07" /><path strokeLinecap="round" d="M19.07 4.93a10 10 0 010 14.14" /></>}
              {!soundOn && <path strokeLinecap="round" d="M23 9l-6 6M17 9l6 6" />}
            </svg>
          </button>
        </div>

        {/* === 分类标签栏 === */}
        <nav className="max-w-[1200px] mx-auto px-6 h-10 flex items-center gap-1 overflow-x-auto scrollbar-none">
          <button onClick={() => { setCatMode('all'); setActiveTopic(null); sound.play('click') }}
            className={`shrink-0 h-7 px-3 rounded-md text-[11px] font-medium transition-all duration-300
              ${catMode === 'all' && !activeTopic
                ? 'bg-brand-500/15 text-brand-400 border border-brand-500/30'
                : 'text-text-tertiary hover:text-text-secondary border border-transparent hover:border-border-hover'}`}>
            全部
          </button>
          <button onClick={() => { setCatMode('today'); setActiveTopic(null); sound.play('click') }}
            className={`shrink-0 h-7 px-3 rounded-md text-[11px] font-medium transition-all duration-300
              ${catMode === 'today'
                ? 'bg-accent-amber/15 text-accent-amber border border-accent-amber/30'
                : 'text-text-tertiary hover:text-text-secondary border border-transparent hover:border-border-hover'}`}>
            今日热门
          </button>
          <span className="text-text-disabled mx-1">|</span>
          {categories.map(cat => (
            <button key={cat.key} onClick={() => { setCatMode('all'); setActiveTopic(cat.key); sound.play('click') }}
              className={`shrink-0 h-7 px-2.5 rounded-md text-[11px] font-medium transition-all duration-300
                ${activeTopic === cat.key
                  ? 'bg-brand-500/15 text-brand-400 border border-brand-500/30'
                  : 'text-text-tertiary hover:text-text-secondary border border-transparent hover:border-border-hover'}`}>
              {cat.label}
            </button>
          ))}
        </nav>

        {/* === 排序切换栏 === */}
        <div className="max-w-[1200px] mx-auto px-6 h-9 flex items-center gap-1 border-t border-border-subtle overflow-x-auto scrollbar-none">
          {SORT_OPTIONS.map((opt, i) => (
            <button key={opt.key} onClick={() => { setSortBy(opt.key); sound.play('switch') }}
              className={`shrink-0 h-6 px-2.5 rounded text-[10px] font-medium transition-all duration-300
                ${sortBy === opt.key
                  ? 'bg-bg-hover text-text-primary border border-border-hover'
                  : 'text-text-tertiary hover:text-text-secondary border border-transparent'}`}
              title={`快捷键: ${i + 1}`}>
              <span className="mr-1">{opt.icon}</span>{opt.label}
            </button>
          ))}
        </div>
      </header>

      {/* === 主体内容 === */}
      <main className="max-w-[1200px] mx-auto px-6 py-6">
        {loading ? (
          <div className="flex items-center justify-center py-32">
            <div className="flex flex-col items-center gap-4">
              <div className="w-8 h-8 border-2 border-brand-500/30 border-t-brand-500 rounded-full animate-spin" />
              <p className="text-xs text-text-tertiary">加载数据中...</p>
            </div>
          </div>
        ) : filteredProjects.length > 0 ? (
          <div className="space-y-3">
            {/* 结果计数 */}
            <div className="flex items-center gap-3 pb-2 animate-fade-in-up">
              <span className="text-[11px] text-text-tertiary">
                共 <span className="text-text-secondary font-medium">{filteredProjects.length}</span> 个项目
              </span>
              {searchQuery && <span className="text-[11px] text-text-tertiary">搜索「{searchQuery}」</span>}
            </div>

            {/* 项目卡片列表 */}
            {filteredProjects.map((project, idx) => (
              <ProjectCard
                key={project.id}
                project={project}
                index={idx}
                onSelect={p => { setSelectedProject(p); sound.play('click') }}
                onHover={() => sound.play('hover')}
              />
            ))}
          </div>
        ) : (
          <motion.div className="flex flex-col items-center justify-center py-20 text-text-tertiary" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <div className="w-16 h-16 rounded-full bg-bg-card border border-border-card flex items-center justify-center mb-4">
              <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                <circle cx="11" cy="11" r="8" /><path strokeLinecap="round" d="M21 21l-4.35-4.35" />
              </svg>
            </div>
            <p className="text-sm">没有找到匹配的项目</p>
            <p className="text-xs mt-1">试试换个关键词或分类</p>
          </motion.div>
        )}

        {/* === 底部统计 === */}
        <footer className="mt-12 pt-6 border-t border-border-subtle">
          <div className="flex items-center justify-center gap-8 text-[11px] text-text-tertiary">
            <span>收录项目：<span className="text-text-secondary font-medium">{stats.total}</span></span>
            <span>覆盖语言：<span className="text-text-secondary font-medium">{stats.languages}</span></span>
            <span>数据更新：<span className="text-text-secondary font-medium">{stats.updated}</span></span>
          </div>
          <div className="text-center mt-3 text-[10px] text-text-disabled">
            快捷键：R 刷新 · 1-5 切换排序 · / 搜索 · Esc 关闭详情
          </div>
        </footer>
      </main>

      {/* === 详情面板 === */}
      <AnimatePresence>
        {selectedProject && (
          <ProjectDetail project={selectedProject}
            onClose={() => { setSelectedProject(null); sound.play('click') }} sound={sound} />
        )}
      </AnimatePresence>
    </div>
  )
}

export default App
