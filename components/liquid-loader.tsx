'use client'

import { motion } from 'framer-motion'

export function LiquidLoader({ text = 'Loading...' }: { text?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-8">
      <div className="relative w-24 h-24">
        {/* Outer morphing blob */}
        <motion.div
          className="absolute inset-0 rounded-full bg-gradient-to-br from-blue-500/30 to-purple-500/30"
          style={{ willChange: 'transform, border-radius' }}
          animate={{
            borderRadius: [
              '60% 40% 30% 70%/60% 30% 70% 40%',
              '30% 60% 70% 40%/50% 60% 30% 60%',
              '60% 40% 30% 70%/60% 30% 70% 40%',
            ],
            scale: [1, 1.05, 1],
          }}
          transition={{
            duration: 4,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />

        {/* Inner glowing core */}
        <motion.div
          className="absolute inset-4 rounded-full bg-[radial-gradient(circle,rgba(96,165,250,0.5)_0%,rgba(192,132,252,0.5)_100%)]"
          style={{ willChange: 'transform, border-radius' }}
          animate={{
            borderRadius: [
              '40% 60% 70% 30%/40% 50% 60% 50%',
              '70% 30% 50% 50%/30% 30% 70% 70%',
              '40% 60% 70% 30%/40% 50% 60% 50%',
            ],
            scale: [1, 0.95, 1],
          }}
          transition={{
            duration: 3,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />

        {/* Center highlight */}
        <motion.div
          className="absolute inset-8 rounded-full bg-white/20"
          animate={{
            opacity: [0.2, 0.5, 0.2],
            scale: [0.8, 1, 0.8],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
      </div>

      <motion.p
        className="text-white/60 text-sm font-medium"
        animate={{ opacity: [0.5, 1, 0.5] }}
        transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
      >
        {text}
      </motion.p>
    </div>
  )
}
