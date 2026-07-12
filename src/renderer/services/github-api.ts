import type { GlobalSearchResult } from '../types'

interface GitHubSearchResponse {
  total_count: number
  items: GitHubSearchItem[]
}

interface GitHubSearchItem {
  id: number
  full_name: string
  owner: { login: string }
  name: string
  description: string | null
  stargazers_count: number
  forks_count: number
  language: string | null
  html_url: string
  topics: string[]
  created_at: string
}

const GITHUB_API = 'https://api.github.com/search/repositories'

export async function searchGitHub(query: string): Promise<GlobalSearchResult[]> {
  const url = `${GITHUB_API}?q=${encodeURIComponent(query)}&sort=stars&order=desc&per_page=30`
  const resp = await fetch(url)

  if (resp.status === 403) {
    const remaining = resp.headers.get('X-RateLimit-Remaining')
    if (remaining === '0') {
      throw new Error('RATE_LIMITED')
    }
  }

  if (!resp.ok) {
    throw new Error(`GitHub API error: ${resp.status}`)
  }

  const data: GitHubSearchResponse = await resp.json()

  return data.items.map(item => ({
    id: item.id,
    fullName: item.full_name,
    owner: item.owner.login,
    name: item.name,
    description: item.description || '',
    stars: item.stargazers_count,
    forks: item.forks_count,
    language: item.language || 'Unknown',
    url: item.html_url,
    topics: item.topics || [],
    createdAt: item.created_at,
  }))
}
