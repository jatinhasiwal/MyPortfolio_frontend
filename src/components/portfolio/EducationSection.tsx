import { motion } from 'framer-motion'
import { GraduationCap, MapPin } from 'lucide-react'
import { EmptyState } from '../common/EmptyState'
import { GlassCard } from '../common/GlassCard'
import { SectionHeading } from '../common/SectionHeading'
import { Skeleton } from '../common/Skeleton'
import { formatYearRange } from '../../utils/formatters'
import type { Education } from '../../types/portfolio'

interface EducationSectionProps {
  education: Education[]
  isLoading: boolean
}

export function EducationSection({ education, isLoading }: EducationSectionProps) {
  return (
    <section id="education" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-20 sm:px-6">
      <SectionHeading
        eyebrow="Education"
        title="Academic Background"
        description="Degrees, coursework, and foundational training."
      />

      {isLoading ? (
        <div className="grid gap-5 md:grid-cols-2">
          <Skeleton className="h-40 rounded-3xl" />
          <Skeleton className="h-40 rounded-3xl" />
        </div>
      ) : education.length === 0 ? (
        <EmptyState
          icon={GraduationCap}
          title="No education records yet"
          description="Add your degrees, institutions, duration, and academic highlights from the Admin Console."
        />
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {education.map((edu, idx) => (
            <motion.div
              key={edu.id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.45, delay: idx * 0.06 }}
            >
              <GlassCard interactive padding="md" className="h-full">
                <div className="flex items-start justify-between gap-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--accent-soft)] text-[#E8602E]">
                    <GraduationCap className="h-5 w-5" />
                  </span>
                  <span className="font-[var(--font-mono)] text-xs text-[var(--text-muted)]">
                    {formatYearRange(edu.start_year, edu.end_year)}
                  </span>
                </div>

                <h3 className="mt-4 text-lg font-bold text-[var(--text-primary)]">{edu.degree}</h3>
                {edu.field_of_study && (
                  <p className="mt-0.5 text-sm font-medium text-[#E8602E]">{edu.field_of_study}</p>
                )}
                <p className="mt-2 text-sm font-medium text-[var(--text-secondary)]">
                  {edu.institution}
                </p>

                <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[var(--text-muted)]">
                  {edu.location && (
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5" />
                      {edu.location}
                    </span>
                  )}
                  {edu.grade && <span>Score: {edu.grade}</span>}
                </div>

                {edu.description && (
                  <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
                    {edu.description}
                  </p>
                )}
              </GlassCard>
            </motion.div>
          ))}
        </div>
      )}
    </section>
  )
}
