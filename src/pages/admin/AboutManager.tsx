import { useState, type FormEvent } from 'react'
import { useMutation, useQuery } from '@tanstack/react-query'
import { Loader2, Plus, Save, Trash2 } from 'lucide-react'
import {
  AdminPageHeader,
  Field,
  TextArea,
  TextInput,
} from '../../components/admin/AdminUI'
import { GlassCard } from '../../components/common/GlassCard'
import { Skeleton } from '../../components/common/Skeleton'
import { useToast } from '../../context/ToastContext'
import { useInvalidatePortfolio } from '../../hooks/useInvalidatePortfolio'
import { ADMIN_KEYS, fetchAdminAbout, saveAdminAbout } from '../../services/adminService'
import type { About, AboutStat } from '../../types/portfolio'
import { nullableTrimmed } from '../../utils/adminHelpers'

function AboutForm({ initial }: { initial: About | null }) {
  const { showToast } = useToast()
  const invalidate = useInvalidatePortfolio()

  const [headline, setHeadline] = useState(initial?.headline ?? '')
  const [introduction, setIntroduction] = useState(initial?.introduction ?? '')
  const [background, setBackground] = useState(initial?.background ?? '')
  const [objectives, setObjectives] = useState(initial?.career_objectives ?? '')
  const [stats, setStats] = useState<AboutStat[]>(initial?.stats ?? [])

  const mutation = useMutation({
    mutationFn: saveAdminAbout,
    onSuccess: async () => {
      await invalidate(ADMIN_KEYS.about)
      showToast({
        variant: 'success',
        title: 'About section saved',
        description: 'Changes are now live on your portfolio.',
      })
    },
    onError: (err: Error) => {
      showToast({ variant: 'error', title: 'Save failed', description: err.message })
    },
  })

  const updateStat = (idx: number, key: keyof AboutStat, val: string) => {
    setStats((prev) => prev.map((item, i) => (i === idx ? { ...item, [key]: val } : item)))
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    mutation.mutate({
      headline: nullableTrimmed(headline),
      introduction: nullableTrimmed(introduction),
      background: nullableTrimmed(background),
      career_objectives: nullableTrimmed(objectives),
      stats: stats
        .filter((s) => s.label.trim() && s.value.trim())
        .map((s) => ({
          label: s.label.trim(),
          value: s.value.trim(),
          description: s.description?.trim() || undefined,
        })),
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <GlassCard padding="md" className="space-y-4 rounded-2xl">
        <Field label="Section Headline" htmlFor="about-headline">
          <TextInput
            id="about-headline"
            value={headline}
            onChange={(e) => setHeadline(e.target.value)}
            placeholder="Driven by Problem Solving & Innovation"
          />
        </Field>
        <Field label="Introduction" htmlFor="about-intro">
          <TextArea
            id="about-intro"
            rows={4}
            value={introduction}
            onChange={(e) => setIntroduction(e.target.value)}
          />
        </Field>
        <Field label="Background Story" htmlFor="about-bg">
          <TextArea
            id="about-bg"
            rows={4}
            value={background}
            onChange={(e) => setBackground(e.target.value)}
          />
        </Field>
        <Field label="Career Objectives" htmlFor="about-obj">
          <TextArea
            id="about-obj"
            rows={3}
            value={objectives}
            onChange={(e) => setObjectives(e.target.value)}
          />
        </Field>
      </GlassCard>

      <GlassCard padding="md" className="space-y-4 rounded-2xl">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">Highlight Stats</h2>
            <p className="text-xs text-[var(--text-muted)]">
              Displayed in the Hero bento strip and About stat cards.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setStats((prev) => [...prev, { value: '', label: '', description: '' }])}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#E8602E]/45 bg-[#E8602E]/10 px-3 py-2 text-xs font-medium text-[#E8602E] hover:bg-[#E8602E] hover:text-white"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Stat
          </button>
        </div>

        {stats.length === 0 ? (
          <p className="py-4 text-center text-xs text-[var(--text-muted)]">No stats added yet.</p>
        ) : (
          <div className="space-y-3">
            {stats.map((stat, idx) => (
              <div
                key={idx}
                className="grid items-center gap-3 rounded-xl border border-[var(--border-glass)] bg-[var(--bg-subtle)]/50 p-3 sm:grid-cols-[0.6fr_1fr_1.2fr_auto]"
              >
                <TextInput
                  placeholder="Value (e.g. 7.5)"
                  value={stat.value}
                  onChange={(e) => updateStat(idx, 'value', e.target.value)}
                />
                <TextInput
                  placeholder="Label (e.g. B.Tech CGPA)"
                  value={stat.label}
                  onChange={(e) => updateStat(idx, 'label', e.target.value)}
                />
                <TextInput
                  placeholder="Subtitle (optional)"
                  value={stat.description ?? ''}
                  onChange={(e) => updateStat(idx, 'description', e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => setStats((prev) => prev.filter((_, i) => i !== idx))}
                  aria-label="Remove stat"
                  className="rounded-lg p-2 text-rose-400 hover:bg-rose-500/15"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </GlassCard>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={mutation.isPending}
          className="btn-accent-glow inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-bold disabled:opacity-60"
        >
          {mutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          Save About
        </button>
      </div>
    </form>
  )
}

export function AboutManager() {
  const { data, isLoading } = useQuery({
    queryKey: ADMIN_KEYS.about,
    queryFn: fetchAdminAbout,
  })

  return (
    <div>
      <AdminPageHeader
        eyebrow="About"
        title="About Management"
        description="Update your headline, bio paragraphs, career objectives, and highlight stat cards."
      />
      {isLoading ? (
        <Skeleton className="h-96 w-full rounded-2xl" />
      ) : (
        <AboutForm key={data?.updated_at ?? 'empty'} initial={data ?? null} />
      )}
    </div>
  )
}
