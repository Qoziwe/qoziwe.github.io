'use client'

import { motion } from 'framer-motion'
import { GlassCard, GlassButton } from './glass-card'
import type { GitHubRepo } from '@/lib/github'
import { formatNumber, formatDate, formatSize } from '@/lib/github'
import {
  Star,
  GitFork,
  Eye,
  ExternalLink,
  Calendar,
  GitBranch,
  Code,
  AlertCircle,
  Globe
} from 'lucide-react'

interface ReposSectionProps {
  repos: GitHubRepo[]
}

export function ReposSection({ repos }: ReposSectionProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
      {repos.map((repo, index) => (
        <div key={repo.id}>
          <GlassCard
            className="p-6 h-full flex flex-col"
            hoverEffect
            glowColor={repo.stargazers_count > 10 ? 'purple' : 'blue'}
          >
            {/* Header */}
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1 min-w-0">
                <a
                  href={repo.html_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-lg font-semibold text-white hover:text-white/80 transition-colors truncate block"
                >
                  {repo.name}
                </a>
                {repo.language && (
                  <div className="flex items-center gap-2 mt-1">
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{
                        backgroundColor: getLanguageColor(repo.language)
                      }}
                    />
                    <span className="text-sm text-white/50">{repo.language}</span>
                  </div>
                )}
              </div>
              {repo.fork && (
                <span className="px-2 py-1 bg-white/5 rounded-lg text-xs text-white/40">
                  Fork
                </span>
              )}
            </div>

            {/* Description */}
            <p className="text-sm text-white/60 mb-4 line-clamp-2 flex-grow">
              {repo.description || 'No description available'}
            </p>

            {/* Topics */}
            {repo.topics && repo.topics.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-4">
                {repo.topics.slice(0, 4).map(topic => (
                  <motion.span
                    key={topic}
                    className="px-2.5 py-1 bg-white/[0.05] border border-white/10 rounded-full text-xs text-white/60"
                    whileHover={{
                      scale: 1.05,
                      backgroundColor: 'rgba(255,255,255,0.1)'
                    }}
                  >
                    {topic}
                  </motion.span>
                ))}
                {repo.topics.length > 4 && (
                  <span className="px-2.5 py-1 text-xs text-white/40">
                    +{repo.topics.length - 4} more
                  </span>
                )}
              </div>
            )}

            {/* Stats */}
            <div className="flex items-center gap-4 text-sm text-white/50 mb-4">
              <div className="flex items-center gap-1">
                <Star className="w-4 h-4" />
                <span>{formatNumber(repo.stargazers_count)}</span>
              </div>
              <div className="flex items-center gap-1">
                <GitFork className="w-4 h-4" />
                <span>{formatNumber(repo.forks_count)}</span>
              </div>
              <div className="flex items-center gap-1">
                <Eye className="w-4 h-4" />
                <span>{formatNumber(repo.watchers_count)}</span>
              </div>
              {repo.open_issues_count > 0 && (
                <div className="flex items-center gap-1">
                  <AlertCircle className="w-4 h-4" />
                  <span>{repo.open_issues_count}</span>
                </div>
              )}
            </div>

            {/* Meta Info */}
            <div className="grid grid-cols-2 gap-2 text-xs text-white/40 mb-4">
              <div className="flex items-center gap-1.5">
                <Calendar className="w-3 h-3" />
                <span>Created {formatDate(repo.created_at)}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <GitBranch className="w-3 h-3" />
                <span>{repo.default_branch}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Code className="w-3 h-3" />
                <span>{formatSize(repo.size)}</span>
              </div>
              {repo.license && (
                <div className="flex items-center gap-1.5">
                  <span>License: {repo.license.key.toUpperCase()}</span>
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="flex flex-col min-[400px]:flex-row gap-3 mt-auto pt-2">
              <a
                href={repo.html_url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1"
              >
                <GlassButton className="w-full text-xs py-2.5">
                  <span className="flex items-center justify-center gap-2">
                    View Repo
                    <ExternalLink className="w-3 h-3" />
                  </span>
                </GlassButton>
              </a>

              {(repo.homepage || repo.has_pages) && (
                <a
                  href={repo.homepage || `https://${repo.full_name.split('/')[0]}.github.io/${repo.name}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1"
                >
                  <GlassButton className="w-full text-xs py-2.5 bg-gradient-to-r from-blue-500/20 to-purple-500/20 border-blue-400/30">
                    <span className="flex items-center justify-center gap-2">
                      <Globe className="w-3 h-3" />
                      Live Demo
                    </span>
                  </GlassButton>
                </a>
              )}
            </div>
          </GlassCard>
        </div>
      ))}
    </div>
  )
}

function getLanguageColor(language: string): string {
  const colors: Record<string, string> = {
    JavaScript: '#f1e05a',
    TypeScript: '#3178c6',
    Python: '#3572A5',
    Java: '#b07219',
    Go: '#00ADD8',
    Rust: '#dea584',
    Ruby: '#701516',
    PHP: '#4F5D95',
    'C++': '#f34b7d',
    C: '#555555',
    'C#': '#178600',
    Swift: '#F05138',
    Kotlin: '#A97BFF',
    Dart: '#00B4AB',
    Vue: '#41b883',
    HTML: '#e34c26',
    CSS: '#563d7c',
    SCSS: '#c6538c',
    Shell: '#89e051',
    Dockerfile: '#384d54',
  }
  return colors[language] || 'oklch(0.6 0.15 270)'
}
