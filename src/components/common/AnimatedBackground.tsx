import { motion } from 'framer-motion'

export function AnimatedBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[var(--bg-base)]"
    >
      {/* Atmospheric warm amber/burnt-orange bloom centered behind hero */}
      <motion.div
        animate={{
          scale: [1, 1.07, 0.98, 1],
          opacity: [0.9, 1, 0.85, 0.9],
        }}
        transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -top-44 left-1/2 h-[38rem] w-[58rem] -translate-x-1/2 rounded-full blur-[130px]"
        style={{ background: 'var(--ambient-top)' }}
      />

      {/* Secondary warm edge glow */}
      <motion.div
        animate={{
          x: [0, 30, -24, 0],
          y: [0, -20, 20, 0],
        }}
        transition={{ duration: 22, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute top-[48%] -right-40 h-[30rem] w-[30rem] rounded-full blur-[140px]"
        style={{ background: 'var(--ambient-side)' }}
      />

      <motion.div
        animate={{
          x: [0, -24, 20, 0],
          y: [0, 22, -16, 0],
        }}
        transition={{ duration: 26, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute bottom-[-10rem] -left-36 h-[28rem] w-[28rem] rounded-full blur-[130px]"
        style={{ background: 'var(--ambient-side)' }}
      />

      {/* Subtle architectural diagonal wireframe along outer margins */}
      <div className="editorial-wireframe absolute inset-0" />
    </div>
  )
}
