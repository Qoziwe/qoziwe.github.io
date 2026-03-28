'use client'
// profile-section v3
import { motion } from 'framer-motion'
import ReactMarkdown from 'react-markdown'
import rehypeRaw from 'rehype-raw'
import rehypeSanitize from 'rehype-sanitize'
import { GlassCard } from './glass-card'
import { ContributionMap } from './contribution-map'
import type { GitHubUser } from '@/lib/github'
import { formatDate, formatNumber } from '@/lib/github'
import {
  MapPin,
  Link as LinkIcon,
  Building2,
  Twitter,
  Mail,
  GitFork,
  Calendar,
  Briefcase,
} from 'lucide-react'

interface ProfileSectionProps {
  user: GitHubUser
  readme: string | null
  contributions: number[][]
}

/** Strip HTML comments and bare block-level tags that GitHub READMEs use
 *  for alignment — react-markdown renders them as literal text. */
function sanitizeReadme(raw: string): string {
  return raw
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/^<\/?(div|p|center|details|summary|br)[^>]*>\s*$/gim, '')
    .trim()
}

function resolveAbsoluteImages(raw: string, username: string): string {
  const baseUrl = `https://raw.githubusercontent.com/${username}/${username}/main/`

  let resolved = raw.replace(/!\[([^\]]*)\]\(([^)]+)\)/g, (match, alt, src) => {
    if (src.startsWith('http') || src.startsWith('data:')) return match
    const cleanSrc = src.replace(/^\/+/, '')
    return `![${alt}](${baseUrl}${cleanSrc})`
  })

  resolved = resolved.replace(/<img\s+([^>]*?)src=["']([^"']+)["']([^>]*)>/gi, (match, before, src, after) => {
    if (src.startsWith('http') || src.startsWith('data:')) return match
    const cleanSrc = src.replace(/^\/+/, '')
    return `<img ${before}src="${baseUrl}${cleanSrc}"${after}>`
  })

  return resolved
}

export function ProfileSection({ user, readme, contributions }: ProfileSectionProps) {
  const cleanReadme = readme ? resolveAbsoluteImages(sanitizeReadme(readme), user.login) : null

  return (
    <div className="flex flex-col lg:flex-row gap-6 items-start w-full max-w-full">
      {/* Profile Card — sticky sidebar */}
      <div className="w-full lg:w-80 shrink-0 lg:sticky lg:top-6 lg:self-start">
        <div>
          <GlassCard className="p-6" floating>
            <div className="flex flex-col items-center text-center">
              {/* Avatar */}
              <motion.div
                className="relative mb-4"
                whileHover={{ scale: 1.05 }}
                transition={{ type: 'spring', stiffness: 300 }}
              >
                <div className="w-32 h-32 rounded-full overflow-hidden border-2 border-white/20 shadow-[0_0_30px_rgba(100,150,255,0.3)]">
                  <img
                    src={user.avatar_url}
                    alt={user.name || user.login}
                    className="w-full h-full object-cover"
                  />
                </div>
                {user.hireable && (
                  <div className="absolute -bottom-1 -right-1 px-2 py-1 bg-green-500/20 border border-green-400/30 rounded-full text-xs text-green-400 font-medium">
                    Hireable
                  </div>
                )}
              </motion.div>

              {/* Name & Username */}
              <h2 className="text-2xl font-bold text-white mb-1">
                {user.name || user.login}
              </h2>
              <a
                href={user.html_url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-white/50 hover:text-white/70 transition-colors mb-4"
              >
                @{user.login}
              </a>

              {/* Bio */}
              {user.bio && (
                <p className="text-white/70 text-sm mb-6 leading-relaxed">
                  {user.bio}
                </p>
              )}

              {/* Stats */}
              <div className="grid grid-cols-3 gap-2 sm:gap-4 w-full mb-6">
                <div className="text-center">
                  <div className="text-xl font-bold text-white">
                    {formatNumber(user.followers)}
                  </div>
                  <div className="text-xs text-white/50">Followers</div>
                </div>
                <div className="text-center">
                  <div className="text-xl font-bold text-white">
                    {formatNumber(user.following)}
                  </div>
                  <div className="text-xs text-white/50">Following</div>
                </div>
                <div className="text-center">
                  <div className="text-xl font-bold text-white">
                    {user.public_repos}
                  </div>
                  <div className="text-xs text-white/50">Repos</div>
                </div>
              </div>

              {/* Details */}
              <div className="w-full space-y-3 text-sm">
                {user.company && (
                  <div className="flex items-center gap-3 text-white/60">
                    <Building2 className="w-4 h-4 text-white/40" />
                    <span>{user.company}</span>
                  </div>
                )}
                {user.location && (
                  <div className="flex items-center gap-3 text-white/60">
                    <MapPin className="w-4 h-4 text-white/40" />
                    <span>{user.location}</span>
                  </div>
                )}
                {user.blog && (
                  <a
                    href={user.blog.startsWith('http') ? user.blog : `https://${user.blog}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 text-white/60 hover:text-white/80 transition-colors"
                  >
                    <LinkIcon className="w-4 h-4 text-white/40" />
                    <span className="truncate">{user.blog}</span>
                  </a>
                )}
                {user.twitter_username && (
                  <a
                    href={`https://twitter.com/${user.twitter_username}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 text-white/60 hover:text-white/80 transition-colors"
                  >
                    <Twitter className="w-4 h-4 text-white/40" />
                    <span>@{user.twitter_username}</span>
                  </a>
                )}
                {user.email && (
                  <a
                    href={`mailto:${user.email}`}
                    className="flex items-center gap-3 text-white/60 hover:text-white/80 transition-colors"
                  >
                    <Mail className="w-4 h-4 text-white/40" />
                    <span>{user.email}</span>
                  </a>
                )}
                <div className="flex items-center gap-3 text-white/60">
                  <Calendar className="w-4 h-4 text-white/40" />
                  <span>Joined {formatDate(user.created_at)}</span>
                </div>
              </div>
            </div>
          </GlassCard>
        </div>
      </div>

      {/* Contribution Map + README */}
      <div className="flex-1 w-full min-w-0 space-y-6 max-w-full">
        <div className="w-full max-w-full">
          <GlassCard className="p-4 sm:p-6 w-full">
            <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
              <GitFork className="w-5 h-5 text-white/60" />
              Contribution Activity
            </h3>
            <div className="overflow-x-auto pb-4 -mx-4 px-4 sm:mx-0 sm:px-0">
              <ContributionMap data={contributions} />
            </div>
          </GlassCard>
        </div>

        {cleanReadme && (
          <div className="w-full max-w-full">
            <GlassCard className="p-4 sm:p-6 w-full">
              <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                <Briefcase className="w-5 h-5 text-white/60" />
                About Me
              </h3>
              <div className="markdown-body overflow-hidden [&_img]:max-w-full [&_img]:h-auto [&_p]:break-words [&_a]:break-words [&_pre]:max-w-full [&_pre]:overflow-x-auto">
                <ReactMarkdown rehypePlugins={[rehypeRaw, rehypeSanitize]}>
                  {cleanReadme}
                </ReactMarkdown>
              </div>
            </GlassCard>
          </div>
        )}
      </div>
    </div>
  )
}
