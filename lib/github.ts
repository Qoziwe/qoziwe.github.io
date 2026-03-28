// Types and utility helpers only — all GitHub API calls go through /api/github route

export interface GitHubUser {
  login: string
  id: number
  avatar_url: string
  html_url: string
  name: string | null
  company: string | null
  blog: string | null
  location: string | null
  email: string | null
  hireable: boolean | null
  bio: string | null
  twitter_username: string | null
  public_repos: number
  public_gists: number
  followers: number
  following: number
  created_at: string
  updated_at: string
}

export interface GitHubRepo {
  id: number
  name: string
  full_name: string
  html_url: string
  description: string | null
  fork: boolean
  created_at: string
  updated_at: string
  pushed_at: string
  homepage: string | null
  size: number
  stargazers_count: number
  watchers_count: number
  language: string | null
  forks_count: number
  open_issues_count: number
  license: { key: string; name: string } | null
  topics: string[]
  visibility: string
  default_branch: string
  has_pages: boolean
  subscribers_count?: number
}

export interface LanguageStats {
  [language: string]: number
}

export function aggregateLanguages(
  languageData: LanguageStats[]
): { name: string; value: number; percentage: number }[] {
  const aggregated: LanguageStats = {}
  languageData.forEach(repoLangs => {
    Object.entries(repoLangs).forEach(([lang, bytes]) => {
      aggregated[lang] = (aggregated[lang] || 0) + bytes
    })
  })
  const total = Object.values(aggregated).reduce((sum, val) => sum + val, 0)
  return Object.entries(aggregated)
    .map(([name, value]) => ({
      name,
      value,
      percentage: total > 0 ? Math.round((value / total) * 1000) / 10 : 0,
    }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 10)
}

export function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

export function formatNumber(num: number): string {
  if (num >= 1_000_000) return (num / 1_000_000).toFixed(1) + 'M'
  if (num >= 1_000) return (num / 1_000).toFixed(1) + 'K'
  return num.toString()
}

export function formatSize(sizeInKB: number): string {
  if (sizeInKB >= 1024 * 1024) return (sizeInKB / (1024 * 1024)).toFixed(1) + ' GB'
  if (sizeInKB >= 1024) return (sizeInKB / 1024).toFixed(1) + ' MB'
  return sizeInKB + ' KB'
}
