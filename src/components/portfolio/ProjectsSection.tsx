import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowRight, FolderKanban, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import { EmptyState } from '../common/EmptyState'
import { SectionHeading } from '../common/SectionHeading'
import { Skeleton } from '../common/Skeleton'
import { resolveAssetUrl } from '../../services/apiClient'
import { cn, isSafeHttpUrl } from '../../utils/formatters'
import { GithubIcon } from '../../utils/icons'
import type { Project } from '../../types/portfolio'

interface ProjectsSectionProps {
  projects: Project[]
  isLoading: boolean
}

export function ProjectsSection({ projects, isLoading }: ProjectsSectionProps) {
  const [filter, setFilter] = useState<'all' | 'featured'>('all')

  const hasFeatured = useMemo(() => projects.some((p) => p.is_featured), [projects])
  const visibleProjects = useMemo(() => {
    if (filter === 'featured') return projects.filter((p) => p.is_featured)
    return projects
  }, [projects, filter])

  return (
    <section id="projects" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-20 sm:px-6">
      <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <SectionHeading
          eyebrow="Projects"
          title="Selected Work"
          description="Production systems, data pipelines, and web applications pulled live from the database."
          className="mb-0"
        />

        {hasFeatured && (
          <div className="flex items-center gap-2">
            {(['all', 'featured'] as const).map((key) => {
              const active = filter === key
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setFilter(key)}
                  className={cn(
                    'rounded-full px-4 py-2 text-xs font-medium capitalize transition-all',
                    active
                      ? 'bg-[#E8602E] text-white shadow-[0_0_20px_rgba(232,96,46,0.35)]'
                      : 'border border-[var(--border-glass-strong)] bg-[var(--surface-glass)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  )}
                >
                  {key}
                </button>
              )
            })}
          </div>
        )}
      </div>

      <div className="mt-12">
        {isLoading ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, idx) => (
              <Skeleton key={idx} className="h-[400px] rounded-2xl" />
            ))}
          </div>
        ) : projects.length === 0 ? (
          <EmptyState
            icon={FolderKanban}
            title="No projects published yet"
            description="Create, upload thumbnails, and publish projects from the Admin Console to feature them here."
          />
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {visibleProjects.map((project, idx) => (
              <motion.article
                key={project.id}
                layout
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, delay: Math.min(idx * 0.05, 0.2) }}
                className="window-card group flex h-full flex-col rounded-xl p-5"
              >
                {/* macOS-style window dots */}
                <div className="mb-4 flex items-center justify-between">
                  <div className="flex items-center gap-1.5" aria-hidden="true">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#FF5F56]" />
                    <span className="h-2.5 w-2.5 rounded-full bg-[#FFBD2E]" />
                    <span className="h-2.5 w-2.5 rounded-full bg-[#27C93F]" />
                  </div>
                  <div className="flex items-center gap-2">
                    {project.is_featured && (
                      <span className="inline-flex items-center gap-1 rounded-md bg-white px-2 py-0.5 text-[10px] font-bold tracking-wide text-[#E8602E] uppercase shadow-sm">
                        <Sparkles className="h-2.5 w-2.5" />
                        Featured
                      </span>
                    )}
                    {!project.is_published && (
                      <span className="rounded-md bg-amber-400 px-2 py-0.5 text-[10px] font-bold text-black uppercase">
                        Draft
                      </span>
                    )}
                  </div>
                </div>

                {/* Rounded 16:9 thumbnail */}
                <Link
                  to={`/projects/${project.slug}`}
                  className="relative block aspect-[16/10] w-full overflow-hidden rounded-lg border border-[var(--border-glass)] bg-[var(--bg-subtle)]"
                >
                  {project.thumbnail_url && isSafeHttpUrl(project.thumbnail_url) ? (
                    <img
                      src={resolveAssetUrl(project.thumbnail_url)}
                      alt={project.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-[var(--text-muted)]">
                      <FolderKanban className="h-10 w-10 opacity-40" />
                    </div>
                  )}
                </Link>

                {/* Outlined pill tags */}
                {project.technologies && project.technologies.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {project.technologies.slice(0, 4).map((tech) => (
                      <span
                        key={tech}
                        className="rounded-full border border-[var(--border-glass-strong)] bg-[var(--bg-elevated)]/80 px-3 py-0.5 text-[11px] font-light text-[var(--text-secondary)]"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                )}

                <h3 className="mt-4 text-lg font-normal tracking-tight text-[var(--text-primary)] transition-colors group-hover:text-[#E8602E]">
                  <Link to={`/projects/${project.slug}`}>{project.title}</Link>
                </h3>

                <p className="mt-2 line-clamp-3 text-sm font-light leading-relaxed text-[var(--text-secondary)]">
                  {project.short_description}
                </p>

                {/* Card footer actions */}
                <div className="mt-auto flex items-center gap-2.5 pt-6">
                  <Link
                    to={`/projects/${project.slug}`}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-[var(--border-umber)] bg-[var(--bg-elevated)] px-4 py-2.5 text-xs font-medium text-[var(--text-primary)] transition-all duration-300 hover:border-[#E8602E] hover:bg-[#E8602E] hover:text-white"
                  >
                    View Project
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  {project.github_url && isSafeHttpUrl(project.github_url) && (
                    <a
                      href={project.github_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${project.title} source code`}
                      title="Source code"
                      className="flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-xl border border-[var(--border-umber)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] transition-colors hover:border-[#E8602E] hover:text-[#E8602E]"
                    >
                      <GithubIcon size={15} />
                    </a>
                  )}
                </div>
              </motion.article>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
