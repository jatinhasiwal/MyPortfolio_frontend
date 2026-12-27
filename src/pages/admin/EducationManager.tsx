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
import { ADMIN_KEYS, educationApi } from '../../services/adminService'
import type { Education } from '../../types/portfolio'
import { nullableTrimmed } from '../../utils/adminHelpers'
import { formatYearRange } from '../../utils/formatters'

function EducationForm({ initial, onClose }: { initial: Education | null; onClose: () => void }) {
  const { showToast } = useToast()
  const invalidate = useInvalidatePortfolio()

  const [degree, setDegree] = useState(initial?.degree ?? '')
  const [institution, setInstitution] = useState(initial?.institution ?? '')
  const [field, setField] = useState(initial?.field_of_study ?? '')
  const [location, setLocation] = useState(initial?.location ?? '')
  const [startYear, setStartYear] = useState(initial?.start_year ?? '')
  const [endYear, setEndYear] = useState(initial?.end_year ?? '')
  const [grade, setGrade] = useState(initial?.grade ?? '')
  const [description, setDescription] = useState(initial?.description ?? '')
  const [order, setOrder] = useState(String(initial?.display_order ?? 0))
  const [isPublished, setIsPublished] = useState(initial?.is_published ?? true)

  const mutation = useMutation({
    mutationFn: (payload: Record<string, unknown>) =>
      initial ? educationApi.update(initial.id, payload) : educationApi.create(payload),
    onSuccess: async () => {
      await invalidate(ADMIN_KEYS.education)
      showToast({ variant: 'success', title: initial ? 'Education updated' : 'Education added' })
      onClose()
    },
    onError: (err: Error) => {
      showToast({ variant: 'error', title: 'Save failed', description: err.message })
    },
  })

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!degree.trim() || !institution.trim() || !startYear.trim()) return
    mutation.mutate({
      degree: degree.trim(),
      institution: institution.trim(),
      field_of_study: nullableTrimmed(field),
      location: nullableTrimmed(location),
      start_year: startYear.trim(),
      end_year: nullableTrimmed(endYear),
      grade: nullableTrimmed(grade),
      description: nullableTrimmed(description),
      display_order: Number(order) || 0,
      is_published: isPublished,
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Field label="Degree *" htmlFor="edu-degree">
        <TextInput id="edu-degree" value={degree} onChange={(e) => setDegree(e.target.value)} required />
      </Field>
      <Field label="Institution *" htmlFor="edu-inst">
        <TextInput id="edu-inst" value={institution} onChange={(e) => setInstitution(e.target.value)} required />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Field of Study" htmlFor="edu-field">
          <TextInput id="edu-field" value={field} onChange={(e) => setField(e.target.value)} />
        </Field>
        <Field label="Location" htmlFor="edu-loc">
          <TextInput id="edu-loc" value={location} onChange={(e) => setLocation(e.target.value)} />
        </Field>
      </div>
      <div className="grid gap-4 sm:grid-cols-4">
        <Field label="Start Year *" htmlFor="edu-start">
          <TextInput id="edu-start" value={startYear} onChange={(e) => setStartYear(e.target.value)} required placeholder="2020" />
        </Field>
        <Field label="End Year" htmlFor="edu-end">
          <TextInput id="edu-end" value={endYear} onChange={(e) => setEndYear(e.target.value)} placeholder="2024" />
        </Field>
        <Field label="Grade / CGPA" htmlFor="edu-grade">
          <TextInput id="edu-grade" value={grade} onChange={(e) => setGrade(e.target.value)} placeholder="CGPA: 7.5" />
        </Field>
        <Field label="Order" htmlFor="edu-order">
          <TextInput id="edu-order" type="number" value={order} onChange={(e) => setOrder(e.target.value)} />
        </Field>
      </div>
      <Field label="Academic Highlights" htmlFor="edu-desc">
        <TextArea id="edu-desc" rows={3} value={description} onChange={(e) => setDescription(e.target.value)} />
      </Field>
      <ToggleField label="Published" checked={isPublished} onChange={setIsPublished} />
      <div className="flex justify-end gap-2.5 border-t border-[var(--border-glass)] pt-4">
        <button type="button" onClick={onClose} className="rounded-xl border border-[var(--border-glass-strong)] px-4 py-2 text-xs font-medium text-[var(--text-primary)]">Cancel</button>
        <button type="submit" disabled={mutation.isPending} className="btn-accent-glow inline-flex items-center gap-2 rounded-xl px-5 py-2 text-xs font-bold disabled:opacity-60">
          {mutation.isPending && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
          {initial ? 'Update' : 'Add Education'}
        </button>
      </div>
    </form>
  )
}

export function EducationManager() {
  const { showToast } = useToast()
  const invalidate = useInvalidatePortfolio()
  const [search, setSearch] = useState('')
  const [editing, setEditing] = useState<Education | null>(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [deleting, setDeleting] = useState<Education | null>(null)

  const { data: items = [], isLoading } = useQuery({
    queryKey: ADMIN_KEYS.education,
    queryFn: educationApi.list,
  })

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return q
      ? items.filter(
          (i) => i.degree.toLowerCase().includes(q) || i.institution.toLowerCase().includes(q)
        )
      : items
  }, [items, search])

  const deleteMutation = useMutation({
    mutationFn: (id: string) => educationApi.remove(id),
    onSuccess: async () => {
      await invalidate(ADMIN_KEYS.education)
      showToast({ variant: 'success', title: 'Education entry removed' })
      setDeleting(null)
    },
  })

  return (
    <div>
      <AdminPageHeader
        eyebrow="Education"
        title="Education Management"
        description="Manage degrees, universities, graduation years, and CGPA/grades."
        actions={
          <button type="button" onClick={() => { setEditing(null); setModalOpen(true) }} className="btn-accent-glow inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold">
            <Plus className="h-3.5 w-3.5" /> Add Education
          </button>
        }
      />
      <div className="mb-5">
        <SearchBar value={search} onChange={setSearch} placeholder="Search degrees or institutions..." />
      </div>
      {isLoading ? (
        <Skeleton className="h-44 w-full rounded-2xl" />
      ) : filtered.length === 0 ? (
        <GlassCard padding="lg" className="text-center text-sm text-[var(--text-muted)]">
          No education records found.
        </GlassCard>
      ) : (
        <div className="space-y-3">
          {filtered.map((item) => (
            <GlassCard key={item.id} padding="sm" className="flex flex-col justify-between gap-4 rounded-2xl sm:flex-row sm:items-center">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-sm font-semibold text-[var(--text-primary)]">{item.degree}</h3>
                  <StatusBadge label={item.is_published ? 'Published' : 'Draft'} tone={item.is_published ? 'green' : 'amber'} />
                </div>
                <p className="mt-0.5 text-xs font-medium text-[#E8602E]">{item.institution}</p>
                <p className="mt-1 text-[11px] text-[var(--text-muted)]">
                  {formatYearRange(item.start_year, item.end_year)} {item.grade ? `· ${item.grade}` : ''}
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
      <Modal open={modalOpen} title={editing ? 'Edit Education' : 'New Education'} onClose={() => setModalOpen(false)}>
        <EducationForm key={editing?.id ?? 'new'} initial={editing} onClose={() => setModalOpen(false)} />
      </Modal>
      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete Education?"
        description={`Remove "${deleting?.degree ?? ''}"?`}
        isLoading={deleteMutation.isPending}
        onConfirm={() => deleting && deleteMutation.mutate(deleting.id)}
        onCancel={() => setDeleting(null)}
      />
    </div>
  )
}
