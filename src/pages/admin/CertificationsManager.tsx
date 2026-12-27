import { useMemo, useState, type FormEvent } from 'react'
import { useMutation, useQuery } from '@tanstack/react-query'
import { Award, Edit2, ExternalLink, Loader2, Plus, Trash2 } from 'lucide-react'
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
import { FileUploader } from '../../components/admin/FileUploader'
import { GlassCard } from '../../components/common/GlassCard'
import { Skeleton } from '../../components/common/Skeleton'
import { useToast } from '../../context/ToastContext'
import { useInvalidatePortfolio } from '../../hooks/useInvalidatePortfolio'
import { ADMIN_KEYS, certificationsApi } from '../../services/adminService'
import type { Certification } from '../../types/portfolio'
import { nullableTrimmed } from '../../utils/adminHelpers'
import { formatMonthYear, isSafeHttpUrl } from '../../utils/formatters'

function CertForm({ initial, onClose }: { initial: Certification | null; onClose: () => void }) {
  const { showToast } = useToast()
  const invalidate = useInvalidatePortfolio()

  const [title, setTitle] = useState(initial?.title ?? '')
  const [issuer, setIssuer] = useState(initial?.issuer ?? '')
  const [issueDate, setIssueDate] = useState(initial?.issue_date ?? '')
  const [expiryDate, setExpiryDate] = useState(initial?.expiry_date ?? '')
  const [credentialId, setCredentialId] = useState(initial?.credential_id ?? '')
  const [credentialUrl, setCredentialUrl] = useState(initial?.credential_url ?? '')
  const [imageUrl, setImageUrl] = useState<string | null>(initial?.image_url ?? null)
  const [order, setOrder] = useState(String(initial?.display_order ?? 0))
  const [isPublished, setIsPublished] = useState(initial?.is_published ?? true)

  const mutation = useMutation({
    mutationFn: (payload: Record<string, unknown>) =>
      initial ? certificationsApi.update(initial.id, payload) : certificationsApi.create(payload),
    onSuccess: async () => {
      await invalidate(ADMIN_KEYS.certifications)
      showToast({ variant: 'success', title: initial ? 'Certificate updated' : 'Certificate added' })
      onClose()
    },
    onError: (err: Error) => {
      showToast({ variant: 'error', title: 'Save failed', description: err.message })
    },
  })

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!title.trim() || !issuer.trim()) return
    mutation.mutate({
      title: title.trim(),
      issuer: issuer.trim(),
      issue_date: nullableTrimmed(issueDate),
      expiry_date: nullableTrimmed(expiryDate),
      credential_id: nullableTrimmed(credentialId),
      credential_url: nullableTrimmed(credentialUrl),
      image_url: imageUrl,
      display_order: Number(order) || 0,
      is_published: isPublished,
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Certificate Title *" htmlFor="cert-title">
          <TextInput id="cert-title" value={title} onChange={(e) => setTitle(e.target.value)} required />
        </Field>
        <Field label="Issuing Organization *" htmlFor="cert-issuer">
          <TextInput id="cert-issuer" value={issuer} onChange={(e) => setIssuer(e.target.value)} required />
        </Field>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Issue Date" htmlFor="cert-issue">
          <TextInput id="cert-issue" type="date" value={issueDate} onChange={(e) => setIssueDate(e.target.value)} />
        </Field>
        <Field label="Expiry Date" htmlFor="cert-expiry">
          <TextInput id="cert-expiry" type="date" value={expiryDate} onChange={(e) => setExpiryDate(e.target.value)} />
        </Field>
        <Field label="Order" htmlFor="cert-order">
          <TextInput id="cert-order" type="number" value={order} onChange={(e) => setOrder(e.target.value)} />
        </Field>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Credential ID" htmlFor="cert-id">
          <TextInput id="cert-id" value={credentialId} onChange={(e) => setCredentialId(e.target.value)} />
        </Field>
        <Field label="Verification URL" htmlFor="cert-url">
          <TextInput id="cert-url" value={credentialUrl} onChange={(e) => setCredentialUrl(e.target.value)} placeholder="https://..." />
        </Field>
      </div>
      <Field label="Certificate Image / PDF">
        <FileUploader
          bucket="certificates"
          value={imageUrl}
          onChange={(res) => setImageUrl(res ? res.url : null)}
          accept="image/png,image/jpeg,image/webp,application/pdf"
          label="Drop certificate image or PDF"
          helperText="Images or PDF up to 10 MB"
          mode="any"
        />
      </Field>
      <ToggleField label="Published" checked={isPublished} onChange={setIsPublished} />
      <div className="flex justify-end gap-2.5 border-t border-[var(--border-glass)] pt-4">
        <button type="button" onClick={onClose} className="rounded-xl border border-[var(--border-glass-strong)] px-4 py-2 text-xs font-medium text-[var(--text-primary)]">Cancel</button>
        <button type="submit" disabled={mutation.isPending} className="btn-accent-glow inline-flex items-center gap-2 rounded-xl px-5 py-2 text-xs font-bold disabled:opacity-60">
          {mutation.isPending && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
          {initial ? 'Update' : 'Add Certificate'}
        </button>
      </div>
    </form>
  )
}

export function CertificationsManager() {
  const { showToast } = useToast()
  const invalidate = useInvalidatePortfolio()
  const [search, setSearch] = useState('')
  const [editing, setEditing] = useState<Certification | null>(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [deleting, setDeleting] = useState<Certification | null>(null)

  const { data: items = [], isLoading } = useQuery({
    queryKey: ADMIN_KEYS.certifications,
    queryFn: certificationsApi.list,
  })

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return q
      ? items.filter(
          (i) => i.title.toLowerCase().includes(q) || i.issuer.toLowerCase().includes(q)
        )
      : items
  }, [items, search])

  const deleteMutation = useMutation({
    mutationFn: (id: string) => certificationsApi.remove(id),
    onSuccess: async () => {
      await invalidate(ADMIN_KEYS.certifications)
      showToast({ variant: 'success', title: 'Certificate deleted' })
      setDeleting(null)
    },
  })

  return (
    <div>
      <AdminPageHeader
        eyebrow="Certifications"
        title="Certifications Management"
        description="Upload certificate images or PDFs, issuers, issue dates, and verification links."
        actions={
          <button type="button" onClick={() => { setEditing(null); setModalOpen(true) }} className="btn-accent-glow inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold">
            <Plus className="h-3.5 w-3.5" /> Add Certificate
          </button>
        }
      />
      <div className="mb-5">
        <SearchBar value={search} onChange={setSearch} placeholder="Search certificates..." />
      </div>
      {isLoading ? (
        <Skeleton className="h-44 w-full rounded-2xl" />
      ) : filtered.length === 0 ? (
        <GlassCard padding="lg" className="text-center text-sm text-[var(--text-muted)]">
          No certificates added yet.
        </GlassCard>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => (
            <GlassCard key={item.id} padding="sm" className="flex flex-col rounded-2xl">
              <div className="mb-3 flex aspect-[16/10] items-center justify-center overflow-hidden rounded-xl border border-[var(--border-glass)] bg-[var(--bg-subtle)]">
                {item.image_url && isSafeHttpUrl(item.image_url) && !item.image_url.endsWith('.pdf') ? (
                  <img src={item.image_url} alt={item.title} className="h-full w-full object-cover" />
                ) : (
                  <Award className="h-8 w-8 text-[#E8602E]/65" />
                )}
              </div>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-sm font-semibold text-[var(--text-primary)]">{item.title}</h3>
                  <p className="text-xs font-medium text-[#E8602E]">{item.issuer}</p>
                </div>
                <StatusBadge label={item.is_published ? 'Live' : 'Draft'} tone={item.is_published ? 'green' : 'amber'} />
              </div>
              {item.issue_date && (
                <p className="mt-1.5 text-[11px] text-[var(--text-muted)]">Issued {formatMonthYear(item.issue_date)}</p>
              )}
              <div className="mt-auto flex items-center justify-between border-t border-[var(--border-glass)] pt-3">
                {item.credential_url && isSafeHttpUrl(item.credential_url) ? (
                  <a href={item.credential_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-[11px] font-medium text-[#E8602E] hover:underline">
                    Verify <ExternalLink className="h-3 w-3" />
                  </a>
                ) : (
                  <span />
                )}
                <div className="flex gap-1">
                  <button type="button" onClick={() => { setEditing(item); setModalOpen(true) }} className="rounded-lg p-1.5 text-[var(--text-secondary)] hover:bg-[var(--border-glass)]">
                    <Edit2 className="h-3.5 w-3.5" />
                  </button>
                  <button type="button" onClick={() => setDeleting(item)} className="rounded-lg p-1.5 text-rose-400 hover:bg-rose-500/15">
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </GlassCard>
          ))}
        </div>
      )}
      <Modal open={modalOpen} title={editing ? 'Edit Certificate' : 'New Certificate'} onClose={() => setModalOpen(false)}>
        <CertForm key={editing?.id ?? 'new'} initial={editing} onClose={() => setModalOpen(false)} />
      </Modal>
      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete Certificate?"
        description={`Remove "${deleting?.title ?? ''}" from your certifications?`}
        isLoading={deleteMutation.isPending}
        onConfirm={() => deleting && deleteMutation.mutate(deleting.id)}
        onCancel={() => setDeleting(null)}
      />
    </div>
  )
}
