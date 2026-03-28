'use client'

import { useState, useMemo } from 'react'
import { motion } from 'framer-motion'
import {
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
} from 'recharts'
import { GlassCard } from './glass-card'
import type { GitHubRepo } from '@/lib/github'
import { formatNumber, formatSize, formatDate } from '@/lib/github'
import {
  Star,
  GitFork,
  Eye,
  AlertCircle,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Code,
  TrendingUp,
  BarChart3
} from 'lucide-react'


interface AnalyticsSectionProps {
  repos: GitHubRepo[]
  languageData: { name: string; value: number; percentage: number }[]
}

type SortKey = 'name' | 'stargazers_count' | 'forks_count' | 'size' | 'open_issues_count'
type SortOrder = 'asc' | 'desc'

const COLORS = [
  'oklch(0.7 0.2 270)',
  'oklch(0.65 0.2 250)',
  'oklch(0.6 0.18 230)',
  'oklch(0.75 0.18 300)',
  'oklch(0.55 0.22 280)',
  'oklch(0.7 0.15 200)',
  'oklch(0.65 0.2 320)',
  'oklch(0.6 0.15 180)',
  'oklch(0.7 0.18 260)',
  'oklch(0.55 0.2 290)',
]

export function AnalyticsSection({ repos, languageData }: AnalyticsSectionProps) {
  const [sortKey, setSortKey] = useState<SortKey>('stargazers_count')
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc')

  const totalStats = useMemo(() => {
    return repos.reduce(
      (acc, repo) => ({
        stars: acc.stars + repo.stargazers_count,
        forks: acc.forks + repo.forks_count,
        watchers: acc.watchers + repo.watchers_count,
        issues: acc.issues + repo.open_issues_count,
        size: acc.size + repo.size,
      }),
      { stars: 0, forks: 0, watchers: 0, issues: 0, size: 0 }
    )
  }, [repos])

  const engagementData = useMemo(() => {
    return repos
      .slice(0, 10)
      .map(repo => ({
        name: repo.name.length > 12 ? repo.name.slice(0, 12) + '...' : repo.name,
        stars: repo.stargazers_count,
        forks: repo.forks_count,
      }))
  }, [repos])

  const activityData = useMemo(() => {
    const sorted = [...repos]
      .filter(r => r.pushed_at)
      .sort((a, b) => new Date(b.pushed_at).getTime() - new Date(a.pushed_at).getTime())
      .slice(0, 12)
      .reverse()

    return sorted.map(repo => ({
      name: repo.name.length > 8 ? repo.name.slice(0, 8) + '...' : repo.name,
      date: new Date(repo.pushed_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      activity: Math.log2(repo.size + 1) * 10,
    }))
  }, [repos])

  const sortedRepos = useMemo(() => {
    return [...repos].sort((a, b) => {
      const aVal = a[sortKey]
      const bVal = b[sortKey]

      if (typeof aVal === 'string' && typeof bVal === 'string') {
        return sortOrder === 'asc'
          ? aVal.localeCompare(bVal)
          : bVal.localeCompare(aVal)
      }

      const numA = typeof aVal === 'number' ? aVal : 0
      const numB = typeof bVal === 'number' ? bVal : 0

      return sortOrder === 'asc' ? numA - numB : numB - numA
    })
  }, [repos, sortKey, sortOrder])

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc')
    } else {
      setSortKey(key)
      setSortOrder('desc')
    }
  }

  const SortIcon = ({ column }: { column: SortKey }) => {
    if (sortKey !== column) return <ArrowUpDown className="w-3 h-3 text-white/30" />
    return sortOrder === 'asc'
      ? <ArrowUp className="w-3 h-3 text-white/70" />
      : <ArrowDown className="w-3 h-3 text-white/70" />
  }

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="liquid-glass relative z-0 rounded-xl p-3 shadow-xl">

          <p className="text-white/80 text-sm font-medium mb-1">{label}</p>
          {payload.map((entry: any, index: number) => (
            <p key={index} className="text-white/60 text-xs">
              {entry.name}: {formatNumber(entry.value)}
            </p>
          ))}
        </div>
      )
    }
    return null
  }

  return (
    <div className="space-y-6">
      {/* Stats Overview */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {[
          { label: 'Total Stars', value: totalStats.stars, icon: Star, color: 'from-yellow-500/20 to-orange-500/20' },
          { label: 'Total Forks', value: totalStats.forks, icon: GitFork, color: 'from-blue-500/20 to-cyan-500/20' },
          { label: 'Watchers', value: totalStats.watchers, icon: Eye, color: 'from-purple-500/20 to-pink-500/20' },
          { label: 'Open Issues', value: totalStats.issues, icon: AlertCircle, color: 'from-red-500/20 to-orange-500/20' },
          { label: 'Total Size', value: formatSize(totalStats.size), icon: Code, color: 'from-green-500/20 to-teal-500/20', isString: true },
        ].map((stat, i) => (
          <div key={stat.label}>
            <GlassCard className={`p-4 bg-gradient-to-br ${stat.color}`}>
              <div className="flex items-center gap-3">
                <stat.icon className="w-5 h-5 text-white/60" />
                <div>
                  <div className="text-xl font-bold text-white">
                    {stat.isString ? stat.value : formatNumber(stat.value as number)}
                  </div>
                  <div className="text-xs text-white/50">{stat.label}</div>
                </div>
              </div>
            </GlassCard>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Language Distribution */}
        <div>
          <GlassCard className="p-6 h-full">
            <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
              <Code className="w-5 h-5 text-white/60" />
              Language Distribution
            </h3>
            <div className="flex flex-col sm:flex-row items-center gap-6">
              <div className="w-48 h-48 shrink-0">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={languageData}
                      cx="50%"
                      cy="50%"
                      innerRadius={40}
                      outerRadius={70}
                      paddingAngle={2}
                      dataKey="value"
                    >
                      {languageData.map((_, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={COLORS[index % COLORS.length]}
                          stroke="transparent"
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      content={({ active, payload }) => {
                        if (active && payload && payload.length) {
                          const data = payload[0].payload as { name: string; percentage: number }
                          return (
                            <div className="liquid-glass relative z-0 rounded-xl p-3">

                              <p className="text-white text-sm font-medium mb-2">{data.name}</p>
                              <p className="text-white/60 text-xs">{data.percentage}%</p>
                            </div>
                          )
                        }
                        return null
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="w-full sm:flex-1 space-y-2">
                {languageData.slice(0, 6).map((lang, i) => (
                  <div key={lang.name} className="flex items-center gap-2">
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: COLORS[i % COLORS.length] }}
                    />
                    <span className="text-sm text-white/70 flex-1">{lang.name}</span>
                    <span className="text-sm text-white/50">{lang.percentage}%</span>
                  </div>
                ))}
              </div>
            </div>
          </GlassCard>
        </div>

        {/* Engagement Chart */}
        <div>
          <GlassCard className="p-6 h-full">
            <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-white/60" />
              Top Repositories Engagement
            </h3>
            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={engagementData} layout="vertical">
                  <XAxis type="number" hide />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={80}
                    tick={{ fill: 'rgba(255,255,255,0.5)', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip content={CustomTooltip} />
                  <Bar dataKey="stars" fill="oklch(0.7 0.2 270)" radius={[0, 4, 4, 0]} name="Stars" />
                  <Bar dataKey="forks" fill="oklch(0.6 0.2 250)" radius={[0, 4, 4, 0]} name="Forks" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </GlassCard>
        </div>
      </div>

      {/* Activity Timeline */}
      <div>
        <GlassCard className="p-6">
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-white/60" />
            Recent Activity Timeline
          </h3>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={activityData}>
                <defs>
                  <linearGradient id="activityGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="oklch(0.7 0.2 270)" stopOpacity={0.5} />
                    <stop offset="100%" stopColor="oklch(0.6 0.2 250)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis
                  dataKey="date"
                  tick={{ fill: 'rgba(255,255,255,0.5)', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis hide />
                <Tooltip content={CustomTooltip} />
                <Area
                  type="monotone"
                  dataKey="activity"
                  stroke="oklch(0.7 0.2 270)"
                  fill="url(#activityGradient)"
                  strokeWidth={2}
                  name="Activity"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>
      </div>

      {/* Repository Table */}
      <div>
        <GlassCard className="p-6">
          <h3 className="text-lg font-semibold text-white mb-4">All Repositories</h3>
          <div className="overflow-x-auto pb-4">
            <table className="w-full min-w-[600px]">
              <thead>
                <tr className="border-b border-white/10">
                  {[
                    { key: 'name' as SortKey, label: 'Name' },
                    { key: 'stargazers_count' as SortKey, label: 'Stars' },
                    { key: 'forks_count' as SortKey, label: 'Forks' },
                    { key: 'size' as SortKey, label: 'Size' },
                    { key: 'open_issues_count' as SortKey, label: 'Issues' },
                  ].map(col => (
                    <th
                      key={col.key}
                      className="text-left py-3 px-4 text-xs font-medium text-white/50 uppercase tracking-wider cursor-pointer hover:text-white/70 transition-colors"
                      onClick={() => handleSort(col.key)}
                    >
                      <div className="flex items-center gap-2">
                        {col.label}
                        <SortIcon column={col.key} />
                      </div>
                    </th>
                  ))}
                  <th className="text-left py-3 px-4 text-xs font-medium text-white/50 uppercase tracking-wider">
                    License
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {sortedRepos.map((repo, i) => (
                  <tr
                    key={repo.id}
                    className="hover:bg-white/[0.02] transition-colors"
                  >
                    <td className="py-3 px-4">
                      <a
                        href={repo.html_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-white/80 hover:text-white transition-colors font-medium"
                      >
                        {repo.name}
                      </a>
                      {repo.language && (
                        <span className="ml-2 text-xs text-white/40">{repo.language}</span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-white/60">
                      <div className="flex items-center gap-1">
                        <Star className="w-3 h-3" />
                        {formatNumber(repo.stargazers_count)}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-white/60">
                      <div className="flex items-center gap-1">
                        <GitFork className="w-3 h-3" />
                        {formatNumber(repo.forks_count)}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-white/60 text-sm">
                      {formatSize(repo.size)}
                    </td>
                    <td className="py-3 px-4 text-white/60">
                      {repo.open_issues_count}
                    </td>
                    <td className="py-3 px-4 text-white/50 text-sm">
                      {repo.license?.name || '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </GlassCard>
      </div>
    </div>
  )
}
