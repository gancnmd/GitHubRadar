import { useState, useRef, useEffect } from 'react'
import type { GitHubProject, TrendingData } from '../types'

interface Props {
  projects: GitHubProject[]
  data: TrendingData | null
  searchQuery: string
  navMode: string
  activeTopic: string | null
  sortBy: string
}

export default function ExportMenu({ projects, data, searchQuery, navMode, activeTopic, sortBy }: Props) {
  const [open, setOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    if (open) document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [open])

  const exportMarkdown = () => {
    if (projects.length === 0) return

    // Group by language
    const groups = new Map<string, GitHubProject[]>()
    for (const p of projects) {
      const lang = p.language || 'Other'
      if (!groups.has(lang)) groups.set(lang, [])
      groups.get(lang)!.push(p)
    }

    let md = '# 开源指南针 - 项目导出\n\n'
    md += `> 导出时间：${new Date().toLocaleString('zh-CN')}\n`
    md += `> 筛选条件：${navMode === 'favorites' ? '我的收藏' : navMode === 'blackHorses' ? '黑马' : navMode === 'today' ? '今日最热' : activeTopic || '全部'} · 排序：${sortBy} · 搜索：${searchQuery || '无'}\n`
    md += `> 共 ${projects.length} 个项目\n\n`

    for (const [lang, projs] of groups) {
      md += `## ${lang} (${projs.length})\n\n`
      for (const p of projs) {
        md += `### [${p.name}](${p.url})\n\n`
        md += `- **描述**：${p.description}\n`
        md += `- **⭐**：${p.stars.toLocaleString()} | 今日 +${p.starsToday} | 本周 +${p.starsThisWeek} | 月 +${p.starsThisMonth}\n`
        md += `- **语言**：${p.language}\n`
        if (p.topics.length > 0) {
          md += `- **标签**：${p.topics.map(t => `\`${t}\``).join(' ')}\n`
        }
        md += '\n'
      }
    }

    downloadFile(md, 'githubradar-export.md', 'text/markdown')
    setOpen(false)
  }

  const exportJson = () => {
    const exportData = {
      exportedAt: new Date().toISOString(),
      filters: { navMode, activeTopic, sortBy, searchQuery },
      totalProjects: projects.length,
      projects,
    }
    downloadFile(JSON.stringify(exportData, null, 2), 'githubradar-export.json', 'application/json')
    setOpen(false)
  }

  const downloadFile = (content: string, filename: string, mime: string) => {
    const blob = new Blob([content], { type: mime })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  return (
    <div ref={menuRef} className="relative shrink-0">
      <button
        onClick={() => setOpen(!open)}
        className="h-7 px-3 rounded-md border border-white/[0.06] flex items-center gap-1.5
          text-[10px] text-text-tertiary hover:text-text-secondary hover:border-white/[0.12]
          transition-all duration-300"
        title="导出"
      >
        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3"/>
        </svg>
        导出
        <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
          className={`transition-transform duration-200 ${open ? 'rotate-180' : ''}`}>
          <path strokeLinecap="round" d="M6 9l6 6 6-6"/>
        </svg>
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-1 w-40 py-1 rounded-lg bg-[#111522] border border-white/[0.06] shadow-xl z-50">
          <button
            onClick={exportMarkdown}
            className="w-full px-3 py-2 text-left text-[11px] text-text-secondary hover:text-text-primary hover:bg-white/[0.04] transition-colors flex items-center gap-2">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/>
              <path strokeLinecap="round" d="M14 2v6h6M16 13H8M16 17H8M10 9H8"/>
            </svg>
            导出 Markdown
          </button>
          <button
            onClick={exportJson}
            className="w-full px-3 py-2 text-left text-[11px] text-text-secondary hover:text-text-primary hover:bg-white/[0.04] transition-colors flex items-center gap-2">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/>
              <path strokeLinecap="round" d="M14 2v6h6M12 18v-6M9 15l3-3 3 3"/>
            </svg>
            导出 JSON
          </button>
        </div>
      )}
    </div>
  )
}
