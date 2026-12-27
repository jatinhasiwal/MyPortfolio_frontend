import { useMemo, useState, type FormEvent } from 'react'
import { useMutation, useQuery } from '@tanstack/react-query'
import { Edit2, Loader2, Plus, Trash2 } from 'lucide-react'
import {
  AdminPageHeader,
  ConfirmDialog,
  Field,
  Modal,
  SearchBar,
  StatusBadge,
  TextInput,
  ToggleField,
} from '../../components/admin/AdminUI'
import { GlassCard } from '../../components/common/GlassCard'
import { Skeleton } from '../../components/common/Skeleton'
import { useToast } from '../../context/ToastContext'
import { useInvalidatePortfolio } from '../../hooks/useInvalidatePortfolio'
import { ADMIN_KEYS, skillsApi } from '../../services/adminService'
import type { Skill } from '../../types/portfolio'
import { nullableTrimmed } from '../../utils/adminHelpers'
import { resolveIcon } from '../../utils/icons'

function SkillForm({ initial, onClose }: { initial: Skill | null; onClose: () => void }) {
  const { showToast } = useToast()
  const invalidate = useInvalidatePortfolio()

  const [name, setName] = useState(initial?.name ?? '')
  const [category, setCategory] = useState(initial?.category ?? '')
  const [icon, setIcon] = useState(initial?.icon ?? 'code2')
  const [proficiency, setProficiency] = useState(initial?.proficiency ?? 80)
  const [displayOrder, setDisplayOrder] = useState(String(initial?.display_order ?? 0))
  const [isPublished, setIsPublished] = useState(initial?.is_published ?? true)

  const mutation = useMutation({
    mutationFn: (payload: Record<string, unknown>) =>
      initial ? skillsApi.update(initial.id, payload) : skillsApi.create(payload),
    onSuccess: async () => {
      await invalidate(ADMIN_KEYS.skills)
      showToast({ variant: 'success', title: initial ? 'Skill updated' : 'Skill added' })
      onClose()
    },
    onError: (err: Error) => {
      showToast({ variant: 'error', title: 'Save failed', description: err.message })
    },
  })

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!name.trim() || !category.trim()) return
    mutation.mutate({
      name: name.trim(),
      category: category.trim(),
      icon: nullableTrimmed(icon),
      proficiency: Number(proficiency),
      display_order: Number(displayOrder) || 0,
      is_published: isPublished,
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Skill Name *" htmlFor="skill-name">
          <TextInput id="skill-name" value={name} onChange={(e) => setName(e.target.value)} required />
        </Field>
        <Field label="Category *" htmlFor="skill-cat">
          <TextInput
            id="skill-cat"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            placeholder="Programming, Machine Learning, Tools..."
            required
          />
        </Field>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field
          label="Icon Key"
          htmlFor="skill-icon"
          hint="e.g. code2, database, cloud, cpu, gitbranch, barchart3, terminal, sparkles"
        >
          <TextInput id="skill-icon" value={icon} onChange={(e) => setIcon(e.target.value)} />
        </Field>
        <Field label="Display Order" htmlFor="skill-order">
          <TextInput id="skill-order" type="number" value={displayOrder} onChange={(e) => setDisplayOrder(e.target.value)} />
        </Field>
      </div>

      <Field label={`Proficiency: ${proficiency}%`} htmlFor="skill-prof">
        <input
          id="skill-prof"
          type="range"
          min={0}
          max={100}
          value={proficiency}
          onChange={(e) => setProficiency(Number(e.target.value))}
          className="w-full accent-[#E8602E]"
        />
      </Field>

      <ToggleField
        label="Published"
        description="Display this skill on the public portfolio."
        checked={isPublished}
        onChange={setIsPublished}
      />

      <div className="flex justify-end gap-2.5 border-t border-[var(--border-glass)] pt-4">
        <button type="button" onClick={onClose} className="rounded-xl border border-[var(--border-glass-strong)] px-4 py-2 text-xs font-medium text-[var(--text-primary)]">
          Cancel
        </button>
        <button type="submit" disabled={mutation.isPending} className="btn-accent-glow inline-flex items-center gap-2 rounded-xl px-5 py-2 text-xs font-bold disabled:opacity-60">
          {mutation.isPending && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
          {initial ? 'Update Skill' : 'Add Skill'}
        </button>
      </div>
    </form>
  )
}

export function SkillsManager() {
  const { showToast } = useToast()
  const invalidate = useInvalidatePortfolio()
  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('All')
  const [editing, setEditing] = useState<Skill | null>(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [deleting, setDeleting] = useState<Skill | null>(null)

  const { data: skills = [], isLoading } = useQuery({
    queryKey: ADMIN_KEYS.skills,
    queryFn: skillsApi.list,
  })

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(skills.map((s) => s.category)))],
    [skills]
  )

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return skills.filter((s) => {
      if (categoryFilter !== 'All' && s.category !== categoryFilter) return false
      if (!q) return true
      return s.name.toLowerCase().includes(q) || s.category.toLowerCase().includes(q)
    })
  }, [skills, search, categoryFilter])

  const deleteMutation = useMutation({
    mutationFn: (id: string) => skillsApi.remove(id),
    onSuccess: async () => {
      await invalidate(ADMIN_KEYS.skills)
      showToast({ variant: 'success', title: 'Skill deleted' })
      setDeleting(null)
    },
    onError: (err: Error) => {
      showToast({ variant: 'error', title: 'Delete failed', description: err.message })
    },
  })

  return (
    <div>
      <AdminPageHeader
        eyebrow="Skills"
        title="Skills Management"
        description="Organize technical skills, categories, icons, and proficiency percentages."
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
            Add Skill
          </button>
        }
      />

      <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <SearchBar value={search} onChange={setSearch} placeholder="Search skills..." />
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="glass-input rounded-xl px-3.5 py-2.5 text-xs sm:w-52"
        >
          {categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>

      {isLoading ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <Skeleton key={idx} className="h-24 rounded-2xl" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <GlassCard padding="lg" className="text-center text-sm text-[var(--text-muted)]">
          No matching skills found.
        </GlassCard>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((skill) => {
            const Icon = resolveIcon(skill.icon)
            return (
              <GlassCard key={skill.id} padding="sm" className="rounded-2xl">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[#E8602E]">
                      <Icon size={16} />
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-[var(--text-primary)]">{skill.name}</p>
                      <p className="text-[11px] text-[var(--text-muted)]">{skill.category}</p>
                    </div>
                  </div>
                  <StatusBadge
                    label={`${skill.proficiency}%`}
                    tone={skill.is_published ? 'orange' : 'neutral'}
                  />
                </div>
                <div className="mt-3 flex items-center justify-between border-t border-[var(--border-glass)] pt-3">
                  <span className="text-[11px] text-[var(--text-muted)]">
                    Order #{skill.display_order} · {skill.is_published ? 'Live' : 'Hidden'}
                  </span>
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        setEditing(skill)
                        setModalOpen(true)
                      }}
                      aria-label={`Edit ${skill.name}`}
                      className="rounded-lg p-1.5 text-[var(--text-secondary)] hover:bg-[var(--border-glass)] hover:text-[var(--text-primary)]"
                    >
                      <Edit2 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleting(skill)}
                      aria-label={`Delete ${skill.name}`}
                      className="rounded-lg p-1.5 text-rose-400 hover:bg-rose-500/15"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </GlassCard>
            )
          })}
        </div>
      )}

      <Modal open={modalOpen} title={editing ? `Edit: ${editing.name}` : 'New Skill'} onClose={() => setModalOpen(false)} maxWidth="max-w-lg">
        <SkillForm key={editing?.id ?? 'new'} initial={editing} onClose={() => setModalOpen(false)} />
      </Modal>

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete Skill?"
        description={`Remove "${deleting?.name ?? ''}" from your skills collection?`}
        isLoading={deleteMutation.isPending}
        onConfirm={() => deleting && deleteMutation.mutate(deleting.id)}
        onCancel={() => setDeleting(null)}
      />
    </div>
  )
}
