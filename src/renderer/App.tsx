import { useState, useEffect, useCallback, useRef } from 'react'

const CATEGORIES = [
  { key: 'all', label: '全部' },
  { key: 'ai', label: '人工智能' },
  { key: 'devtools', label: '开发者工具' },
  { key: 'mobile', label: '手机应用' },
  { key: 'desktop', label: '电脑软件' },
  { key: 'productivity', label: '效率工具' },
  { key: 'treasure', label: '百宝箱' },
  { key: 'hidden-gem', label: '小众宝藏' },
  { key: 'hardware', label: '开源硬件' },
  { key: 'fun', label: '趣味项目' },
]

const SORT_OPTIONS = [
  { key: 'stars' as const, label: '最多 Star' },
  { key: 'newest' as const, label: '最新发布' },
  { key: 'updated' as const, label: '最近更新' },
  { key: 'forks' as const, label: '最多 Fork' },
]

const LANG_COLORS: Record<string, string> = {
  'Rust': '#dea584', 'Python': '#3572A5', 'TypeScript': '#3178c6',
  'JavaScript': '#f1e05a', 'Dart': '#00B4AB', 'Shell': '#89e051',
  'Zig': '#ec915c', 'C': '#555555', 'Ruby': '#701516', 'CSS': '#563d7c',
}

function formatNumber(n: number): string {
  if (n >= 1000) return (n / 1000).toFixed(1) + 'k'
  return n.toString()
}

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime()
  const days = Math.floor(diff / 86400000)
  if (days === 0) return '今天'
  if (days === 1) return '昨天'
  if (days < 30) return `${days} 天前`
  const months = Math.floor(days / 30)
  if (months < 12) return `${months} 个月前`
  return `${Math.floor(months / 12)} 年前`
}

export default function App() {
  const [projects, setProjects] = useState<Project[]>([])
  const [activeCategory, setActiveCategory] = useState('all')
  const [sortBy, setSortBy] = useState<'stars' | 'updated' | 'forks' | 'newest'>('stars')
  const [searchQuery, setSearchQuery] = useState('')
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(true)
  const [total, setTotal] = useState(0)
  const observerRef = useRef<HTMLDivElement>(null)

  const loadProjects = useCallback(async (pageNum: number, reset: boolean) => {
    setLoading(true)
    try {
      const res = searchQuery
        ? await window.api.searchProjects(searchQuery, {
            category: activeCategory,
            language: null,
            sort: sortBy,
            timeRange: 'week',
            minStars: 0,
          }, pageNum, 12)
        : await window.api.getProjects({
            category: activeCategory,
            language: null,
            sort: sortBy,
            timeRange: 'week',
            minStars: 0,
          }, pageNum, 12)

      setProjects(prev => reset ? res.projects : [...prev, ...res.projects])
      setHasMore(res.hasMore)
      setTotal(res.total)
      setPage(pageNum)
    } catch (e) {
      console.error('加载失败:', e)
    } finally {
      setLoading(false)
    }
  }, [activeCategory, sortBy, searchQuery])

  // 初始加载 + 分类/排序变化时重置
  useEffect(() => {
    loadProjects(1, true)
  }, [loadProjects])

  // 无限滚动
  useEffect(() => {
    const el = observerRef.current
    if (!el) return
    const obs = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && hasMore && !loading) {
        loadProjects(page + 1, false)
      }
    }, { rootMargin: '200px' })
    obs.observe(el)
    return () => obs.disconnect()
  }, [hasMore, loading, page, loadProjects])

  return (
    <div className="min-h-screen bg-surface-950 bg-grid selection:bg-accent-500/30">
      {/* Header */}
      <header className="sticky top-0 z-50">
        <div className="bg-surface-950/80 backdrop-blur-xl border-b border-white/[0.06]">
          <div className="max-w-7xl mx-auto px-8 py-3.5 flex items-center gap-6">
            {/* Logo */}
            <div className="flex items-center gap-2.5 shrink-0">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-accent-500 to-cyber-green flex items-center justify-center shadow-lg shadow-accent-500/20">
                <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
              <span className="text-base font-semibold tracking-tight select-none">
                GitHub<span className="text-accent-400">Radar</span>
              </span>
            </div>

            {/* Search */}
            <div className="relative flex-1 max-w-md">
              <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-white/25" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                type="text"
                placeholder="搜索项目、技术、关键词…"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-1.5 rounded-lg bg-white/[0.04] border border-white/[0.06] text-sm text-white placeholder:text-white/20
                  focus:outline-none focus:bg-white/[0.06] focus:border-accent-500/40 transition-all duration-200"
              />
            </div>

            {/* Sort */}
            <div className="flex items-center gap-1 shrink-0">
              {SORT_OPTIONS.map(opt => (
                <button
                  key={opt.key}
                  onClick={() => setSortBy(opt.key)}
                  className={`px-2.5 py-1.5 rounded-md text-xs font-medium transition-all duration-200
                    ${sortBy === opt.key
                      ? 'bg-white/[0.08] text-white'
                      : 'text-white/35 hover:text-white/65'
                    }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Category Nav */}
          <div className="max-w-7xl mx-auto px-8 pb-3 flex items-center gap-1.5 overflow-x-auto scrollbar-none">
            {CATEGORIES.map(cat => (
              <button
                key={cat.key}
                onClick={() => setActiveCategory(cat.key)}
                className={`tag-pill px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all duration-200
                  ${activeCategory === cat.key
                    ? 'bg-accent-500/12 border border-accent-500/35 text-accent-300 shadow-sm shadow-accent-500/10'
                    : 'border border-white/[0.05] text-white/40 hover:text-white/65 hover:border-white/10'
                  }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* Stats Bar */}
      <div className="max-w-7xl mx-auto px-8 py-5 flex items-center justify-between">
        <div>
          <span className="text-sm text-white/60">
            {searchQuery ? `搜索 "${searchQuery}" ` : '共计 '}
            <span className="text-white font-medium">{total}</span> 个项目
          </span>
        </div>
        <div className="flex items-center gap-2 text-xs text-white/25">
          <div className="w-1.5 h-1.5 rounded-full bg-cyber-green/70" />
          数据更新于 {new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })}
        </div>
      </div>

      {/* Project Grid */}
      <main className="max-w-7xl mx-auto px-8 pb-16">
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
          {projects.map(project => (
            <ProjectCard key={project.id} project={project} onTagClick={(tag) => setActiveCategory(tag)} />
          ))}
        </div>

        {/* Loader */}
        <div ref={observerRef} className="flex justify-center py-10">
          {loading && (
            <div className="flex items-center gap-2 text-sm text-white/25">
              <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              加载中…
            </div>
          )}
          {!hasMore && projects.length > 0 && (
            <p className="text-xs text-white/15">已展示全部 {total} 个项目</p>
          )}
        </div>

        {!loading && projects.length === 0 && (
          <div className="flex flex-col items-center justify-center py-24 text-white/20">
            <svg className="w-12 h-12 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
            </svg>
            <p className="text-sm">没有找到匹配的项目</p>
            <p className="text-xs mt-1">试试更换分类或搜索词</p>
          </div>
        )}
      </main>
    </div>
  )
}

