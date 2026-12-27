import { useState } from 'react'
import { useMutation, useQuery } from '@tanstack/react-query'
import { Download, FileText, Loader2, Save } from 'lucide-react'
import { AdminPageHeader, Field, TextInput } from '../../components/admin/AdminUI'
import { FileUploader } from '../../components/admin/FileUploader'
import { GlassCard } from '../../components/common/GlassCard'
import { Skeleton } from '../../components/common/Skeleton'
import { useToast } from '../../context/ToastContext'
import { useInvalidatePortfolio } from '../../hooks/useInvalidatePortfolio'
import { ADMIN_KEYS, fetchAdminProfile, saveAdminProfile } from '../../services/adminService'
import type { Profile } from '../../types/portfolio'
import { formatMonthYear, isSafeHttpUrl } from '../../utils/formatters'

function ResumeForm({ profile }: { profile: Profile | null }) {
  const { showToast } = useToast()
  const invalidate = useInvalidatePortfolio()
  const [resumeUrl, setResumeUrl] = useState<string | null>(profile?.resume_url ?? null)
  const [resumeFilename, setResumeFilename] = useState<string | null>(
    profile?.resume_filename ?? null
  )

  const mutation = useMutation({
    mutationFn: saveAdminProfile,
    onSuccess: async () => {
      await invalidate(ADMIN_KEYS.profile)
      showToast({
        variant: 'success',
        title: 'Resume updated',
        description: 'Your hero Download Resume button now uses this file.',
      })
    },
    onError: (err: Error) => {
      showToast({ variant: 'error', title: 'Update failed', description: err.message })
    },
  })

  const handleSave = () => {
    if (!profile?.full_name || !profile?.designation) {
      showToast({
        variant: 'error',
        title: 'Save Profile first',
        description: 'Please set your Full Name and Designation on the Profile page first.',
      })
      return
    }
    mutation.mutate({
      ...profile,
      resume_url: resumeUrl,
      resume_filename: resumeFilename,
      resume_updated_at: resumeUrl ? new Date().toISOString() : null,
    })
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
      <GlassCard padding="md" className="space-y-5 rounded-2xl">
        <FileUploader
          bucket="resumes"
          value={resumeUrl}
          onChange={(res) => {
            setResumeUrl(res ? res.url : null)
            setResumeFilename(res ? res.original_name : null)
          }}
          accept="application/pdf"
          label="Drop PDF resume or click to upload"
          helperText="PDF only, max 10 MB — automatically replaces the previous file"
          mode="pdf"
        />

        <Field label="Or paste external Resume URL (Google Drive / CDN)" htmlFor="resume-url">
          <TextInput
            id="resume-url"
            value={resumeUrl ?? ''}
            onChange={(e) => setResumeUrl(e.target.value.trim() || null)}
            placeholder="https://..."
          />
        </Field>

        <Field label="Display Filename" htmlFor="resume-filename">
          <TextInput
            id="resume-filename"
            value={resumeFilename ?? ''}
            onChange={(e) => setResumeFilename(e.target.value || null)}
            placeholder="Jatin_Hasiwal_Resume.pdf"
          />
        </Field>

        <button
          type="button"
          onClick={handleSave}
          disabled={mutation.isPending}
          className="btn-accent-glow inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-bold disabled:opacity-60"
        >
          {mutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          Save Resume Settings
        </button>
      </GlassCard>

      <GlassCard padding="md" className="flex flex-col justify-between gap-6 self-start rounded-2xl">
        <div className="space-y-3">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--accent-soft)] text-[#E8602E]">
            <FileText className="h-6 w-6" />
          </span>
          <h2 className="text-base font-medium text-[var(--text-primary)]">Active Resume</h2>
          {resumeUrl && isSafeHttpUrl(resumeUrl) ? (
            <div className="space-y-1 text-sm text-[var(--text-secondary)]">
              <p className="font-medium text-[var(--text-primary)]">
                {resumeFilename || 'resume.pdf'}
              </p>
              {profile?.resume_updated_at && (
                <p className="text-xs text-[var(--text-muted)]">
                  Updated {formatMonthYear(profile.resume_updated_at)}
                </p>
              )}
            </div>
          ) : (
            <p className="text-sm text-[var(--text-muted)]">
              No resume uploaded yet. The public hero button falls back to &ldquo;Explore
              Projects&rdquo; until you save one.
            </p>
          )}
        </div>

        {resumeUrl && isSafeHttpUrl(resumeUrl) && (
          <a
            href={resumeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="glass-surface inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-xs font-semibold text-[var(--text-primary)] hover:border-[#E8602E]/60"
          >
            <Download className="h-4 w-4 text-[#E8602E]" />
            Open Current Resume
          </a>
        )}
      </GlassCard>
    </div>
  )
}

export function ResumeManager() {
  const { data, isLoading } = useQuery({
    queryKey: ADMIN_KEYS.profile,
    queryFn: fetchAdminProfile,
  })

  return (
    <div>
      <AdminPageHeader
        eyebrow="Resume"
        title="Resume Manager"
        description="Upload or replace your PDF resume anytime without touching source code."
      />
      {isLoading ? (
        <Skeleton className="h-72 w-full rounded-2xl" />
      ) : (
        <ResumeForm key={data?.resume_updated_at ?? 'empty'} profile={data ?? null} />
      )}
    </div>
  )
}
