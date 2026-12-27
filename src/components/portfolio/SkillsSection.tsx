import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { Layers } from 'lucide-react'
import { EmptyState } from '../common/EmptyState'
import { GlassCard } from '../common/GlassCard'
import { SectionHeading } from '../common/SectionHeading'
import { Skeleton } from '../common/Skeleton'
import { cn } from '../../utils/formatters'
import { resolveIcon } from '../../utils/icons'
import type { Skill } from '../../types/portfolio'

interface SkillsSectionProps {
  skills: Skill[]
  isLoading: boolean
}

export function SkillsSection({ skills, isLoading }: SkillsSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('All')

  const categories = useMemo(() => {
    const unique = Array.from(new Set(skills.map((s) => s.category).filter(Boolean)))
    return ['All', ...unique]
  }, [skills])

  const filteredSkills = useMemo(() => {
    if (selectedCategory === 'All') return skills
    return skills.filter((s) => s.category === selectedCategory)
  }, [skills, selectedCategory])

  return (
    <section id="skills" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-20 sm:px-6">
      <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <SectionHeading
          eyebrow="Skills"
          title="Technical Capabilities"
          description="Languages, frameworks, platforms, and engineering tools organized by domain."
          className="mb-0"
        />

        {categories.length > 1 && (
          <div
            role="tablist"
            aria-label="Filter skills by category"
            className="flex flex-wrap gap-2"
          >
            {categories.map((category) => {
              const active = selectedCategory === category
              return (
                <button
                  key={category}
                  role="tab"
                  aria-selected={active}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className={cn(
                    'rounded-xl px-3.5 py-2 text-xs font-semibold transition-all',
                    active
                      ? 'bg-[#E8602E] text-white shadow-sm'
                      : 'glass-surface text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  )}
                >
                  {category}
                </button>
              )
            })}
          </div>
        )}
      </div>

      <div className="mt-10">
        {isLoading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <Skeleton key={idx} className="h-28 rounded-3xl" />
            ))}
          </div>
        ) : skills.length === 0 ? (
          <EmptyState
            icon={Layers}
            title="No skills published yet"
            description="Add technical skills, categories, icons, and proficiency levels in the Admin Console."
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredSkills.map((skill, idx) => {
              const Icon = resolveIcon(skill.icon)
              const clamped = Math.max(0, Math.min(100, skill.proficiency))
              return (
                <motion.div
                  key={skill.id}
                  layout
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.35, delay: Math.min(idx * 0.04, 0.24) }}
                >
                  <GlassCard interactive padding="sm" className="h-full">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[#E8602E]">
                          <Icon size={18} />
                        </span>
                        <div>
                          <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                            {skill.name}
                          </h3>
                          <p className="text-xs text-[var(--text-muted)]">{skill.category}</p>
                        </div>
                      </div>
                      <span className="font-[var(--font-mono)] text-xs font-medium text-[var(--text-secondary)]">
                        {clamped}%
                      </span>
                    </div>

                    <div
                      aria-label={`${skill.name} proficiency ${clamped}%`}
                      className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-[var(--border-glass)]"
                    >
                      <motion.div
                        initial={{ width: 0 }}
                        whileInView={{ width: `${clamped}%` }}
                        viewport={{ once: true, amount: 0.5 }}
                        transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
                        className="h-full rounded-full bg-[#E8602E]"
                      />
                    </div>
                  </GlassCard>
                </motion.div>
              )
            })}
          </div>
        )}
      </div>
    </section>
  )
}
