import { motion } from 'framer-motion'
import { Target, User } from 'lucide-react'
import { EmptyState } from '../common/EmptyState'
import { GlassCard } from '../common/GlassCard'
import { SectionHeading } from '../common/SectionHeading'
import { Skeleton } from '../common/Skeleton'
import type { About } from '../../types/portfolio'

interface AboutSectionProps {
  about: About | null
  isLoading: boolean
}

export function AboutSection({ about, isLoading }: AboutSectionProps) {
  const hasContent = Boolean(
    about &&
      (about.introduction ||
        about.background ||
        about.career_objectives ||
        about.stats.length > 0)
  )

  return (
    <section id="about" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-20 sm:px-6">
      <SectionHeading
        eyebrow="About"
        title={about?.headline || 'Background & Direction'}
        description="A concise overview of experience, problem-solving philosophy, and focus areas."
      />

      {isLoading ? (
        <div className="grid gap-6 lg:grid-cols-[1.25fr_0.75fr]">
          <Skeleton className="h-64 rounded-3xl" />
          <div className="grid grid-cols-2 gap-4">
            <Skeleton className="h-28 rounded-3xl" />
            <Skeleton className="h-28 rounded-3xl" />
            <Skeleton className="h-28 rounded-3xl" />
            <Skeleton className="h-28 rounded-3xl" />
          </div>
        </div>
      ) : !hasContent ? (
        <EmptyState
          icon={User}
          title="About section is empty"
          description="Add your introduction, background story, career objectives, and highlight metrics from the Admin Console."
        />
      ) : (
        <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.5 }}
          >
            <GlassCard padding="lg" className="h-full space-y-5">
              {about?.introduction && (
                <p className="text-base leading-relaxed text-[var(--text-primary)] sm:text-lg">
                  {about.introduction}
                </p>
              )}
              {about?.background && (
                <p className="text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
                  {about.background}
                </p>
              )}
              {about?.career_objectives && (
                <div className="border-t border-[var(--border-glass)] pt-5">
                  <div className="flex items-start gap-3">
                    <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[#E8602E]">
                      <Target className="h-4 w-4" />
                    </span>
                    <div>
                      <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                        Career Objectives
                      </h3>
                      <p className="mt-1 text-sm leading-relaxed text-[var(--text-secondary)]">
                        {about.career_objectives}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </GlassCard>
          </motion.div>

          {about && about.stats.length > 0 && (
            <div className="grid grid-cols-2 gap-4 self-start">
              {about.stats.map((stat, idx) => (
                <motion.div
                  key={`${stat.label}-${idx}`}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.45, delay: idx * 0.06 }}
                >
                  <GlassCard interactive padding="md" className="h-full">
                    <p className="font-[var(--font-display)] text-3xl font-extrabold tracking-tight text-[#E8602E] sm:text-4xl">
                      {stat.value}
                    </p>
                    <p className="mt-2 text-sm font-semibold text-[var(--text-primary)]">
                      {stat.label}
                    </p>
                    {stat.description && (
                      <p className="mt-1 text-xs leading-relaxed text-[var(--text-muted)]">
                        {stat.description}
                      </p>
                    )}
                  </GlassCard>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  )
}
