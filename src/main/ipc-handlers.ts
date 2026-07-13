import { ipcMain, app } from 'electron'
import { join } from 'path'
import { existsSync, mkdirSync, readdirSync, copyFileSync, statSync, unlinkSync, writeFileSync } from 'fs'
import { MOCK_PROJECTS } from './services/mock-data'
import type { Project, FilterOptions, PaginatedResult } from './services/types'
import { installUpdateAndQuit } from './auto-updater'

const DATA_DIR = join(app.getAppPath(), 'src', 'data')
const ARCHIVE_DIR = join(DATA_DIR, 'archive')

function ensureArchiveDir() {
  if (!existsSync(ARCHIVE_DIR)) {
    mkdirSync(ARCHIVE_DIR, { recursive: true })
  }
}

function archiveTrendingData() {
  ensureArchiveDir()
  const srcPath = join(DATA_DIR, 'trending-data.json')
  if (!existsSync(srcPath)) return false

  const today = new Date()
  const yyyy = today.getFullYear()
  const mm = String(today.getMonth() + 1).padStart(2, '0')
  const dd = String(today.getDate()).padStart(2, '0')
  const dstPath = join(ARCHIVE_DIR, `${yyyy}-${mm}-${dd}.json`)

  // Don't overwrite today's archive if it already exists
  if (!existsSync(dstPath)) {
    copyFileSync(srcPath, dstPath)
  }

  // Cleanup: keep only last 30 days
  const files = readdirSync(ARCHIVE_DIR)
    .filter(f => f.endsWith('.json'))
    .map(f => ({
      name: f,
      path: join(ARCHIVE_DIR, f),
      mtime: statSync(join(ARCHIVE_DIR, f)).mtime.getTime(),
    }))
    .sort((a, b) => b.mtime - a.mtime)

  const cutoff = Date.now() - 30 * 24 * 60 * 60 * 1000
  for (const file of files.slice(30)) {
    if (file.mtime < cutoff) {
      try { unlinkSync(file.path) } catch { /* ignore */ }
    }
  }

  return true
}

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

  // 归档数据
  ipcMain.handle('archive-data', () => {
    return archiveTrendingData()
  })

  // 保存分享卡片到下载目录
  ipcMain.handle('save-share-card', (_event, params: { base64Data: string; filename: string }) => {
    try {
      const downloadsPath = app.getPath('downloads')
      const filePath = join(downloadsPath, params.filename)
      const buffer = Buffer.from(params.base64Data, 'base64')
      writeFileSync(filePath, buffer)
      return { success: true, path: filePath }
    } catch (err: any) {
      return { success: false, error: err.message }
    }
  })

  // 安装更新并退出
  ipcMain.handle('install-update', () => {
    installUpdateAndQuit()
  })
}
