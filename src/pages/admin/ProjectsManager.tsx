import { useMemo, useState, type FormEvent } from 'react'
import { useMutation, useQuery } from '@tanstack/react-query'
import {
  Edit2,
  ExternalLink,
  FolderKanban,
  Loader2,
  Plus,
  Sparkles,
  Trash2,
} from 'lucide-react'
import {
  AdminPageHeader,
  ConfirmDialog,
  Field,
  Modal,
  SearchBar,
  StatusBadge,
  TextArea,
  TextInput,
  ToggleField,
} from '../../components/admin/AdminUI'
import { FileUploader } from '../../components/admin/FileUploader'
import { GlassCard } from '../../components/common/GlassCard'
import { Skeleton } from '../../components/common/Skeleton'
import { useToast } from '../../context/ToastContext'
import { useInvalidatePortfolio } from '../../hooks/useInvalidatePortfolio'
import { ADMIN_KEYS, projectsApi } from '../../services/adminService'
import type { Project } from '../../types/portfolio'
import { nullableTrimmed, slugify, splitComma } from '../../utils/adminHelpers'
import { isSafeHttpUrl } from '../../utils/formatters'

interface ProjectFormProps {
  initial: Project | null
  onClose: () => void
}

function ProjectForm({ initial, onClose }: ProjectFormProps) {
  const { showToast } = useToast()
  const invalidate = useInvalidatePortfolio()

  const [title, setTitle] = useState(initial?.title ?? '')
  const [slug, setSlug] = useState(initial?.slug ?? '')
  const [slugTouched, setSlugTouched] = useState(Boolean(initial))
  const [shortDesc, setShortDesc] = useState(initial?.short_description ?? '')
  const [fullDesc, setFullDesc] = useState(initial?.full_description ?? '')
  const [thumbnailUrl, setThumbnailUrl] = useState<string | null>(initial?.thumbnail_url ?? null)
  const [techText, setTechText] = useState((initial?.technologies ?? []).join(', '))
  const [githubUrl, setGithubUrl] = useState(initial?.github_url ?? '')
  const [liveUrl, setLiveUrl] = useState(initial?.live_url ?? '')
  const [startDate, setStartDate] = useState(initial?.start_date ?? '')
  const [endDate, setEndDate] = useState(initial?.end_date ?? '')
  const [displayOrder, setDisplayOrder] = useState(String(initial?.display_order ?? 0))
  const [isFeatured, setIsFeatured] = useState(initial?.is_featured ?? false)
  const [isPublished, setIsPublished] = useState(initial?.is_published ?? true)

  const mutation = useMutation({
    mutationFn: (payload: Record<string, unknown>) =>
      initial ? projectsApi.update(initial.id, payload) : projectsApi.create(payload),
    onSuccess: async () => {
      await invalidate(ADMIN_KEYS.projects)
      showToast({
        variant: 'success',
        title: initial ? 'Project updated' : 'Project created',
        description: isPublished ? 'Visible on the public portfolio.' : 'Saved as draft.',
      })
      onClose()
    },
    onError: (err: Error) => {
      showToast({ variant: 'error', title: 'Save failed', description: err.message })
    },
  })

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    const cleanSlug = slugify(slug || title)
    if (!title.trim() || !cleanSlug || !shortDesc.trim()) {
      showToast({
        variant: 'error',
        title: 'Missing required fields',
        description: 'Title, slug, and short description are required.',
      })
      return
    }
    mutation.mutate({
      title: title.trim(),
      slug: cleanSlug,
      short_description: shortDesc.trim(),
      full_description: nullableTrimmed(fullDesc),
      thumbnail_url: thumbnailUrl,
      technologies: splitComma(techText),
      github_url: nullableTrimmed(githubUrl),
      live_url: nullableTrimmed(liveUrl),
      start_date: nullableTrimmed(startDate),
      end_date: nullableTrimmed(endDate),
      display_order: Number(displayOrder) || 0,
      is_featured: isFeatured,
      is_published: isPublished,
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Project Title *" htmlFor="proj-title">
          <TextInput
            id="proj-title"
            value={title}
            onChange={(e) => {
              const val = e.target.value
              setTitle(val)
              if (!slugTouched) setSlug(slugify(val))
            }}
            required
          />
        </Field>
        <Field label="URL Slug *" htmlFor="proj-slug" hint="Used for /projects/:slug">
          <TextInput
            id="proj-slug"
            value={slug}
            onChange={(e) => {
              setSlugTouched(true)
              setSlug(e.target.value)
            }}
            required
          />
        </Field>
      </div>

      <Field label="Short Description *" htmlFor="proj-short">
        <TextArea id="proj-short" rows={2} value={shortDesc} onChange={(e) => setShortDesc(e.target.value)} required />
      </Field>

      <Field label="Full Description (Case Study)" htmlFor="proj-full">
        <TextArea id="proj-full" rows={4} value={fullDesc} onChange={(e) => setFullDesc(e.target.value)} />
      </Field>

      <Field label="Project Thumbnail">
        <FileUploader
          bucket="project-images"
          value={thumbnailUrl}
          onChange={(res) => setThumbnailUrl(res ? res.url : null)}
          accept="image/png,image/jpeg,image/webp,image/gif"
          label="Drop project screenshot or click to upload"
          helperText="16:10 recommended, PNG/JPG/WebP up to 5 MB"
        />
        <TextInput
          className="mt-2"
          placeholder="Or paste image URL (https://...)"
          value={thumbnailUrl ?? ''}
          onChange={(e) => setThumbnailUrl(e.target.value.trim() || null)}
        />
      </Field>

      <Field label="Technologies (comma-separated)" htmlFor="proj-tech">
        <TextInput
          id="proj-tech"
          value={techText}
          onChange={(e) => setTechText(e.target.value)}
          placeholder="React, Node.js, MongoDB, Express"
        />
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="GitHub URL" htmlFor="proj-github">
          <TextInput id="proj-github" value={githubUrl} onChange={(e) => setGithubUrl(e.target.value)} placeholder="https://github.com/..." />
        </Field>
        <Field label="Live Demo URL" htmlFor="proj-live">
          <TextInput id="proj-live" value={liveUrl} onChange={(e) => setLiveUrl(e.target.value)} placeholder="https://..." />
        </Field>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Start Date" htmlFor="proj-start">
          <TextInput id="proj-start" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
        </Field>
        <Field label="Completion Date" htmlFor="proj-end">
          <TextInput id="proj-end" type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
        </Field>
        <Field label="Display Order" htmlFor="proj-order">
          <TextInput id="proj-order" type="number" value={displayOrder} onChange={(e) => setDisplayOrder(e.target.value)} />
        </Field>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <ToggleField
          label="Featured Project"
          description="Highlight with Featured badge."
          checked={isFeatured}
          onChange={setIsFeatured}
        />
        <ToggleField
          label="Published"
          description="Visible to public visitors."
          checked={isPublished}
          onChange={setIsPublished}
        />
      </div>

      <div className="flex justify-end gap-2.5 border-t border-[var(--border-glass)] pt-4">
        <button
          type="button"
          onClick={onClose}
          className="rounded-xl border border-[var(--border-glass-strong)] px-4 py-2.5 text-xs font-medium text-[var(--text-primary)]"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={mutation.isPending}
          className="btn-accent-glow inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-bold disabled:opacity-60"
        >
          {mutation.isPending && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
          {initial ? 'Update Project' : 'Create Project'}
        </button>
      </div>
    </form>
  )
}

export function ProjectsManager() {
  const { showToast } = useToast()
  const invalidate = useInvalidatePortfolio()
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | 'published' | 'draft' | 'featured'>('all')
  const [editing, setEditing] = useState<Project | null>(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [deleting, setDeleting] = useState<Project | null>(null)

  const { data: projects = [], isLoading } = useQuery({
    queryKey: ADMIN_KEYS.projects,
    queryFn: projectsApi.list,
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => projectsApi.remove(id),
    onSuccess: async () => {
      await invalidate(ADMIN_KEYS.projects)
      showToast({ variant: 'success', title: 'Project deleted' })
      setDeleting(null)
    },
    onError: (err: Error) => {
      showToast({ variant: 'error', title: 'Delete failed', description: err.message })
    },
  })

  const togglePublish = useMutation({
    mutationFn: (project: Project) =>
      projectsApi.update(project.id, {
        title: project.title,
        slug: project.slug,
        short_description: project.short_description,
        full_description: project.full_description,
        thumbnail_url: project.thumbnail_url,
        technologies: project.technologies,
        github_url: project.github_url,
        live_url: project.live_url,
        start_date: project.start_date,
        end_date: project.end_date,
        is_featured: project.is_featured,
        is_published: !project.is_published,
        display_order: project.display_order,
      }),
    onSuccess: async (_res, project) => {
      await invalidate(ADMIN_KEYS.projects)
      showToast({
        variant: 'info',
        title: project.is_published ? 'Moved to draft' : 'Project published',
      })
    },
  })

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return projects.filter((project) => {
      if (statusFilter === 'published' && !project.is_published) return false
      if (statusFilter === 'draft' && project.is_published) return false
      if (statusFilter === 'featured' && !project.is_featured) return false
      if (!q) return true
      return (
        project.title.toLowerCase().includes(q) ||
        project.short_description.toLowerCase().includes(q) ||
        project.technologies.some((t) => t.toLowerCase().includes(q))
      )
    })
  }, [projects, search, statusFilter])

  return (
    <div>
      <AdminPageHeader
        eyebrow="Projects"
        title="Projects Management"
        description="Create, edit, publish/unpublish, feature, and upload screenshots for your portfolio projects."
        actions={
          <button
            type="button"
            onClick={() => {
              setEditing(null)
              setModalOpen(true)
            }}
            className="btn-accent-glow inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Project
          </button>
        }
      />

      <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <SearchBar value={search} onChange={setSearch} placeholder="Search projects or tech..." />
        <div className="flex flex-wrap gap-2">
          {(['all', 'published', 'draft', 'featured'] as const).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setStatusFilter(key)}
              className={`rounded-xl px-3.5 py-2 text-xs font-medium capitalize transition-colors ${
                statusFilter === key
                  ? 'bg-[#E8602E] text-white'
                  : 'border border-[var(--border-glass-strong)] bg-[var(--surface-glass)] text-[var(--text-secondary)]'
              }`}
            >
              {key}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          <Skeleton className="h-24 w-full rounded-2xl" />
          <Skeleton className="h-24 w-full rounded-2xl" />
        </div>
      ) : filtered.length === 0 ? (
        <GlassCard padding="lg" className="text-center text-sm text-[var(--text-muted)]">
          No matching projects found.
        </GlassCard>
      ) : (
        <div className="space-y-3">
          {filtered.map((project) => (
            <GlassCard key={project.id} padding="sm" className="rounded-2xl">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div className="flex min-w-0 items-center gap-4">
                  <div className="flex h-16 w-24 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[var(--border-glass)] bg-[var(--bg-subtle)]">
                    {project.thumbnail_url && isSafeHttpUrl(project.thumbnail_url) ? (
                      <img
                        src={project.thumbnail_url}
                        alt={project.title}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <FolderKanban className="h-5 w-5 text-[var(--text-muted)]" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="truncate text-sm font-semibold text-[var(--text-primary)]">
                        {project.title}
                      </h3>
                      {project.is_featured && (
                        <StatusBadge label="Featured" tone="orange" />
                      )}
                      <button
                        type="button"
                        onClick={() => togglePublish.mutate(project)}
                        title="Toggle publish status"
                      >
                        <StatusBadge
                          label={project.is_published ? 'Published' : 'Draft'}
                          tone={project.is_published ? 'green' : 'amber'}
                        />
                      </button>
                    </div>
                    <p className="mt-1 line-clamp-1 text-xs text-[var(--text-secondary)]">
                      {project.short_description}
                    </p>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {project.technologies.slice(0, 5).map((tech) => (
                        <span
                          key={tech}
                          className="rounded-md bg-[var(--bg-subtle)] px-2 py-0.5 font-[var(--font-mono)] text-[10px] text-[var(--text-muted)]"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  {project.live_url && isSafeHttpUrl(project.live_url) && (
                    <a
                      href={project.live_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Open live demo"
                      className="rounded-xl border border-[var(--border-glass-strong)] p-2 text-[var(--text-secondary)] hover:text-[#E8602E]"
                    >
                      <ExternalLink className="h-4 w-4" />
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setEditing(project)
                      setModalOpen(true)
                    }}
                    aria-label="Edit project"
                    className="rounded-xl border border-[var(--border-glass-strong)] p-2 text-[var(--text-secondary)] hover:border-[#E8602E]/60 hover:text-[var(--text-primary)]"
                  >
                    <Edit2 className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleting(project)}
                    aria-label="Delete project"
                    className="rounded-xl border border-rose-500/35 p-2 text-rose-400 hover:bg-rose-500/15"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </GlassCard>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        title={editing ? `Edit: ${editing.title}` : 'New Project'}
        onClose={() => setModalOpen(false)}
      >
        <ProjectForm key={editing?.id ?? 'new'} initial={editing} onClose={() => setModalOpen(false)} />
      </Modal>

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete Project?"
        description={`This permanently removes "${deleting?.title ?? ''}" from MongoDB. Consider unpublishing instead if you want to keep a draft.`}
        isLoading={deleteMutation.isPending}
        onConfirm={() => deleting && deleteMutation.mutate(deleting.id)}
        onCancel={() => setDeleting(null)}
      />

      {projects.some((p) => p.is_featured) && (
        <p className="mt-4 inline-flex items-center gap-1.5 text-[11px] text-[var(--text-muted)]">
          <Sparkles className="h-3.5 w-3.5 text-[#E8602E]" />
          Click any Published/Draft badge to toggle live visibility instantly without deleting.
        </p>
      )}
    </div>
  )
}