function ProjectCard({ project, onTagClick }: { project: Project; onTagClick: (tag: string) => void }) {
  const langColor = LANG_COLORS[project.language] || '#8b8b8b'

  return (
    <a
      href={project.url}
      target="_blank"
      rel="noopener noreferrer"
      className="group glass-card rounded-xl p-4.5 transition-all duration-300 hover:translate-y-[-2px] hover:shadow-xl hover:shadow-accent-500/5 hover:border-white/[0.1]"
    >
      {/* Header: owner / name + star badge */}
      <div className="flex items-start justify-between gap-2 mb-2.5">
        <div className="min-w-0">
          <p className="text-[11px] text-white/25 truncate">{project.owner}</p>
          <h3 className="text-[15px] font-semibold leading-snug group-hover:text-accent-400 transition-colors truncate">
            {project.name}
          </h3>
        </div>
        <div className="flex items-center gap-1 shrink-0 px-2 py-0.5 rounded-md bg-cyber-amber/10 text-[11px] text-cyber-amber font-medium">
          <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
          </svg>
          {formatNumber(project.starsToday)}
        </div>
      </div>

      {/* Description */}
      <p className="text-[13px] text-white/40 leading-relaxed line-clamp-2 mb-3.5 min-h-[2.5em]">
        {project.description}
      </p>

      {/* Footer: lang + stars + tags */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="flex items-center gap-1 text-[11px] text-white/35 shrink-0">
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: langColor }} />
            {project.language}
          </span>
          <span className="text-[11px] text-white/20 shrink-0">
            {formatNumber(project.stars)} ★
          </span>
        </div>

        <div className="flex items-center gap-1 overflow-hidden">
          {project.tags.slice(0, 2).map(tag => (
            <button
              key={tag}
              onClick={(e) => { e.preventDefault(); onTagClick(tag) }}
              className="px-1.5 py-0.5 rounded text-[10px] bg-white/[0.04] text-white/25 hover:bg-white/[0.08] hover:text-white/50 transition-colors whitespace-nowrap"
            >
              {tag}
            </button>
          ))}
          <svg className="w-3 h-3 text-white/10 group-hover:text-white/25 transition-colors shrink-0 ml-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
          </svg>
        </div>
      </div>
    </a>
  )
}
