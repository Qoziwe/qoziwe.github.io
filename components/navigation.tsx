'use client'

import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'
import { User, BarChart3, FolderGit2, Eye, EyeOff } from 'lucide-react'
import { LiquidGlass } from './liquid-glass'
import { useAccessibility } from './accessibility-provider'

export type TabType = 'overview' | 'analytics' | 'repos'

interface NavigationProps {
  activeTab: TabType
  onTabChange: (tab: TabType) => void
}

const tabs: { id: TabType; label: string; icon: React.ElementType }[] = [
  { id: 'overview', label: 'Overview', icon: User },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  { id: 'repos', label: 'Repositories', icon: FolderGit2 },
]

export function Navigation({ activeTab, onTabChange }: NavigationProps) {
  const { isVisuallyImpairedMode, toggleMode } = useAccessibility()

  return (
    <nav className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50">
      <div className="flex items-center gap-2 p-1.5 liquid-glass relative z-0 rounded-2xl">
        <LiquidGlass radius={16} />
        {tabs.map((tab) => {
          const Icon = tab.icon
          const isActive = activeTab === tab.id

          return (
            <motion.button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              suppressHydrationWarning
              className={cn(
                'relative flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium transition-colors group',
                isActive
                  ? 'text-white'
                  : 'text-white/60 hover:text-white/90'
              )}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              {isActive && (
                <motion.div
                  layoutId="activeTab"
                  className="absolute inset-0 bg-white/[0.06] backdrop-blur-[6px] border border-white/20 rounded-xl z-10 pointer-events-none shadow-[inset_0_1px_1px_rgba(255,255,255,0.2)]"
                  transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                />
              )}
              <Icon className="w-4 h-4 relative z-20 group-hover:scale-110 transition-transform duration-300" />
              <span className="relative z-20 hidden sm:inline">{tab.label}</span>
            </motion.button>
          )
        })}

        {/* Separator and Toggle */}
        <div className="w-[1px] h-6 bg-white/20 mx-1 relative z-20" />
        <motion.button
          onClick={toggleMode}
          className={cn(
            'relative flex items-center justify-center w-10 h-10 rounded-xl transition-colors group z-20',
            isVisuallyImpairedMode ? 'bg-white/20 text-white' : 'text-white/60 hover:text-white/90'
          )}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          title={isVisuallyImpairedMode ? "Disable Visually Impaired Mode" : "Enable Visually Impaired Mode"}
          aria-label="Toggle visually impaired mode"
        >
          {isVisuallyImpairedMode ? (
            <EyeOff className="w-5 h-5 group-hover:scale-110 transition-transform duration-300" />
          ) : (
            <Eye className="w-5 h-5 group-hover:scale-110 transition-transform duration-300" />
          )}
        </motion.button>
      </div>
    </nav>
  )
}
