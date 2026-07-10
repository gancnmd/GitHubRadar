interface Project {
  id: number; name: string; owner: string; avatarUrl: string; description: string
  stars: number; starsToday: number; forks: number; language: string; languageColor: string
  tags: string[]; url: string; homepage: string; createdAt: string; updatedAt: string
  topics: string[]; license: string
}

interface FilterOptions {
  category: string; language: string | null; sort: 'stars' | 'updated' | 'forks' | 'newest'
  timeRange: 'today' | 'week' | 'month' | 'year'; minStars: number
}

interface PaginatedResult {
  projects: Project[]; total: number; page: number; pageSize: number; hasMore: boolean
}

interface ElectronAPI {
  getProjects: (filters: FilterOptions, page: number, pageSize: number) => Promise<PaginatedResult>
  searchProjects: (query: string, filters: FilterOptions, page: number, pageSize: number) => Promise<PaginatedResult>
  getProjectDetail: (id: number) => Promise<Project | null>
  getTags: () => Promise<string[]>
  getLanguages: () => Promise<string[]>
  getAppVersion: () => Promise<string>
}

declare global {
  interface Window {
    api: ElectronAPI
  }
}

export {}
