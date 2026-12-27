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
  TextArea,
  TextInput,
  ToggleField,
} from '../../components/admin/AdminUI'
import { GlassCard } from '../../components/common/GlassCard'
import { Skeleton } from '../../components/common/Skeleton'
import { useToast } from '../../context/ToastContext'
import { useInvalidatePortfolio } from '../../hooks/useInvalidatePortfolio'
import { ADMIN_KEYS, experienceApi } from '../../services/adminService'
import type { Experience } from '../../types/portfolio'
import { nullableTrimmed, splitLines } from '../../utils/adminHelpers'
import { formatDateRange } from '../../utils/formatters'

function ExperienceForm({ initial, onClose }: { initial: Experience | null; onClose: () => void }) {
  const { showToast } = useToast()
  const invalidate = useInvalidatePortfolio()

  const [company, setCompany] = useState(initial?.company ?? '')
  const [designation, setDesignation] = useState(initial?.designation ?? '')
  const [type, setType] = useState(initial?.employment_type ?? 'Full-time')
  const [location, setLocation] = useState(initial?.location ?? '')
  const [startDate, setStartDate] = useState(initial?.start_date ?? '')
  const [endDate, setEndDate] = useState(initial?.end_date ?? '')
  const [isCurrent, setIsCurrent] = useState(initial?.is_current ?? false)
  const [description, setDescription] = useState(initial?.description ?? '')
  const [responsibilities, setResponsibilities] = useState((initial?.responsibilities ?? []).join('\n'))
  const [order, setOrder] = useState(String(initial?.display_order ?? 0))
  const [isPublished, setIsPublished] = useState(initial?.is_published ?? true)

  const mutation = useMutation({
    mutationFn: (payload: Record<string, unknown>) =>
      initial ? experienceApi.update(initial.id, payload) : experienceApi.create(payload),
    onSuccess: async () => {
      await invalidate(ADMIN_KEYS.experience)
      showToast({ variant: 'success', title: initial ? 'Experience updated' : 'Experience added' })
      onClose()
    },
    onError: (err: Error) => {
      showToast({ variant: 'error', title: 'Save failed', description: err.message })
    },
  })

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!company.trim() || !designation.trim() || !startDate.trim()) return
    mutation.mutate({
      company: company.trim(),
      designation: designation.trim(),
      employment_type: nullableTrimmed(type),
      location: nullableTrimmed(location),
      start_date: startDate.trim(),
      end_date: isCurrent ? null : nullableTrimmed(endDate),
      is_current: isCurrent,
      description: nullableTrimmed(description),
      responsibilities: splitLines(responsibilities),
      display_order: Number(order) || 0,
      is_published: isPublished,
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Company *" htmlFor="exp-company">
          <TextInput id="exp-company" value={company} onChange={(e) => setCompany(e.target.value)} required />
        </Field>
        <Field label="Designation / Role *" htmlFor="exp-role">
          <TextInput id="exp-role" value={designation} onChange={(e) => setDesignation(e.target.value)} required />
        </Field>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Employment Type" htmlFor="exp-type">
          <TextInput id="exp-type" value={type} onChange={(e) => setType(e.target.value)} placeholder="Full-time, Internship, Freelance" />
        </Field>
        <Field label="Location" htmlFor="exp-loc">
          <TextInput id="exp-loc" value={location} onChange={(e) => setLocation(e.target.value)} />
        </Field>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Start Date *" htmlFor="exp-start">
          <TextInput id="exp-start" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} required />
        </Field>
        <Field label="End Date" htmlFor="exp-end">
          <TextInput id="exp-end" type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} disabled={isCurrent} />
        </Field>
        <Field label="Display Order" htmlFor="exp-order">
          <TextInput id="exp-order" type="number" value={order} onChange={(e) => setOrder(e.target.value)} />
        </Field>
      </div>
      <Field label="Summary" htmlFor="exp-desc">
        <TextArea id="exp-desc" rows={2} value={description} onChange={(e) => setDescription(e.target.value)} />
      </Field>
      <Field label="Responsibilities (one per line)" htmlFor="exp-resp">
        <TextArea id="exp-resp" rows={4} value={responsibilities} onChange={(e) => setResponsibilities(e.target.value)} />
      </Field>
      <div className="grid gap-3 sm:grid-cols-2">
        <ToggleField label="Currently Working Here" checked={isCurrent} onChange={setIsCurrent} />
        <ToggleField label="Published" checked={isPublished} onChange={setIsPublished} />
      </div>
      <div className="flex justify-end gap-2.5 border-t border-[var(--border-glass)] pt-4">
        <button type="button" onClick={onClose} className="rounded-xl border border-[var(--border-glass-strong)] px-4 py-2 text-xs font-medium text-[var(--text-primary)]">Cancel</button>
        <button type="submit" disabled={mutation.isPending} className="btn-accent-glow inline-flex items-center gap-2 rounded-xl px-5 py-2 text-xs font-bold disabled:opacity-60">
          {mutation.isPending && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
          {initial ? 'Update' : 'Add Experience'}
        </button>
      </div>
    </form>
  )
}

