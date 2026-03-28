'use client'

import { motion } from 'framer-motion'

export function AnimatedBackground() {
  return (
    <div className="fixed top-0 left-0 w-full overflow-hidden pointer-events-none z-0" style={{ height: '100dvh', minHeight: '100vh' }}>
      {/* Deep blue orb */}
      <motion.div
        className="absolute w-[800px] h-[800px] rounded-full opacity-[0.45]"
        style={{
          background: 'radial-gradient(circle, oklch(0.55 0.25 250) 0%, transparent 60%)',
          willChange: 'transform',
        }}
        animate={{
          x: ['-15vw', '10vw', '-15vw'],
          y: ['-10vh', '15vh', '-10vh'],
          scale: [1, 1.1, 1],
        }}
        transition={{
          duration: 15,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        initial={{ top: '5%', left: '0%' }}
      />

      {/* Purple orb */}
      <motion.div
        className="absolute w-[700px] h-[700px] rounded-full opacity-[0.4]"
        style={{
          background: 'radial-gradient(circle, oklch(0.5 0.3 290) 0%, transparent 60%)',
          willChange: 'transform',
        }}
        animate={{
          x: ['10vw', '-20vw', '10vw'],
          y: ['15vh', '-10vh', '15vh'],
          scale: [1.1, 1, 1.1],
        }}
        transition={{
          duration: 18,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        initial={{ top: '40%', right: '-5%' }}
      />

      {/* Secondary blue orb */}
      <motion.div
        className="absolute w-[500px] h-[500px] rounded-full opacity-[0.35]"
        style={{
          background: 'radial-gradient(circle, oklch(0.6 0.25 240) 0%, transparent 60%)',
          willChange: 'transform',
        }}
        animate={{
          x: ['-10vw', '15vw', '-10vw'],
          y: ['10vh', '-15vh', '10vh'],
          scale: [1, 1.15, 1],
        }}
        transition={{
          duration: 12,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        initial={{ bottom: '5%', left: '20%' }}
      />

      {/* Small accent pink/purple orb */}
      <motion.div
        className="absolute w-[400px] h-[400px] rounded-full opacity-[0.3]"
        style={{
          background: 'radial-gradient(circle, oklch(0.65 0.25 310) 0%, transparent 60%)',
          willChange: 'transform',
        }}
        animate={{
          x: ['15vw', '-10vw', '15vw'],
          y: ['-10vh', '15vh', '-10vh'],
          scale: [1.1, 1, 1.1],
        }}
        transition={{
          duration: 16,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        initial={{ top: '60%', left: '50%' }}
      />
    </div>
  )
}
