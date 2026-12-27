import { useMemo, useState, type FormEvent } from 'react'
import { useMutation, useQuery } from '@tanstack/react-query'
import { Edit2, ExternalLink, Loader2, Plus, Trash2 } from 'lucide-react'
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
import { ADMIN_KEYS, socialLinksApi } from '../../services/adminService'
import type { SocialLink } from '../../types/portfolio'
import { nullableTrimmed } from '../../utils/adminHelpers'
import { isSafeHttpUrl } from '../../utils/formatters'
import { resolveSocialIcon } from '../../utils/icons'

function SocialForm({ initial, onClose }: { initial: SocialLink | null; onClose: () => void }) {
  const { showToast } = useToast()
  const invalidate = useInvalidatePortfolio()

  const [platform, setPlatform] = useState(initial?.platform ?? '')
  const [url, setUrl] = useState(initial?.url ?? '')
  const [icon, setIcon] = useState(initial?.icon ?? '')
  const [order, setOrder] = useState(String(initial?.display_order ?? 0))
  const [isPublished, setIsPublished] = useState(initial?.is_published ?? true)

  const mutation = useMutation({
    mutationFn: (payload: Record<string, unknown>) =>
      initial ? socialLinksApi.update(initial.id, payload) : socialLinksApi.create(payload),
    onSuccess: async () => {
      await invalidate(ADMIN_KEYS.socialLinks)
      showToast({ variant: 'success', title: initial ? 'Social link updated' : 'Social link added' })
      onClose()
    },
    onError: (err: Error) => {
      showToast({ variant: 'error', title: 'Save failed', description: err.message })
    },
  })

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!platform.trim() || !url.trim()) return
    mutation.mutate({
      platform: platform.trim(),
      url: url.trim(),
      icon: nullableTrimmed(icon),
      display_order: Number(order) || 0,
      is_published: isPublished,
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Platform *" htmlFor="soc-platform">
          <TextInput id="soc-platform" value={platform} onChange={(e) => setPlatform(e.target.value)} placeholder="GitHub, LinkedIn, X, YouTube..." required />
        </Field>
        <Field label="Icon Key" htmlFor="soc-icon" hint="github, linkedin, x, instagram, youtube, mail, globe">
          <TextInput id="soc-icon" value={icon} onChange={(e) => setIcon(e.target.value)} />
        </Field>
      </div>
      <Field label="URL *" htmlFor="soc-url" hint="Supports https://, http://, and mailto:">
        <TextInput id="soc-url" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://github.com/..." required />
      </Field>
      <Field label="Display Order" htmlFor="soc-order">
        <TextInput id="soc-order" type="number" value={order} onChange={(e) => setOrder(e.target.value)} />
      </Field>
      <ToggleField label="Published" checked={isPublished} onChange={setIsPublished} />
      <div className="flex justify-end gap-2.5 border-t border-[var(--border-glass)] pt-4">
        <button type="button" onClick={onClose} className="rounded-xl border border-[var(--border-glass-strong)] px-4 py-2 text-xs font-medium text-[var(--text-primary)]">Cancel</button>
        <button type="submit" disabled={mutation.isPending} className="btn-accent-glow inline-flex items-center gap-2 rounded-xl px-5 py-2 text-xs font-bold disabled:opacity-60">
          {mutation.isPending && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
          {initial ? 'Update' : 'Add Link'}
        </button>
      </div>
    </form>
  )
}

export function SocialLinksManager() {
  const { showToast } = useToast()
  const invalidate = useInvalidatePortfolio()
  const [search, setSearch] = useState('')
  const [editing, setEditing] = useState<SocialLink | null>(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [deleting, setDeleting] = useState<SocialLink | null>(null)

  const { data: items = [], isLoading } = useQuery({
    queryKey: ADMIN_KEYS.socialLinks,
    queryFn: socialLinksApi.list,
  })

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return q
      ? items.filter(
          (i) => i.platform.toLowerCase().includes(q) || i.url.toLowerCase().includes(q)
        )
      : items
  }, [items, search])

  const deleteMutation = useMutation({
    mutationFn: (id: string) => socialLinksApi.remove(id),
    onSuccess: async () => {
      await invalidate(ADMIN_KEYS.socialLinks)
      showToast({ variant: 'success', title: 'Social link deleted' })
      setDeleting(null)
    },
  })

  return (
    <div>
      <AdminPageHeader
        eyebrow="Social Links"
        title="Social Media & Links"
        description="Manage GitHub, LinkedIn, X/Twitter, YouTube, Instagram, and email links across your hero, contact card, and footer."
        actions={
          <button type="button" onClick={() => { setEditing(null); setModalOpen(true) }} className="btn-accent-glow inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold">
            <Plus className="h-3.5 w-3.5" /> Add Link
          </button>
        }
      />
      <div className="mb-5">
        <SearchBar value={search} onChange={setSearch} placeholder="Search platforms..." />
      </div>
      {isLoading ? (
        <Skeleton className="h-44 w-full rounded-2xl" />
      ) : filtered.length === 0 ? (
        <GlassCard padding="lg" className="text-center text-sm text-[var(--text-muted)]">
          No social links added yet.
        </GlassCard>
      ) : (
        <div className="space-y-3">
          {filtered.map((item) => {
            const Icon = resolveSocialIcon(item.platform, item.icon)
            return (
              <GlassCard key={item.id} padding="sm" className="flex flex-col justify-between gap-4 rounded-2xl sm:flex-row sm:items-center">
                <div className="flex min-w-0 items-center gap-3.5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[#E8602E]">
                    <Icon size={17} />
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-semibold text-[var(--text-primary)]">{item.platform}</p>
                      <StatusBadge label={item.is_published ? 'Live' : 'Hidden'} tone={item.is_published ? 'green' : 'neutral'} />
                    </div>
                    <p className="truncate font-[var(--font-mono)] text-xs text-[var(--text-muted)]">{item.url}</p>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  {isSafeHttpUrl(item.url) && (
                    <a href={item.url} target="_blank" rel="noopener noreferrer" className="rounded-xl border border-[var(--border-glass-strong)] p-2 text-[var(--text-secondary)] hover:text-[#E8602E]">
                      <ExternalLink className="h-4 w-4" />
                    </a>
                  )}
                  <button type="button" onClick={() => { setEditing(item); setModalOpen(true) }} className="rounded-xl border border-[var(--border-glass-strong)] p-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
                    <Edit2 className="h-4 w-4" />
                  </button>
                  <button type="button" onClick={() => setDeleting(item)} className="rounded-xl border border-rose-500/35 p-2 text-rose-400 hover:bg-rose-500/15">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </GlassCard>
            )
          })}
        </div>
      )}
      <Modal open={modalOpen} title={editing ? `Edit: ${editing.platform}` : 'New Social Link'} onClose={() => setModalOpen(false)} maxWidth="max-w-lg">
        <SocialForm key={editing?.id ?? 'new'} initial={editing} onClose={() => setModalOpen(false)} />
      </Modal>
      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete Social Link?"
        description={`Remove "${deleting?.platform ?? ''}" from your site?`}
        isLoading={deleteMutation.isPending}
        onConfirm={() => deleting && deleteMutation.mutate(deleting.id)}
        onCancel={() => setDeleting(null)}
      />
    </div>
  )
}
