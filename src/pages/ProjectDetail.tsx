import { ArrowLeft, Calendar, ExternalLink, FolderKanban, Sparkles } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { AnimatedBackground } from '../components/common/AnimatedBackground'
import { EmptyState } from '../components/common/EmptyState'
import { GlassCard } from '../components/common/GlassCard'
import { Skeleton } from '../components/common/Skeleton'
import { ThemeToggle } from '../components/layout/ThemeToggle'
import { useProjectDetail } from '../hooks/usePortfolioData'
import { useSEO } from '../hooks/useSEO'
import { resolveAssetUrl } from '../services/apiClient'
import { formatDateRange, isSafeHttpUrl } from '../utils/formatters'
import { GithubIcon } from '../utils/icons'

export function ProjectDetail() {
  const { slug } = useParams<{ slug: string }>()
  const { data: project, isLoading, isError } = useProjectDetail(slug, false)

  useSEO({
    title: project ? `${project.title} — Project` : 'Project Details',
    description: project?.short_description,
    ogImage: project?.thumbnail_url,
  })

  return (
    <div className="relative min-h-screen pb-20">
      <AnimatedBackground />

      <header className="mx-auto flex max-w-4xl items-center justify-between px-4 py-6 sm:px-6">
        <Link
          to="/#projects"
          className="glass-surface inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--border-glass-strong)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to portfolio
        </Link>
        <ThemeToggle />
      </header>

      <main className="mx-auto max-w-4xl px-4 pt-4 sm:px-6">
        {isLoading ? (
          <div className="space-y-6">
            <Skeleton className="aspect-[16/9] w-full rounded-3xl" />
            <Skeleton className="h-10 w-2/3" />
            <Skeleton className="h-40 w-full rounded-3xl" />
          </div>
        ) : isError || !project ? (
          <EmptyState
            icon={FolderKanban}
            title="Project not found"
            description="This project may be unpublished, removed, or the MongoDB API is not connected yet."
            action={
              <Link
                to="/"
                className="inline-flex items-center gap-2 rounded-xl bg-[#E8602E] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#F07142]"
              >
                Return home
              </Link>
            }
          />
        ) : (
          <GlassCard padding="none" className="overflow-hidden">
            {project.thumbnail_url && isSafeHttpUrl(project.thumbnail_url) && (
              <div className="aspect-[16/9] w-full overflow-hidden bg-[var(--bg-subtle)]">
                <img
                  src={resolveAssetUrl(project.thumbnail_url)}
                  alt={project.title}
                  className="h-full w-full object-cover"
                />
              </div>
            )}

            <div className="space-y-6 p-6 sm:p-10">
              <div className="flex flex-wrap items-center gap-3">
                {project.is_featured && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#E8602E] px-3 py-1 text-xs font-semibold text-white">
                    <Sparkles className="h-3 w-3" />
                    Featured
                  </span>
                )}
                {(project.start_date || project.end_date) && (
                  <span className="inline-flex items-center gap-1.5 font-[var(--font-mono)] text-xs text-[var(--text-muted)]">
                    <Calendar className="h-3.5 w-3.5" />
                    {formatDateRange(project.start_date, project.end_date)}
                  </span>
                )}
              </div>

              <h1 className="text-3xl font-extrabold tracking-tight text-[var(--text-primary)] sm:text-4xl">
                {project.title}
              </h1>

              <p className="text-base leading-relaxed text-[var(--text-secondary)]">
                {project.short_description}
              </p>

              {project.full_description && (
                <div className="space-y-4 border-t border-[var(--border-glass)] pt-6 text-sm leading-relaxed whitespace-pre-line text-[var(--text-secondary)] sm:text-base">
                  {project.full_description}
                </div>
              )}

              {project.technologies.length > 0 && (
                <div className="border-t border-[var(--border-glass)] pt-6">
                  <h2 className="mb-3 text-xs font-semibold tracking-[0.14em] text-[var(--text-muted)] uppercase">
                    Technology Stack
                  </h2>
                  <div className="flex flex-wrap gap-2">
                    {project.technologies.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-xl border border-[var(--border-glass)] bg-[var(--bg-subtle)]/70 px-3 py-1.5 font-[var(--font-mono)] text-xs text-[var(--text-primary)]"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex flex-wrap gap-3 border-t border-[var(--border-glass)] pt-6">
                {project.github_url && isSafeHttpUrl(project.github_url) && (
                  <a
                    href={project.github_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="glass-surface inline-flex items-center gap-2 rounded-2xl px-5 py-3 text-sm font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--border-glass-strong)]"
                  >
                    <GithubIcon size={16} />
                    View Source Code
                  </a>
                )}
                {project.live_url && isSafeHttpUrl(project.live_url) && (
                  <a
                    href={project.live_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-2xl bg-[#E8602E] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#F07142]"
                  >
                    <ExternalLink className="h-4 w-4" />
                    Open Live Demo
                  </a>
                )}
              </div>
            </div>
          </GlassCard>
        )}
      </main>
    </div>
  )
}
