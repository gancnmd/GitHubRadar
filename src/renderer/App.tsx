import { useState } from 'react'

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

// 占位数据，后续由 GitHub API 替换
const PLACEHOLDER_PROJECTS = [
  {
    id: 1,
    name: 'uv',
    owner: 'astral-sh',
    description: 'An extremely fast Python package installer and resolver, written in Rust. 替代 pip 和 pip-tools 的极速方案。',
    stars: 45000,
    starsToday: 320,
    language: 'Rust',
    tags: ['devtools', 'productivity'],
    url: 'https://github.com/astral-sh/uv',
  },
  {
    id: 2,
    name: 'OpenManus',
    owner: 'mannaandpoem',
    description: '开源通用 AI Agent 框架，无需邀请码即可构建你的专属智能体。',
    stars: 28000,
    starsToday: 180,
    language: 'Python',
    tags: ['ai', 'devtools'],
    url: 'https://github.com/mannaandpoem/OpenManus',
  },
  {
    id: 3,
    name: 'omakub',
    owner: 'basecamp',
    description: '一键将 Ubuntu 变成专业开发工作站，包含全套 IDE、语言运行时和美化配置。',
    stars: 12000,
    starsToday: 95,
    language: 'Shell',
    tags: ['desktop', 'devtools', 'treasure'],
    url: 'https://github.com/basecamp/omakub',
  },
]

function App() {
  const [activeCategory, setActiveCategory] = useState('all')

  return (
    <div className="min-h-screen bg-surface-950 bg-grid">
      {/* Header */}
      <header className="sticky top-0 z-50 glass-card border-b border-white/5">
        <div className="max-w-7xl mx-auto px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-accent-500 to-cyber-green flex items-center justify-center">
              <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </div>
            <span className="text-lg font-semibold tracking-tight">
              GitHub<span className="text-accent-400">Radar</span>
            </span>
          </div>

          {/* Search */}
          <div className="relative w-80">
            <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              placeholder="搜索项目、技术、关键词..."
              className="w-full pl-10 pr-4 py-2 rounded-lg bg-surface-800 border border-white/5 text-sm text-white placeholder:text-white/25 focus:outline-none focus:border-accent-500/50 transition-colors"
            />
          </div>
        </div>

        {/* Category Nav */}
        <nav className="max-w-7xl mx-auto px-8 pb-3 flex items-center gap-1.5 overflow-x-auto">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.key}
              onClick={() => setActiveCategory(cat.key)}
              className={`tag-pill px-3.5 py-1.5 rounded-full text-xs font-medium transition-all whitespace-nowrap
                ${activeCategory === cat.key
                  ? 'active bg-accent-500/15 border border-accent-500/40 text-accent-300'
                  : 'border border-white/5 text-white/50 hover:text-white/80 hover:border-white/15'
                }`}
            >
              {cat.label}
            </button>
          ))}
        </nav>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-8 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-semibold">今日热门</h2>
            <p className="text-sm text-white/35 mt-1">GitHub 过去 24 小时最受关注的开源项目</p>
          </div>
          <div className="flex items-center gap-2 text-xs text-white/40">
            <span>上次更新：刚刚</span>
            <div className="w-1.5 h-1.5 rounded-full bg-cyber-green animate-pulse" />
          </div>
        </div>

        {/* Project Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {PLACEHOLDER_PROJECTS.map((project) => (
            <a
              key={project.id}
              href={project.url}
              target="_blank"
              rel="noopener noreferrer"
              className="glass-card rounded-xl p-5 group cursor-pointer transition-all duration-300 hover:translate-y-[-2px]"
            >
              <div className="flex items-start justify-between mb-3">
                <div>
                  <div className="text-xs text-white/30 mb-1">{project.owner}</div>
                  <h3 className="text-base font-semibold group-hover:text-accent-400 transition-colors">
                    {project.name}
                  </h3>
                </div>
                <div className="flex items-center gap-1 text-xs text-cyber-amber font-mono">
                  <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                  </svg>
                  {project.starsToday}
                </div>
              </div>

              <p className="text-sm text-white/50 leading-relaxed line-clamp-2 mb-4">
                {project.description}
              </p>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-xs px-2 py-0.5 rounded bg-surface-700 text-white/45">
                    {project.language}
                  </span>
                  <span className="text-xs text-white/25 font-mono">
                    ★ {project.stars.toLocaleString()}
                  </span>
                </div>

                <svg className="w-4 h-4 text-white/20 group-hover:text-accent-400 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                </svg>
              </div>
            </a>
          ))}
        </div>
      </main>
    </div>
  )
}

export default App
