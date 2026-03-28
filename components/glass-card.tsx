'use client'

import { motion, type HTMLMotionProps } from 'framer-motion'
import { cn } from '@/lib/utils'

interface GlassCardProps extends Omit<HTMLMotionProps<'div'>, 'children'> {
  children: React.ReactNode
  className?: string
  floating?: boolean
  hoverEffect?: boolean
  glowColor?: 'blue' | 'purple' | 'mixed'
}

export function GlassCard({
  children,
  className,
  floating = false,
  hoverEffect = true,
  glowColor = 'mixed',
  ...props
}: GlassCardProps) {
  const glowStyles = {
    blue: 'hover:shadow-[inset_0px_1px_1px_rgba(255,255,255,0.15),_0px_0px_40px_rgba(100,150,255,0.15)]',
    purple: 'hover:shadow-[inset_0px_1px_1px_rgba(255,255,255,0.15),_0px_0px_40px_rgba(180,100,255,0.15)]',
    mixed: 'hover:shadow-[inset_0px_1px_1px_rgba(255,255,255,0.15),_0px_0px_40px_rgba(140,120,255,0.12)]',
  }

  return (
    <>
      {floating && (
        <style jsx global>{`
          @keyframes glass-float {
            0%, 100% { transform: translate3d(0, 0, 0); }
            50% { transform: translate3d(0, -12px, 0); }
          }
        `}</style>
      )}
      <motion.div
        className={cn(
          'liquid-glass relative rounded-[2rem] z-0',
          'transition-shadow duration-500',
          hoverEffect && glowStyles[glowColor],
          className
        )}
        style={floating ? {
          animation: 'glass-float 5s ease-in-out infinite',
          willChange: 'transform',
        } : undefined}
        {...props}
      >

        {/* Subtle top gradient reflection */}
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent rounded-t-[2rem]" />

        {/* Content */}
        <div className="relative z-10">
          {children}
        </div>
      </motion.div>
    </>
  )
}

export function GlassButton({
  children,
  className,
  ...props
}: HTMLMotionProps<'button'> & { children: React.ReactNode }) {
  return (
    <motion.button
      className={cn(
        'liquid-glass relative px-6 py-3 rounded-2xl',
        'text-white/90 font-medium text-sm',
        'transition-all duration-300',
        'hover:bg-white/[0.08] hover:border-white/20',
        'hover:shadow-[inset_0px_1px_0px_rgba(255,255,255,0.15),_0px_8px_24px_rgba(100,120,255,0.2)]',
        'active:scale-[0.98]',
        className
      )}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      {...props}
    >
      <span className="relative z-10">{children}</span>
    </motion.button>
  )
}
