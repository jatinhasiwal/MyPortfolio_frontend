import { motion } from 'framer-motion'
import { Briefcase, Calendar, MapPin } from 'lucide-react'
import { EmptyState } from '../common/EmptyState'
import { GlassCard } from '../common/GlassCard'
import { SectionHeading } from '../common/SectionHeading'
import { Skeleton } from '../common/Skeleton'
import { formatDateRange } from '../../utils/formatters'
import type { Experience } from '../../types/portfolio'

interface ExperienceSectionProps {
  experience: Experience[]
  isLoading: boolean
}

export function ExperienceSection({ experience, isLoading }: ExperienceSectionProps) {
  return (
    <section id="experience" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-20 sm:px-6">
      <SectionHeading
        eyebrow="Experience"
        title="Work & Internships"
        description="Roles, engineering responsibilities, and outcomes across teams and platforms."
      />

      {isLoading ? (
        <div className="space-y-5">
          <Skeleton className="h-40 rounded-3xl" />
          <Skeleton className="h-40 rounded-3xl" />
        </div>
      ) : experience.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title="No experience entries yet"
          description="Publish your roles, internships, durations, and key responsibilities from the Admin Console."
        />
      ) : (
        <div className="relative space-y-6 before:absolute before:top-3 before:bottom-3 before:left-[11px] before:w-px before:bg-[var(--border-glass-strong)] sm:before:left-[15px]">
          {experience.map((item, idx) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.45, delay: idx * 0.06 }}
              className="relative pl-9 sm:pl-12"
            >
              <span
                aria-hidden="true"
                className="absolute top-6 left-[5px] h-3.5 w-3.5 rounded-full border-2 border-[var(--bg-base)] bg-[#E8602E] shadow sm:left-[9px]"
              />

              <GlassCard interactive padding="md">
                <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-start">
                  <div>
                    <h3 className="text-lg font-bold text-[var(--text-primary)]">
                      {item.designation}
                    </h3>
                    <p className="mt-0.5 text-sm font-semibold text-[#E8602E]">
                      {item.company}
                      {item.employment_type && (
                        <span className="font-normal text-[var(--text-muted)]">
                          {' '}
                          · {item.employment_type}
                        </span>
                      )}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[var(--text-muted)]">
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5" />
                      {formatDateRange(item.start_date, item.end_date, item.is_current)}
                    </span>
                    {item.location && (
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5" />
                        {item.location}
                      </span>
                    )}
                  </div>
                </div>

                {item.description && (
                  <p className="mt-4 text-sm leading-relaxed text-[var(--text-secondary)]">
                    {item.description}
                  </p>
                )}

                {item.responsibilities && item.responsibilities.length > 0 && (
                  <ul className="mt-4 space-y-2 text-sm text-[var(--text-secondary)]">
                    {item.responsibilities.map((point, i) => (
                      <li key={i} className="flex items-start gap-2.5">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#E8602E]" />
                        <span className="leading-relaxed">{point}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </GlassCard>
            </motion.div>
          ))}
        </div>
      )}
    </section>
  )
}
