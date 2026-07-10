export interface Project {
  id: number
  name: string
  owner: string
  avatarUrl: string
  description: string
  stars: number
  starsToday: number
  forks: number
  language: string
  languageColor: string
  tags: string[]
  url: string
  homepage: string
  createdAt: string
  updatedAt: string
  topics: string[]
  license: string
}

export interface Category {
  key: string
  label: string
  icon: string
}

export interface FilterOptions {
  category: string
  language: string | null
  sort: 'stars' | 'updated' | 'forks' | 'newest'
  timeRange: 'today' | 'week' | 'month' | 'year'
  minStars: number
}

export interface SearchParams {
  query: string
  filters: FilterOptions
  page: number
  pageSize: number
}

export interface PaginatedResult {
  projects: Project[]
  total: number
  page: number
  pageSize: number
  hasMore: boolean
}
