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

/** 从所有项目 topics 中提取高频标签（>=2 次），按频次降序 */
export function extractCategories(projects: GitHubProject[]): CategoryItem[] {
  const topicCount: Record<string, number> = {}

  for (const p of projects) {
    for (const topic of p.topics) {
      topicCount[topic] = (topicCount[topic] || 0) + 1
    }
  }

  return Object.entries(topicCount)
    .filter(([, count]) => count >= 2)
    .sort((a, b) => b[1] - a[1])
    .map(([topic, count]) => ({ key: topic, label: topic, count }))
}

/** 黑马发现：低总Star(< 3000)但单日增速 > 3% */
export function extractBlackHorses(projects: GitHubProject[]): GitHubProject[] {
  return projects
    .filter(p => p.stars < 3000 && p.growthRate > 3)
    .sort((a, b) => b.growthRate - a.growthRate)
}

export function filterByTopic(projects: GitHubProject[], topic: string): GitHubProject[] {
  return projects.filter(p => p.topics.includes(topic))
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
    case 'growthRate':
      return sorted.sort((a, b) => b.growthRate - a.growthRate)
    default:
      return sorted.sort((a, b) => b.starsToday - a.starsToday)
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
