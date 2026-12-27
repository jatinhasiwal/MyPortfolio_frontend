import { useState, type FormEvent } from 'react'
import { useMutation, useQuery } from '@tanstack/react-query'
import { Loader2, Save } from 'lucide-react'
import {
  AdminPageHeader,
  Field,
  TextArea,
  TextInput,
} from '../../components/admin/AdminUI'
import { FileUploader } from '../../components/admin/FileUploader'
import { GlassCard } from '../../components/common/GlassCard'
import { Skeleton } from '../../components/common/Skeleton'
import { useToast } from '../../context/ToastContext'
import { useInvalidatePortfolio } from '../../hooks/useInvalidatePortfolio'
import { ADMIN_KEYS, fetchAdminProfile, saveAdminProfile } from '../../services/adminService'
import type { AvailabilityStatus, Profile } from '../../types/portfolio'
import { nullableTrimmed, splitLines } from '../../utils/adminHelpers'

function ProfileForm({ initial }: { initial: Profile | null }) {
  const { showToast } = useToast()
  const invalidate = useInvalidatePortfolio()

  const [fullName, setFullName] = useState(initial?.full_name ?? '')
  const [designation, setDesignation] = useState(initial?.designation ?? '')
  const [rolesText, setRolesText] = useState((initial?.designation_roles ?? []).join('\n'))
  const [tagline, setTagline] = useState(initial?.tagline ?? '')
  const [shortIntro, setShortIntro] = useState(initial?.short_intro ?? '')
  const [avatarUrl, setAvatarUrl] = useState<string | null>(initial?.avatar_url ?? null)
  const [email, setEmail] = useState(initial?.email ?? '')
  const [phone, setPhone] = useState(initial?.phone ?? '')
  const [location, setLocation] = useState(initial?.location ?? '')
  const [status, setStatus] = useState<AvailabilityStatus>(
    initial?.availability_status ?? 'available'
  )
  const [availabilityText, setAvailabilityText] = useState(initial?.availability_text ?? '')

  const mutation = useMutation({
    mutationFn: saveAdminProfile,
    onSuccess: async () => {
      await invalidate(ADMIN_KEYS.profile)
      showToast({
        variant: 'success',
        title: 'Profile saved',
        description: 'Your public portfolio hero and contact card are updated.',
      })
    },
    onError: (err: Error) => {
      showToast({ variant: 'error', title: 'Save failed', description: err.message })
    },
  })

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!fullName.trim() || !designation.trim()) {
      showToast({
        variant: 'error',
        title: 'Required fields missing',
        description: 'Full name and designation are required.',
      })
      return
    }
    mutation.mutate({
      full_name: fullName.trim(),
      designation: designation.trim(),
      designation_roles: splitLines(rolesText),
      tagline: nullableTrimmed(tagline),
      short_intro: nullableTrimmed(shortIntro),
      avatar_url: avatarUrl,
      email: nullableTrimmed(email),
      phone: nullableTrimmed(phone),
      location: nullableTrimmed(location),
      resume_url: initial?.resume_url ?? null,
      resume_filename: initial?.resume_filename ?? null,
      resume_updated_at: initial?.resume_updated_at ?? null,
      availability_status: status,
      availability_text: nullableTrimmed(availabilityText),
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-[1.25fr_0.75fr]">
        <GlassCard padding="md" className="space-y-4 rounded-2xl">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Full Name *" htmlFor="profile-name">
              <TextInput
                id="profile-name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
              />
            </Field>
            <Field label="Primary Designation *" htmlFor="profile-designation">
              <TextInput
                id="profile-designation"
                value={designation}
                onChange={(e) => setDesignation(e.target.value)}
                required
              />
            </Field>
          </div>

          <Field
            label="Animated Roles (one per line)"
            hint="Cycles in the hero headline below your name."
            htmlFor="profile-roles"
          >
            <TextArea
              id="profile-roles"
              rows={3}
              value={rolesText}
              onChange={(e) => setRolesText(e.target.value)}
              placeholder={'AI Enthusiast & Full-Stack Developer\nData Engineer'}
            />
          </Field>

          <Field label="Hero Eyebrow Tagline" htmlFor="profile-tagline">
            <TextInput
              id="profile-tagline"
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
              placeholder="Build. Learn. Innovate."
            />
          </Field>

          <Field label="Short Introduction" htmlFor="profile-intro">
            <TextArea
              id="profile-intro"
              rows={3}
              value={shortIntro}
              onChange={(e) => setShortIntro(e.target.value)}
            />
          </Field>

          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Email" htmlFor="profile-email">
              <TextInput
                id="profile-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </Field>
            <Field label="Phone" htmlFor="profile-phone">
              <TextInput
                id="profile-phone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </Field>
            <Field label="Location" htmlFor="profile-location">
              <TextInput
                id="profile-location"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              />
            </Field>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Availability Status" htmlFor="profile-status">
              <select
                id="profile-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as AvailabilityStatus)}
                className="glass-input w-full rounded-xl px-3.5 py-2.5 text-sm"
              >
                <option value="available">Available</option>
                <option value="open_to_offers">Open to offers</option>
                <option value="busy">Busy</option>
                <option value="unavailable">Unavailable</option>
              </select>
            </Field>
            <Field label="Availability Badge Text" htmlFor="profile-avail-text">
              <TextInput
                id="profile-avail-text"
                value={availabilityText}
                onChange={(e) => setAvailabilityText(e.target.value)}
                placeholder="Open to opportunities"
              />
            </Field>
          </div>
        </GlassCard>

        <GlassCard padding="md" className="space-y-4 self-start rounded-2xl">
          <h2 className="text-sm font-semibold text-[var(--text-primary)]">Profile Image</h2>
          <FileUploader
            bucket="profile-images"
            value={avatarUrl}
            onChange={(res) => setAvatarUrl(res ? res.url : null)}
            accept="image/png,image/jpeg,image/webp,image/gif"
            label="Drop portrait image or click to browse"
            helperText="JPG, PNG, WebP up to 5 MB"
            mode="image"
          />
          <Field
            label="Or paste image URL"
            htmlFor="profile-avatar-url"
            hint="Use an external HTTPS URL or an uploaded file above."
          >
            <TextInput
              id="profile-avatar-url"
              value={avatarUrl ?? ''}
              onChange={(e) => setAvatarUrl(e.target.value.trim() || null)}
              placeholder="https://..."
            />
          </Field>
        </GlassCard>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={mutation.isPending}
          className="btn-accent-glow inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-bold disabled:opacity-60"
        >
          {mutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          Save Profile
        </button>
      </div>
    </form>
  )
}

export function ProfileManager() {
  const { data, isLoading } = useQuery({
    queryKey: ADMIN_KEYS.profile,
    queryFn: fetchAdminProfile,
  })

  return (
    <div>
      <AdminPageHeader
        eyebrow="Profile"
        title="Profile Management"
        description="Edit your name, animated roles, avatar, introduction, location, and availability."
      />
      {isLoading ? (
        <Skeleton className="h-96 w-full rounded-2xl" />
      ) : (
        <ProfileForm key={data?.updated_at ?? 'empty'} initial={data ?? null} />
      )}
    </div>
  )
}
