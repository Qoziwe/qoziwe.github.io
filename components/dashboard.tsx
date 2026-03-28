'use client'
// dashboard v4 — uses GraphQL API for real contribution calendar
import { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { AnimatedBackground } from './animated-background'
import { Navigation, type TabType } from './navigation'
import { ProfileSection } from './profile-section'
import { AnalyticsSection } from './analytics-section'
import { ReposSection } from './repos-section'
import { LiquidLoader } from './liquid-loader'
import { GlassCard } from './glass-card'
import {
  aggregateLanguages,
  type GitHubUser,
  type GitHubRepo,
  type LanguageStats,
} from '@/lib/github'
import { AlertCircle, Github } from 'lucide-react'

const REPO_NAMES = ['Eventum', 'AmadeusX', 'Domosphere', 'ChanForum', 'Morphora', 'Space']

export interface DashboardData {
  user: GitHubUser | null
  repos: GitHubRepo[]
  readme: string | null
  contributions: number[][]
  languageData: { name: string; value: number; percentage: number }[]
}

interface DashboardProps {
  initialData?: DashboardData | null
}

export function Dashboard({ initialData }: DashboardProps) {
  const [activeTab, setActiveTab] = useState<TabType>('overview')
  const [user, setUser] = useState<GitHubUser | null>(initialData?.user || null)
  const [repos, setRepos] = useState<GitHubRepo[]>(initialData?.repos || [])
  const [readme, setReadme] = useState<string | null>(initialData?.readme || null)
  const [contributions, setContributions] = useState<number[][]>(initialData?.contributions || [])
  const [languageData, setLanguageData] = useState<{ name: string; value: number; percentage: number }[]>(initialData?.languageData || [])
  const [loading, setLoading] = useState(!initialData)
  const [error, setError] = useState<string | null>(null)

  const fetchData = useCallback(async () => {
    if (initialData) {
      setLoading(false)
      return
    }
    setLoading(true)
    setError(null)
    // Fallback if no initialData (development or client refresh)
    try {
      const res = await fetch('/api/github?action=user') // This will still fail on GH Pages but works in dev
      if (!res.ok) throw new Error('Refresh not available on static hosting')
    } catch (err) {
      // Silently fail or handled by original logic
    } finally {
      setLoading(false)
    }
  }, [initialData])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) {
    // SSR / first paint — plain static shell, no framer-motion styles
    return (
      <div className="min-h-dvh flex flex-col relative">
        <AnimatedBackground />
        <div className="relative z-20 flex-1 flex flex-col items-center justify-center min-h-dvh">
          <LiquidLoader text="Fetching GitHub data..." />
          <div className="mt-12">
            <p className="text-white/40 text-xs tracking-[0.3em] font-medium uppercase drop-shadow-md">
              Powered by Qoziwe
            </p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-dvh flex flex-col relative">
      <AnimatedBackground />

      <AnimatePresence mode="wait">
        {loading ? (
          <motion.div
            key="loadingScreen"
            className="relative z-20 flex-1 flex flex-col items-center justify-center min-h-dvh"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          >
            <LiquidLoader text="Fetching GitHub data..." />
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3, duration: 0.8, ease: 'easeOut' }}
              className="mt-12"
            >
              <p className="text-white/40 text-xs tracking-[0.3em] font-medium uppercase drop-shadow-md">
                Powered by Qoziwe
              </p>
            </motion.div>
          </motion.div>
        ) : (
          <motion.div
            key="dashboardContent"
            className="relative z-10 container mx-auto px-4 py-8 flex-1 flex flex-col"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            style={{ willChange: 'opacity' }}
          >
            {/* Header */}
            <header className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-8">
              <div className="flex items-center gap-3">
                <motion.div
                  className="p-3 rounded-2xl bg-gradient-to-br from-blue-500/20 to-purple-500/20 border border-white/10"
                  whileHover={{ scale: 1.05, rotate: 5 }}
                >
                  <Github className="w-6 h-6 text-white" />
                </motion.div>
                <div>
                  <h1 className="text-2xl font-bold text-white">GitHub Portfolio</h1>
                  <p className="text-sm text-white/50">Analytics Dashboard</p>
                </div>
              </div>
            </header>

            {/* Main Content */}
            <main className="flex-1 w-full max-w-full min-w-0">
              {error ? (
                <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
                  <GlassCard className="p-8 max-w-md mx-auto text-center">
                    <div className="p-4 rounded-full bg-red-500/10 w-fit mx-auto mb-4">
                      <AlertCircle className="w-8 h-8 text-red-400" />
                    </div>
                    <h2 className="text-xl font-semibold text-white mb-2">Error Loading Data</h2>
                    <p className="text-white/60 mb-4">{error}</p>
                    <button
                      onClick={fetchData}
                      className="px-4 py-2 bg-white/10 hover:bg-white/15 rounded-xl text-white/80 transition-colors"
                    >
                      Retry
                    </button>
                  </GlassCard>
                </motion.div>
              ) : (
                <AnimatePresence mode="wait">
                  {activeTab === 'overview' && user && (
                    <motion.div
                      key="overview"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.3 }}
                    >
                      <ProfileSection user={user} readme={readme} contributions={contributions} />
                    </motion.div>
                  )}

                  {activeTab === 'analytics' && (
                    <motion.div
                      key="analytics"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.3 }}
                    >
                      <AnalyticsSection repos={repos} languageData={languageData} />
                    </motion.div>
                  )}

                  {activeTab === 'repos' && (
                    <motion.div
                      key="repos"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.3 }}
                    >
                      <ReposSection repos={repos} />
                    </motion.div>
                  )}
                </AnimatePresence>
              )}
            </main>

            <footer className="mt-12 text-center text-white/30 text-sm">
              <p>Built with Next.js, Tailwind CSS, and Framer Motion</p>
              <p className="mt-1">Data fetched from GitHub REST API</p>
            </footer>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {!loading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6, duration: 1, easeIn: [0.22, 1, 0.36, 1] }}
          >
            <Navigation activeTab={activeTab} onTabChange={setActiveTab} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
