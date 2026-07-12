export interface GitHubProject {
  id: string
  name: string
  owner: string
  fullName: string
  language: string
  stars: number
  forks: number
  starsToday: number
  starsThisWeek: number
  starsThisMonth: number
  growthRate: number
  description: string
  description_zh?: string
  topics: string[]
  createdAt: string
  url: string
  rank: 'daily' | 'weekly' | 'monthly'
}

export type SortKey = 'starsToday' | 'starsThisWeek' | 'starsThisMonth' | 'stars' | 'growthRate'

export type NavMode = 'all' | 'today' | 'blackHorses' | 'favorites'

export type SearchMode = 'local' | 'global'

export interface FilterState {
  navMode: NavMode
  activeTopic: string | null
  sortBy: SortKey
  search: string
}

export interface TrendingData {
  generatedAt: string
  source: string
  totalProjects: number
  projects: GitHubProject[]
}

export interface CategoryItem {
  key: string
  label: string
  count: number
}

export interface GlobalSearchResult {
  id: number
  fullName: string
  owner: string
  name: string
  description: string
  stars: number
  forks: number
  language: string
  url: string
  topics: string[]
  createdAt: string
}
