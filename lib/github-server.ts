// Server-side GitHub API utilities for build-time data fetching
import { type GitHubUser, type GitHubRepo, aggregateLanguages, type LanguageStats } from './github'

const GH_PAT = process.env.GH_PAT
const USERNAME = 'Qoziwe'
const REPO_NAMES = ['Eventum', 'AmadeusX', 'Domosphere', 'ChanForum', 'Morphora', 'Space']

// Build-time debug: check if token is available
console.log(`[github-server] GH_PAT available: ${!!GH_PAT} (length: ${GH_PAT?.length ?? 0})`)

function githubHeaders() {
    const headers: Record<string, string> = {
        'Accept': 'application/vnd.github.v3+json',
        'User-Agent': 'Qoziwe-Portfolio/1.0',
    }
    if (GH_PAT) {
        headers['Authorization'] = `Bearer ${GH_PAT}`
    }
    return headers
}

async function ghFetch(url: string) {
    const res = await fetch(url, { headers: githubHeaders() })
    if (!res.ok) {
        const text = await res.text().catch(() => res.statusText)
        throw new Error(`GitHub API error ${res.status}: ${text}`)
    }
    return res.json()
}

async function ghFetchText(url: string) {
    const res = await fetch(url, {
        headers: { ...githubHeaders(), 'Accept': 'application/vnd.github.v3.raw' },
    })
    if (!res.ok) return null
    return res.text()
}

async function fetchContributions(username: string) {
    if (!GH_PAT) return { weeks: [], total: 0 }

    const query = `
    query($username: String!) {
      user(login: $username) {
        contributionsCollection {
          contributionCalendar {
            totalContributions
            weeks {
              contributionDays {
                contributionCount
                date
              }
            }
          }
        }
      }
    }
  `

    const graphqlRes = await fetch('https://api.github.com/graphql', {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${GH_PAT}`,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ query, variables: { username } }),
    })

    if (!graphqlRes.ok) return { weeks: [], total: 0 }

    const graphqlData = await graphqlRes.json()
    const calendar = graphqlData?.data?.user?.contributionsCollection?.contributionCalendar
    if (!calendar) return { weeks: [], total: 0 }

    const weeks = calendar.weeks.map((week: any) =>
        week.contributionDays.map((day: any) => day.contributionCount)
    )

    return { weeks, total: calendar.totalContributions }
}

export async function getDashboardData() {
    try {
        const [userData, allRepos, readmeResult] = await Promise.all([
            ghFetch(`https://api.github.com/users/${USERNAME}`) as Promise<GitHubUser>,
            ghFetch(`https://api.github.com/users/${USERNAME}/repos?per_page=100&sort=updated`) as Promise<GitHubRepo[]>,
            ghFetchText(`https://api.github.com/repos/${USERNAME}/${USERNAME}/readme`),
        ])

        // Filter and sort repos
        const repoNameSet = new Set(REPO_NAMES.map(n => n.toLowerCase()))
        const filteredRepos = allRepos.filter(r => repoNameSet.has(r.name.toLowerCase()))
        const sortedRepos = filteredRepos.sort((a, b) => b.stargazers_count - a.stargazers_count)

        // Fetch languages
        const languageResults = await Promise.all(
            sortedRepos.map(repo =>
                ghFetch(`https://api.github.com/repos/${USERNAME}/${repo.name}/languages`).catch(() => ({})) as Promise<LanguageStats>
            )
        )
        const languageData = aggregateLanguages(languageResults)

        // Fetch contributions
        const contributions = await fetchContributions(USERNAME)

        return {
            user: userData,
            repos: sortedRepos,
            readme: readmeResult,
            contributions: contributions.weeks,
            languageData,
        }
    } catch (error) {
        console.error('Error fetching dashboard data:', error)
        return null
    }
}
