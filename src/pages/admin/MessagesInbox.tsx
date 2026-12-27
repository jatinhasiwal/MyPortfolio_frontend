import { useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { CheckCheck, Inbox, Mail, MailOpen, Trash2 } from 'lucide-react'
import {
  AdminPageHeader,
  ConfirmDialog,
  Modal,
  SearchBar,
  StatusBadge,
} from '../../components/admin/AdminUI'
import { GlassCard } from '../../components/common/GlassCard'
import { Skeleton } from '../../components/common/Skeleton'
import { useToast } from '../../context/ToastContext'
import {
  ADMIN_KEYS,
  deleteAdminMessage,
  fetchAdminMessages,
  setMessageReadStatus,
} from '../../services/adminService'
import type { ContactMessage } from '../../types/portfolio'
import { formatMonthYear } from '../../utils/formatters'

export function MessagesInbox() {
  const { showToast } = useToast()
  const queryClient = useQueryClient()
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState<'all' | 'unread' | 'read'>('all')
  const [selected, setSelected] = useState<ContactMessage | null>(null)
  const [deleting, setDeleting] = useState<ContactMessage | null>(null)

  const { data: messages = [], isLoading } = useQuery({
    queryKey: ADMIN_KEYS.messages,
    queryFn: fetchAdminMessages,
  })

  const refresh = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ADMIN_KEYS.messages }),
      queryClient.invalidateQueries({ queryKey: ADMIN_KEYS.dashboard }),
    ])
  }

  const readMutation = useMutation({
    mutationFn: ({ id, is_read }: { id: string; is_read: boolean }) =>
      setMessageReadStatus(id, is_read),
    onSuccess: refresh,
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteAdminMessage(id),
    onSuccess: async () => {
      await refresh()
      showToast({ variant: 'success', title: 'Message deleted' })
      setDeleting(null)
      if (selected?.id === deleting?.id) setSelected(null)
    },
  })

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return messages.filter((msg) => {
      if (filter === 'unread' && msg.is_read) return false
      if (filter === 'read' && !msg.is_read) return false
      if (!q) return true
      return (
        msg.sender_name.toLowerCase().includes(q) ||
        msg.sender_email.toLowerCase().includes(q) ||
        msg.subject.toLowerCase().includes(q) ||
        msg.message.toLowerCase().includes(q)
      )
    })
  }, [messages, search, filter])

  const openMessage = (msg: ContactMessage) => {
    setSelected(msg)
    if (!msg.is_read) {
      readMutation.mutate({ id: msg.id, is_read: true })
    }
  }

  return (
    <div>
      <AdminPageHeader
        eyebrow="Messages"
        title="Contact Inbox"
        description="Private contact form submissions stored securely in MongoDB (admin-only access)."
      />

      <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <SearchBar value={search} onChange={setSearch} placeholder="Search sender, subject, message..." />
        <div className="flex gap-2">
          {(['all', 'unread', 'read'] as const).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              className={`rounded-xl px-3.5 py-2 text-xs font-medium capitalize transition-colors ${
                filter === key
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
        <Skeleton className="h-44 w-full rounded-2xl" />
      ) : filtered.length === 0 ? (
        <GlassCard padding="lg" className="flex flex-col items-center gap-2 text-center text-sm text-[var(--text-muted)]">
          <Inbox className="h-8 w-8 opacity-50" />
          No messages match this filter.
        </GlassCard>
      ) : (
        <div className="space-y-3">
          {filtered.map((msg) => (
            <GlassCard key={msg.id} interactive padding="sm" className="rounded-2xl">
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <button
                  type="button"
                  onClick={() => openMessage(msg)}
                  className="min-w-0 flex-1 text-left"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="truncate text-sm font-semibold text-[var(--text-primary)]">
                      {msg.subject}
                    </span>
                    <StatusBadge
                      label={msg.is_read ? 'Read' : 'Unread'}
                      tone={msg.is_read ? 'neutral' : 'orange'}
                    />
                  </div>
                  <p className="mt-1 text-xs text-[var(--text-secondary)]">
                    {msg.sender_name} ({msg.sender_email}) · {formatMonthYear(msg.created_at)}
                  </p>
                  <p className="mt-1 line-clamp-1 text-xs text-[var(--text-muted)]">{msg.message}</p>
                </button>

                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => readMutation.mutate({ id: msg.id, is_read: !msg.is_read })}
                    aria-label={msg.is_read ? 'Mark unread' : 'Mark read'}
                    title={msg.is_read ? 'Mark unread' : 'Mark read'}
                    className="rounded-xl border border-[var(--border-glass-strong)] p-2 text-[var(--text-secondary)] hover:text-[#E8602E]"
                  >
                    {msg.is_read ? <Mail className="h-4 w-4" /> : <MailOpen className="h-4 w-4" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleting(msg)}
                    aria-label="Delete message"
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
        open={Boolean(selected)}
        title={selected?.subject ?? 'Message'}
        onClose={() => setSelected(null)}
      >
        {selected && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-glass)] pb-4 text-xs text-[var(--text-secondary)]">
              <div>
                <p className="text-sm font-semibold text-[var(--text-primary)]">
                  {selected.sender_name}
                </p>
                <p>{selected.sender_email}</p>
              </div>
              <span className="inline-flex items-center gap-1 text-[var(--text-muted)]">
                <CheckCheck className="h-3.5 w-3.5 text-[#E8602E]" />
                {formatMonthYear(selected.created_at)}
              </span>
            </div>

            <p className="whitespace-pre-line text-sm leading-relaxed text-[var(--text-secondary)]">
              {selected.message}
            </p>

            <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-[var(--border-glass)] pt-4">
              <a
                href={`mailto:${selected.sender_email}?subject=${encodeURIComponent(`Re: ${selected.subject}`)}`}
                className="btn-accent-glow inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-bold"
              >
                <Mail className="h-3.5 w-3.5" />
                Reply via Email
              </a>
              <button
                type="button"
                onClick={() => setDeleting(selected)}
                className="inline-flex items-center gap-2 rounded-xl border border-rose-500/35 px-4 py-2.5 text-xs font-medium text-rose-400 hover:bg-rose-500/15"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete
              </button>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete Message?"
        description={`Permanently delete the message from "${deleting?.sender_name ?? ''}"?`}
        isLoading={deleteMutation.isPending}
        onConfirm={() => deleting && deleteMutation.mutate(deleting.id)}
        onCancel={() => setDeleting(null)}
      />
    </div>
  )
}
