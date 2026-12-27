import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Award, ExternalLink, X } from 'lucide-react'
import { EmptyState } from '../common/EmptyState'
import { GlassCard } from '../common/GlassCard'
import { SectionHeading } from '../common/SectionHeading'
import { Skeleton } from '../common/Skeleton'
import { resolveAssetUrl } from '../../services/apiClient'
import { formatMonthYear, isSafeHttpUrl } from '../../utils/formatters'
import type { Certification } from '../../types/portfolio'

interface CertificationsSectionProps {
  certifications: Certification[]
  isLoading: boolean
}

export function CertificationsSection({ certifications, isLoading }: CertificationsSectionProps) {
  const [previewCert, setPreviewCert] = useState<Certification | null>(null)

  useEffect(() => {
    if (!previewCert) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPreviewCert(null)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [previewCert])

  return (
    <section id="certifications" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-20 sm:px-6">
      <SectionHeading
        eyebrow="Certifications"
        title="Credentials & Achievements"
        description="Verified certifications and specialized technical credentials."
      />

      {isLoading ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, idx) => (
            <Skeleton key={idx} className="h-64 rounded-3xl" />
          ))}
        </div>
      ) : certifications.length === 0 ? (
        <EmptyState
          icon={Award}
          title="No certifications listed yet"
          description="Upload certificate images and verification links from the Admin Console."
        />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {certifications.map((cert, idx) => (
            <motion.div
              key={cert.id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.45, delay: Math.min(idx * 0.05, 0.2) }}
            >
              <GlassCard interactive padding="none" className="flex h-full flex-col overflow-hidden">
                {cert.image_url && isSafeHttpUrl(cert.image_url) ? (
                  <button
                    type="button"
                    onClick={() => setPreviewCert(cert)}
                    aria-label={`Preview ${cert.title} certificate`}
                    className="block aspect-[16/10] w-full overflow-hidden bg-[var(--bg-subtle)] text-left"
                  >
                    <img
                      src={resolveAssetUrl(cert.image_url)}
                      alt={cert.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
                    />
                  </button>
                ) : (
                  <div className="flex aspect-[16/10] w-full items-center justify-center bg-[var(--bg-subtle)] text-[#E8602E]/70">
                    <Award className="h-10 w-10" />
                  </div>
                )}

                <div className="flex flex-1 flex-col p-5">
                  <h3 className="text-base font-bold text-[var(--text-primary)]">{cert.title}</h3>
                  <p className="mt-1 text-sm font-medium text-[#E8602E]">{cert.issuer}</p>

                  {cert.issue_date && (
                    <p className="mt-2 font-[var(--font-mono)] text-xs text-[var(--text-muted)]">
                      Issued {formatMonthYear(cert.issue_date)}
                    </p>
                  )}

                  {cert.credential_url && isSafeHttpUrl(cert.credential_url) && (
                    <a
                      href={cert.credential_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-auto inline-flex items-center gap-1.5 pt-4 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:text-[#E8602E]"
                    >
                      Verify credential
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              </GlassCard>
            </motion.div>
          ))}
        </div>
      )}

      <AnimatePresence>
        {previewCert && previewCert.image_url && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={previewCert.title}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setPreviewCert(null)}
            className="fixed inset-0 z-[80] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              onClick={(e) => e.stopPropagation()}
              className="glass-surface relative max-h-[90vh] max-w-3xl overflow-hidden rounded-3xl p-3"
            >
              <button
                type="button"
                onClick={() => setPreviewCert(null)}
                aria-label="Close preview"
                className="absolute top-5 right-5 z-10 flex h-9 w-9 items-center justify-center rounded-xl bg-black/60 text-white transition-colors hover:bg-black/80"
              >
                <X className="h-4 w-4" />
              </button>
              <img
                src={resolveAssetUrl(previewCert.image_url)}
                alt={previewCert.title}
                className="max-h-[78vh] w-full rounded-2xl object-contain"
              />
              <div className="px-2 pt-3 pb-1">
                <p className="text-sm font-semibold text-[var(--text-primary)]">
                  {previewCert.title}
                </p>
                <p className="text-xs text-[var(--text-secondary)]">{previewCert.issuer}</p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}
