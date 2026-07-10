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
  description: string
  topics: string[]
  createdAt: string
  url: string
  rank: 'daily' | 'weekly' | 'monthly'
}

export type SortKey = 'stars' | 'starsToday' | 'starsThisWeek' | 'starsThisMonth' | 'createdAt'

export interface FilterState {
  category: string        // topic filter or 'all' / 'today'
  sortBy: SortKey
  search: string
}

export interface TrendingData {
  generatedAt: string
  totalProjects: number
  projects: GitHubProject[]
}

export interface CategoryItem {
  key: string
  label: string
}
