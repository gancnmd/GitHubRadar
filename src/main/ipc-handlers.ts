import { ipcMain } from 'electron'
import { MOCK_PROJECTS } from './services/mock-data'
import type { Project, FilterOptions, PaginatedResult } from './services/types'

const ALL_TAGS = Array.from(new Set(MOCK_PROJECTS.flatMap(p => p.tags)))
const ALL_LANGUAGES = Array.from(new Set(MOCK_PROJECTS.map(p => p.language)))

function filterProjects(projects: Project[], filters: FilterOptions): Project[] {
  return projects.filter(p => {
    if (filters.category && filters.category !== 'all') {
      if (!p.tags.includes(filters.category)) return false
    }
    if (filters.language && p.language !== filters.language) return false
    if (filters.minStars > 0 && p.stars < filters.minStars) return false
    return true
  })
}

function sortProjects(projects: Project[], sort: FilterOptions['sort']): Project[] {
  switch (sort) {
    case 'stars': return [...projects].sort((a, b) => b.stars - a.stars)
    case 'forks': return [...projects].sort((a, b) => b.forks - a.forks)
    case 'newest': return [...projects].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    case 'updated': return [...projects].sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    default: return projects
  }
}

export function registerIpcHandlers() {
  // 获取项目列表（分页+筛选）
  ipcMain.handle('get-projects', (_event, params: {
    filters: FilterOptions
    page: number
    pageSize: number
  }) => {
    let filtered = filterProjects(MOCK_PROJECTS, params.filters)
    const sorted = sortProjects(filtered, params.filters.sort)
    const start = (params.page - 1) * params.pageSize
    const paged = sorted.slice(start, start + params.pageSize)

    const result: PaginatedResult = {
      projects: paged,
      total: sorted.length,
      page: params.page,
      pageSize: params.pageSize,
      hasMore: start + params.pageSize < sorted.length,
    }
    return result
  })

  // 搜索项目
  ipcMain.handle('search-projects', (_event, params: {
    query: string
    filters: FilterOptions
    page: number
    pageSize: number
  }) => {
    const q = params.query.toLowerCase()
    let results = MOCK_PROJECTS.filter(p =>
      p.name.toLowerCase().includes(q) ||
      p.description.toLowerCase().includes(q) ||
      p.owner.toLowerCase().includes(q) ||
      p.topics.some(t => t.toLowerCase().includes(q))
    )

    results = filterProjects(results, params.filters)
    results = sortProjects(results, params.filters.sort)

    const start = (params.page - 1) * params.pageSize
    const paged = results.slice(start, start + params.pageSize)

    return {
      projects: paged,
      total: results.length,
      page: params.page,
      pageSize: params.pageSize,
      hasMore: start + params.pageSize < results.length,
    }
  })

  // 获取单个项目详情
  ipcMain.handle('get-project-detail', (_event, id: number) => {
    return MOCK_PROJECTS.find(p => p.id === id) || null
  })

  // 获取所有可用标签
  ipcMain.handle('get-tags', () => ALL_TAGS)

  // 获取所有可用语言
  ipcMain.handle('get-languages', () => ALL_LANGUAGES)

  // 获取应用版本
  ipcMain.handle('get-app-version', () => '1.0.0')
}
