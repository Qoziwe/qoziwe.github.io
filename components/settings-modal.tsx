'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Settings, Key, Link } from 'lucide-react'
import { GlassCard, GlassButton } from './glass-card'

interface SettingsModalProps {
  isOpen: boolean
  onClose: () => void
  githubToken: string
  onTokenChange: (token: string) => void
  githubLinks: string[]
  onLinksChange: (links: string[]) => void
}

export function SettingsModal({
  isOpen,
  onClose,
  githubToken,
  onTokenChange,
  githubLinks,
  onLinksChange,
}: SettingsModalProps) {
  const [tempToken, setTempToken] = useState(githubToken)
  const [tempLinks, setTempLinks] = useState(githubLinks.join('\n'))

  const handleSave = () => {
    onTokenChange(tempToken)
    const links = tempLinks
      .split('\n')
      .map(l => l.trim())
      .filter(l => l.length > 0 && l.includes('github.com'))
    onLinksChange(links)
    onClose()
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />

          {/* Modal */}
          <motion.div
            className="fixed inset-0 flex items-center justify-center z-50 p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <GlassCard
              className="w-full max-w-lg p-6"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            >
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-xl bg-white/5">
                    <Settings className="w-5 h-5 text-white/70" />
                  </div>
                  <h2 className="text-xl font-semibold text-white">Settings</h2>
                </div>
                <button
                  onClick={onClose}
                  className="p-2 rounded-xl hover:bg-white/5 transition-colors"
                >
                  <X className="w-5 h-5 text-white/50" />
                </button>
              </div>

              <div className="space-y-6">
                {/* GitHub Token */}
                <div>
                  <label className="flex items-center gap-2 text-sm font-medium text-white/70 mb-2">
                    <Key className="w-4 h-4" />
                    GitHub Personal Access Token (Optional)
                  </label>
                  <input
                    type="password"
                    value={tempToken}
                    onChange={(e) => setTempToken(e.target.value)}
                    placeholder="ghp_xxxxxxxxxxxx"
                    className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-white/30 focus:outline-none focus:border-white/20 transition-colors"
                  />
                  <p className="text-xs text-white/40 mt-2">
                    Adding a token increases API rate limits from 60 to 5000 requests/hour
                  </p>
                </div>

                {/* GitHub Links */}
                <div>
                  <label className="flex items-center gap-2 text-sm font-medium text-white/70 mb-2">
                    <Link className="w-4 h-4" />
                    GitHub Profile & Repository URLs
                  </label>
                  <textarea
                    value={tempLinks}
                    onChange={(e) => setTempLinks(e.target.value)}
                    placeholder={`https://github.com/username\nhttps://github.com/username/repo1\nhttps://github.com/username/repo2`}
                    rows={6}
                    className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-white/30 focus:outline-none focus:border-white/20 transition-colors resize-none font-mono text-sm"
                  />
                  <p className="text-xs text-white/40 mt-2">
                    Enter one URL per line. Include your profile URL and specific repos to showcase.
                  </p>
                </div>

                {/* Actions */}
                <div className="flex gap-3 pt-2">
                  <GlassButton
                    onClick={onClose}
                    className="flex-1 bg-white/[0.02]"
                  >
                    Cancel
                  </GlassButton>
                  <GlassButton
                    onClick={handleSave}
                    className="flex-1 bg-gradient-to-r from-blue-500/20 to-purple-500/20 border-blue-400/30"
                  >
                    Save Changes
                  </GlassButton>
                </div>
              </div>
            </GlassCard>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
