import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { Loader2, Mail, MapPin, Phone, Send } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { GlassCard } from '../common/GlassCard'
import { SectionHeading } from '../common/SectionHeading'
import { useToast } from '../../context/ToastContext'
import { submitContactMessage } from '../../services/messageService'
import { isSafeHttpUrl } from '../../utils/formatters'
import { resolveSocialIcon } from '../../utils/icons'
import { contactMessageSchema, type ContactMessageFormValues } from '../../utils/validators'
import type { Profile, SocialLink } from '../../types/portfolio'

interface ContactSectionProps {
  profile: Profile | null
  socialLinks: SocialLink[]
}

export function ContactSection({ profile, socialLinks }: ContactSectionProps) {
  const { showToast } = useToast()

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ContactMessageFormValues>({
    resolver: zodResolver(contactMessageSchema),
    defaultValues: {
      sender_name: '',
      sender_email: '',
      subject: '',
      message: '',
    },
  })

  const mutation = useMutation({
    mutationFn: submitContactMessage,
    onSuccess: () => {
      reset()
      showToast({
        variant: 'success',
        title: 'Message sent',
        description: 'Thanks for reaching out. Your message has been received.',
      })
    },
    onError: (err: Error) => {
      showToast({
        variant: 'error',
        title: 'Could not send message',
        description: err.message,
      })
    },
  })

  const onSubmit = (values: ContactMessageFormValues) => {
    mutation.mutate(values)
  }

  const validSocials = socialLinks.filter((link) => isSafeHttpUrl(link.url))

  return (
    <section id="contact" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-20 sm:px-6">
      <SectionHeading
        eyebrow="Contact"
        title="Start a Conversation"
        description="Have an opportunity, collaboration, or project idea? Send a message directly."
      />

      <div className="grid gap-6 lg:grid-cols-[0.85fr_1.15fr]">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.45 }}
        >
          <GlassCard padding="lg" className="flex h-full flex-col justify-between gap-8">
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-bold text-[var(--text-primary)]">Direct Details</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                  Reach out through the form or connect using any of the channels below.
                </p>
              </div>

              <div className="space-y-4">
                {profile?.email && (
                  <a
                    href={`mailto:${profile.email}`}
                    className="flex items-center gap-3 text-sm text-[var(--text-secondary)] transition-colors hover:text-[#E8602E]"
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[#E8602E]">
                      <Mail className="h-4 w-4" />
                    </span>
                    <span className="truncate">{profile.email}</span>
                  </a>
                )}

                {profile?.phone && (
                  <a
                    href={`tel:${profile.phone}`}
                    className="flex items-center gap-3 text-sm text-[var(--text-secondary)] transition-colors hover:text-[#E8602E]"
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[#E8602E]">
                      <Phone className="h-4 w-4" />
                    </span>
                    <span>{profile.phone}</span>
                  </a>
                )}

                {profile?.location && (
                  <div className="flex items-center gap-3 text-sm text-[var(--text-secondary)]">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[#E8602E]">
                      <MapPin className="h-4 w-4" />
                    </span>
                    <span>{profile.location}</span>
                  </div>
                )}

                {!profile?.email && !profile?.phone && !profile?.location && (
                  <p className="text-sm text-[var(--text-muted)]">
                    Contact details will appear here once added in the Admin Console.
                  </p>
                )}
              </div>
            </div>

            {validSocials.length > 0 && (
              <div>
                <p className="mb-3 text-xs font-semibold tracking-[0.14em] text-[var(--text-muted)] uppercase">
                  Connect
                </p>
                <div className="flex flex-wrap gap-2">
                  {validSocials.map((link) => {
                    const Icon = resolveSocialIcon(link.platform, link.icon)
                    return (
                      <a
                        key={link.id}
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={link.platform}
                        className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-glass)] bg-[var(--bg-subtle)]/60 px-3.5 py-2 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--border-glass-strong)] hover:text-[#E8602E]"
                      >
                        <Icon size={14} />
                        {link.platform}
                      </a>
                    )
                  })}
                </div>
              </div>
            )}
          </GlassCard>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.45, delay: 0.08 }}
        >
          <GlassCard padding="lg">
            <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="mb-2 block text-xs font-semibold text-[var(--text-secondary)]"
                  >
                    Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    autoComplete="name"
                    placeholder="Your name"
                    {...register('sender_name')}
                    className="glass-input w-full rounded-xl px-4 py-3 text-sm"
                  />
                  {errors.sender_name && (
                    <p className="mt-1.5 text-xs text-rose-400">{errors.sender_name.message}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="mb-2 block text-xs font-semibold text-[var(--text-secondary)]"
                  >
                    Email
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    {...register('sender_email')}
                    className="glass-input w-full rounded-xl px-4 py-3 text-sm"
                  />
                  {errors.sender_email && (
                    <p className="mt-1.5 text-xs text-rose-400">{errors.sender_email.message}</p>
                  )}
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-subject"
                  className="mb-2 block text-xs font-semibold text-[var(--text-secondary)]"
                >
                  Subject
                </label>
                <input
                  id="contact-subject"
                  type="text"
                  placeholder="Project inquiry, role, or collaboration"
                  {...register('subject')}
                  className="glass-input w-full rounded-xl px-4 py-3 text-sm"
                />
                {errors.subject && (
                  <p className="mt-1.5 text-xs text-rose-400">{errors.subject.message}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="mb-2 block text-xs font-semibold text-[var(--text-secondary)]"
                >
                  Message
                </label>
                <textarea
                  id="contact-message"
                  rows={5}
                  placeholder="Share a bit about what you're looking to build or discuss..."
                  {...register('message')}
                  className="glass-input w-full resize-none rounded-xl px-4 py-3 text-sm"
                />
                {errors.message && (
                  <p className="mt-1.5 text-xs text-rose-400">{errors.message.message}</p>
                )}
              </div>

              <button
                id="contact-submit-btn"
                type="submit"
                disabled={mutation.isPending}
                className="btn-accent-glow inline-flex w-full items-center justify-center gap-2 rounded-2xl px-7 py-3.5 text-sm font-bold disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
              >
                {mutation.isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Sending...
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" />
                    Send Message
                  </>
                )}
              </button>
            </form>
          </GlassCard>
        </motion.div>
      </div>
    </section>
  )
}
