import { contextBridge, ipcRenderer } from 'electron'

export interface Project {
  id: number; name: string; owner: string; avatarUrl: string; description: string
  stars: number; starsToday: number; forks: number; language: string; languageColor: string
  tags: string[]; url: string; homepage: string; createdAt: string; updatedAt: string
  topics: string[]; license: string
}

export interface FilterOptions {
  category: string; language: string | null; sort: 'stars' | 'updated' | 'forks' | 'newest'
  timeRange: 'today' | 'week' | 'month' | 'year'; minStars: number
}

export interface PaginatedResult {
  projects: Project[]; total: number; page: number; pageSize: number; hasMore: boolean
}

contextBridge.exposeInMainWorld('api', {
  getProjects: (filters: FilterOptions, page: number, pageSize: number): Promise<PaginatedResult> =>
    ipcRenderer.invoke('get-projects', { filters, page, pageSize }),

  searchProjects: (query: string, filters: FilterOptions, page: number, pageSize: number): Promise<PaginatedResult> =>
    ipcRenderer.invoke('search-projects', { query, filters, page, pageSize }),

  getProjectDetail: (id: number): Promise<Project | null> =>
    ipcRenderer.invoke('get-project-detail', id),

  getTags: (): Promise<string[]> =>
    ipcRenderer.invoke('get-tags'),

  getLanguages: (): Promise<string[]> =>
    ipcRenderer.invoke('get-languages'),

  getAppVersion: (): Promise<string> =>
    ipcRenderer.invoke('get-app-version'),

  archiveData: (): Promise<boolean> =>
    ipcRenderer.invoke('archive-data'),

  saveShareCard: (base64Data: string, filename: string): Promise<{ success: boolean; path?: string; error?: string }> =>
    ipcRenderer.invoke('save-share-card', { base64Data, filename }),

  // Phase 7: Auto update listeners
  onUpdateAvailable: (cb: (data: any) => void) =>
    ipcRenderer.on('update-available', (_event, data) => cb(data)),

  onUpdateProgress: (cb: (data: any) => void) =>
    ipcRenderer.on('update-download-progress', (_event, data) => cb(data)),

  onUpdateDownloaded: (cb: () => void) =>
    ipcRenderer.on('update-downloaded', () => cb()),

  onUpdateError: (cb: (data: any) => void) =>
    ipcRenderer.on('update-error', (_event, data) => cb(data)),

  installUpdate: () =>
    ipcRenderer.invoke('install-update'),
})