export function ExperienceManager() {
  const { showToast } = useToast()
  const invalidate = useInvalidatePortfolio()
  const [search, setSearch] = useState('')
  const [editing, setEditing] = useState<Experience | null>(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [deleting, setDeleting] = useState<Experience | null>(null)

  const { data: items = [], isLoading } = useQuery({
    queryKey: ADMIN_KEYS.experience,
    queryFn: experienceApi.list,
  })

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return q
      ? items.filter(
          (i) => i.company.toLowerCase().includes(q) || i.designation.toLowerCase().includes(q)
        )
      : items
  }, [items, search])

  const deleteMutation = useMutation({
    mutationFn: (id: string) => experienceApi.remove(id),
    onSuccess: async () => {
      await invalidate(ADMIN_KEYS.experience)
      showToast({ variant: 'success', title: 'Experience removed' })
      setDeleting(null)
    },
  })

  return (
    <div>
      <AdminPageHeader
        eyebrow="Experience"
        title="Experience Management"
        description="Manage work history, internships, dates, and bullet-point responsibilities."
        actions={
          <button type="button" onClick={() => { setEditing(null); setModalOpen(true) }} className="btn-accent-glow inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold">
            <Plus className="h-3.5 w-3.5" /> Add Experience
          </button>
        }
      />
      <div className="mb-5">
        <SearchBar value={search} onChange={setSearch} placeholder="Search roles or companies..." />
      </div>
      {isLoading ? (
        <Skeleton className="h-44 w-full rounded-2xl" />
      ) : filtered.length === 0 ? (
        <GlassCard padding="lg" className="text-center text-sm text-[var(--text-muted)]">
          No experience entries added yet.
        </GlassCard>
      ) : (
        <div className="space-y-3">
          {filtered.map((item) => (
            <GlassCard key={item.id} padding="sm" className="flex flex-col justify-between gap-4 rounded-2xl sm:flex-row sm:items-center">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-sm font-semibold text-[var(--text-primary)]">{item.designation}</h3>
                  <StatusBadge label={item.is_published ? 'Published' : 'Draft'} tone={item.is_published ? 'green' : 'amber'} />
                </div>
                <p className="mt-0.5 text-xs font-medium text-[#E8602E]">{item.company}</p>
                <p className="mt-1 text-[11px] text-[var(--text-muted)]">
                  {formatDateRange(item.start_date, item.end_date, item.is_current)}
                </p>
              </div>
              <div className="flex gap-2">
                <button type="button" onClick={() => { setEditing(item); setModalOpen(true) }} className="rounded-xl border border-[var(--border-glass-strong)] p-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
                  <Edit2 className="h-4 w-4" />
                </button>
                <button type="button" onClick={() => setDeleting(item)} className="rounded-xl border border-rose-500/35 p-2 text-rose-400 hover:bg-rose-500/15">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </GlassCard>
          ))}
        </div>
      )}
      <Modal open={modalOpen} title={editing ? `Edit: ${editing.company}` : 'New Experience'} onClose={() => setModalOpen(false)}>
        <ExperienceForm key={editing?.id ?? 'new'} initial={editing} onClose={() => setModalOpen(false)} />
      </Modal>
      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete Experience?"
        description={`Remove "${deleting?.designation ?? ''}" at ${deleting?.company ?? ''}?`}
        isLoading={deleteMutation.isPending}
        onConfirm={() => deleting && deleteMutation.mutate(deleting.id)}
        onCancel={() => setDeleting(null)}
      />
    </div>
  )
}
