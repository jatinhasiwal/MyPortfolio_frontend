import { useState, type FormEvent } from 'react'
import { useMutation, useQuery } from '@tanstack/react-query'
import { Loader2, Save } from 'lucide-react'
import {
  AdminPageHeader,
  Field,
  TextArea,
  TextInput,
  ToggleField,
} from '../../components/admin/AdminUI'
import { GlassCard } from '../../components/common/GlassCard'
import { Skeleton } from '../../components/common/Skeleton'
import { useToast } from '../../context/ToastContext'
import { useInvalidatePortfolio } from '../../hooks/useInvalidatePortfolio'
import { ADMIN_KEYS, fetchAdminSettings, saveAdminSettings } from '../../services/adminService'
import type { SiteSettings, ThemeMode } from '../../types/portfolio'
import { nullableTrimmed } from '../../utils/adminHelpers'

function SettingsForm({ initial }: { initial: SiteSettings | null }) {
  const { showToast } = useToast()
  const invalidate = useInvalidatePortfolio()

  const [siteTitle, setSiteTitle] = useState(initial?.site_title ?? 'Portfolio')
  const [tagline, setTagline] = useState(initial?.site_tagline ?? '')
  const [metaDesc, setMetaDesc] = useState(initial?.meta_description ?? '')
  const [ogImage, setOgImage] = useState(initial?.og_image_url ?? '')
  const [defaultTheme, setDefaultTheme] = useState<ThemeMode>(initial?.default_theme ?? 'dark')
  const [footerText, setFooterText] = useState(initial?.footer_text ?? '')
  const [showResume, setShowResume] = useState(initial?.show_resume_button ?? true)
  const [showBadge, setShowBadge] = useState(initial?.show_availability_badge ?? true)

  const mutation = useMutation({
    mutationFn: saveAdminSettings,
    onSuccess: async () => {
      await invalidate(ADMIN_KEYS.settings)
      showToast({
        variant: 'success',
        title: 'Settings saved',
        description: 'SEO metadata and global site preferences updated.',
      })
    },
    onError: (err: Error) => {
      showToast({ variant: 'error', title: 'Save failed', description: err.message })
    },
  })

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    mutation.mutate({
      site_title: siteTitle.trim() || 'Portfolio',
      site_tagline: nullableTrimmed(tagline),
      meta_description: nullableTrimmed(metaDesc),
      og_image_url: nullableTrimmed(ogImage),
      default_theme: defaultTheme,
      accent_color: '#E8602E',
      show_resume_button: showResume,
      show_availability_badge: showBadge,
      footer_text: nullableTrimmed(footerText),
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <GlassCard padding="md" className="space-y-4 rounded-2xl">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Site Title (Browser Tab / SEO)" htmlFor="settings-title">
            <TextInput
              id="settings-title"
              value={siteTitle}
              onChange={(e) => setSiteTitle(e.target.value)}
              required
            />
          </Field>
          <Field label="Navbar Subtitle / Tagline" htmlFor="settings-tagline">
            <TextInput
              id="settings-tagline"
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
            />
          </Field>
        </div>

        <Field
          label="SEO Meta Description"
          hint="Recommended: 120–160 characters."
          htmlFor="settings-meta"
        >
          <TextArea
            id="settings-meta"
            rows={3}
            value={metaDesc}
            onChange={(e) => setMetaDesc(e.target.value)}
          />
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Open Graph Image URL" htmlFor="settings-og">
            <TextInput
              id="settings-og"
              value={ogImage}
              onChange={(e) => setOgImage(e.target.value)}
              placeholder="https://..."
            />
          </Field>
          <Field label="Default Theme for First-Time Visitors" htmlFor="settings-theme">
            <select
              id="settings-theme"
              value={defaultTheme}
              onChange={(e) => setDefaultTheme(e.target.value as ThemeMode)}
              className="glass-input w-full rounded-xl px-3.5 py-2.5 text-sm"
            >
              <option value="dark">Dark Mode (Obsidian)</option>
              <option value="light">Light Mode (Warm Cream)</option>
            </select>
          </Field>
        </div>

        <Field label="Footer Copyright Text" htmlFor="settings-footer">
          <TextInput
            id="settings-footer"
            value={footerText}
            onChange={(e) => setFooterText(e.target.value)}
            placeholder="© 2026 Your Name. All rights reserved."
          />
        </Field>

        <div className="grid gap-3 pt-2 sm:grid-cols-2">
          <ToggleField
            label="Show Download Resume Button"
            description="Toggle resume CTA in hero when a PDF URL exists."
            checked={showResume}
            onChange={setShowResume}
          />
          <ToggleField
            label="Show Availability Status"
            description="Display your open-to-work label in hero."
            checked={showBadge}
            onChange={setShowBadge}
          />
        </div>
      </GlassCard>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={mutation.isPending}
          className="btn-accent-glow inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-bold disabled:opacity-60"
        >
          {mutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          Save Settings
        </button>
      </div>
    </form>
  )
}

export function SiteSettingsManager() {
  const { data, isLoading } = useQuery({
    queryKey: ADMIN_KEYS.settings,
    queryFn: fetchAdminSettings,
  })

  return (
    <div>
      <AdminPageHeader
        eyebrow="Settings"
        title="Website & SEO Settings"
        description="Control global title, meta description, default theme, footer text, and hero toggles."
      />
      {isLoading ? (
        <Skeleton className="h-80 w-full rounded-2xl" />
      ) : (
        <SettingsForm key={data?.updated_at ?? 'empty'} initial={data ?? null} />
      )}
    </div>
  )
}
