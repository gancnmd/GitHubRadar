import type { GitHubProject, TrendingData, CategoryItem } from '../types'

let cachedData: TrendingData | null = null

export async function loadProjects(): Promise<TrendingData> {
  if (cachedData) return cachedData

  const resp = await fetch('./data/trending-data.json')
  if (!resp.ok) throw new Error(`Failed to load trending data: ${resp.status}`)
  cachedData = await resp.json()
  return cachedData!
}

export function clearCache(): void {
  cachedData = null
}

export function extractCategories(projects: GitHubProject[]): CategoryItem[] {
  const topicCount: Record<string, number> = {}

  for (const p of projects) {
    for (const topic of p.topics) {
      topicCount[topic] = (topicCount[topic] || 0) + 1
    }
  }

  // 只保留出现 >= 2 次的标签，按频次降序
  const entries = Object.entries(topicCount)
    .filter(([, count]) => count >= 2)
    .sort((a, b) => b[1] - a[1])

  return entries.map(([topic]) => ({
    key: topic,
    label: topic,
  }))
}

export function filterByTopic(projects: GitHubProject[], topic: string): GitHubProject[] {
  return projects.filter(p => p.topics.includes(topic))
}

export function filterByRank(projects: GitHubProject[], rank: 'daily' | 'weekly' | 'monthly'): GitHubProject[] {
  return projects.filter(p => p.rank === rank)
}

export function sortProjects(projects: GitHubProject[], sortBy: string): GitHubProject[] {
  const sorted = [...projects]
  switch (sortBy) {
    case 'starsToday':
      return sorted.sort((a, b) => b.starsToday - a.starsToday)
    case 'starsThisWeek':
      return sorted.sort((a, b) => b.starsThisWeek - a.starsThisWeek)
    case 'starsThisMonth':
      return sorted.sort((a, b) => b.starsThisMonth - a.starsThisMonth)
    case 'stars':
      return sorted.sort((a, b) => b.stars - a.stars)
    case 'createdAt':
      return sorted.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    default:
      return sorted.sort((a, b) => b.starsThisMonth - a.starsThisMonth)
  }
}

export function searchProjects(projects: GitHubProject[], query: string): GitHubProject[] {
  if (!query.trim()) return projects
  const q = query.toLowerCase()
  return projects.filter(p =>
    p.name.toLowerCase().includes(q) ||
    p.description.toLowerCase().includes(q) ||
    p.owner.toLowerCase().includes(q) ||
    p.language.toLowerCase().includes(q) ||
    p.topics.some(t => t.toLowerCase().includes(q)) ||
    p.fullName.toLowerCase().includes(q)
  )
}
