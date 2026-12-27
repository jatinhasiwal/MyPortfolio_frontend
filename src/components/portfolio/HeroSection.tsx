import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowRight,
  Briefcase,
  Calendar,
  Download,
  MapPin,
  UserRound,
} from 'lucide-react'
import { SelectionBox } from '../common/SelectionBox'
import { Skeleton } from '../common/Skeleton'
import { formatDateRange, getInitials, isSafeHttpUrl } from '../../utils/formatters'
import { resolveSocialIcon } from '../../utils/icons'
import type { Experience, Profile, SiteSettings, SocialLink } from '../../types/portfolio'

interface HeroSectionProps {
  profile: Profile | null
  experience?: Experience[]
  settings: SiteSettings | null
  socialLinks: SocialLink[]
  isLoading: boolean
  isConnected: boolean
}

export function HeroSection({
  profile,
  experience = [],
  settings,
  socialLinks,
  isLoading,
  isConnected,
}: HeroSectionProps) {
  const roles =
    profile?.designation_roles && profile.designation_roles.length > 0
      ? profile.designation_roles
      : profile?.designation
        ? [profile.designation]
        : []

  const [roleIndex, setRoleIndex] = useState(0)

  useEffect(() => {
    if (roles.length <= 1) return
    const timer = window.setInterval(() => {
      setRoleIndex((prev) => (prev + 1) % roles.length)
    }, 3200)
    return () => window.clearInterval(timer)
  }, [roles.length])

  const activeRole = roles[roleIndex % Math.max(roles.length, 1)] ?? ''
  const showResume =
    Boolean(profile?.resume_url && isSafeHttpUrl(profile.resume_url)) &&
    (settings?.show_resume_button ?? true)
  const validSocials = socialLinks.filter((link) => isSafeHttpUrl(link.url))
  const hasExperience = experience.length > 0

  if (isLoading) {
    return (
      <section
        id="home"
        className="mx-auto flex min-h-[88vh] max-w-6xl flex-col items-center justify-center px-4 pt-32 pb-16 text-center sm:px-6"
      >
        <Skeleton className="h-5 w-48" />
        <Skeleton className="mt-6 h-16 w-4/5 max-w-3xl" />
        <Skeleton className="mt-4 h-12 w-2/3 max-w-xl" />
        <Skeleton className="mt-8 h-12 w-64 rounded-2xl" />
        <Skeleton className="mt-14 h-56 w-full max-w-md rounded-2xl" />
      </section>
    )
  }

  return (
    <section
      id="home"
      className="mx-auto flex min-h-[92vh] max-w-6xl flex-col items-center justify-center px-4 pt-32 pb-16 text-center sm:px-6 sm:pt-36"
    >
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        className="flex flex-col items-center"
      >
        {/* Eyebrow tagline */}
        <p className="font-[var(--font-display)] text-xs font-medium tracking-[0.26em] text-[#E8602E] uppercase sm:text-sm">
          {profile?.tagline || 'Build. Ship. Scale.'}
        </p>

        {/* Centered editorial headline with signature corner-handle SelectionBox */}
        <h1 className="mt-6 max-w-4xl text-4xl leading-[1.12] font-normal tracking-[-0.03em] text-[var(--text-primary)] sm:text-6xl lg:text-[4.35rem]">
          {profile?.full_name ? (
            <>
              <span>Hi, I&apos;m </span>
              <SelectionBox className="mx-1 mt-1 py-0 sm:mx-2 sm:py-0.5">
                <span className="font-[var(--font-display)] font-medium text-[var(--text-primary)]">
                  {profile.full_name}
                </span>
              </SelectionBox>
            </>
          ) : (
            <>
              <span>A Modern </span>
              <SelectionBox className="mx-1 mt-1 py-0 sm:mx-2 sm:py-0.5">
                <span className="font-[var(--font-display)] font-medium">Dynamic</span>
              </SelectionBox>
              <span> Portfolio</span>
            </>
          )}
        </h1>

        {/* Animated role line */}
        <div className="mt-5 min-h-[2rem] sm:min-h-[2.4rem]">
          {activeRole ? (
            <AnimatePresence mode="wait">
              <motion.p
                key={activeRole}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.28, ease: 'easeOut' }}
                className="font-[var(--font-display)] text-lg font-medium text-[#E8602E] sm:text-2xl"
              >
                {activeRole}
              </motion.p>
            </AnimatePresence>
          ) : (
            <p className="font-[var(--font-display)] text-base font-normal text-[#E8602E] sm:text-xl">
              {isConnected
                ? 'Add your designation in the admin console'
                : 'Powered by MongoDB — ready to connect'}
            </p>
          )}
        </div>

        {/* Clean airy subheadline */}
        <p className="mt-5 max-w-2xl text-sm font-light leading-relaxed text-[var(--text-secondary)] sm:text-base lg:text-lg">
          {profile?.short_intro ||
            (isConnected
              ? 'Your profile record is currently empty. Sign in to the Admin Console to add your introduction, photo, resume, and social links.'
              : 'Every section on this site pulls live content from MongoDB via an Express REST API. Start the backend server with your MONGODB_URI to manage everything from the admin panel.')}
        </p>

        {/* Location / Availability meta line */}
        {(profile?.location ||
          (profile?.availability_text && (settings?.show_availability_badge ?? true))) && (
          <div className="mt-5 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-[var(--text-muted)]">
            {profile?.location && (
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-[#E8602E]" />
                {profile.location}
              </span>
            )}
            {profile?.availability_text && (settings?.show_availability_badge ?? true) && (
              <span className="font-medium text-[#E8602E]">{profile.availability_text}</span>
            )}
          </div>
        )}

        {/* Primary glow CTA + secondary glass button */}
        <div className="mt-9 flex flex-wrap items-center justify-center gap-3.5">
          <a
            id="hero-contact-cta"
            href="#contact"
            className="btn-accent-glow inline-flex items-center gap-2 rounded-2xl px-8 py-4 text-sm font-bold"
          >
            Start a Conversation
            <ArrowRight className="h-4 w-4" />
          </a>

          {showResume && profile?.resume_url ? (
            <a
              id="hero-resume-btn"
              href={profile.resume_url}
              target="_blank"
              rel="noopener noreferrer"
              className="glass-surface inline-flex items-center gap-2 rounded-2xl px-7 py-4 text-sm font-medium text-[var(--text-primary)] transition-all hover:-translate-y-0.5 hover:border-[var(--border-glass-strong)]"
            >
              <Download className="h-4 w-4 text-[#E8602E]" />
              Download Resume
            </a>
          ) : (
            <a
              id="hero-projects-cta"
              href="#projects"
              className="glass-surface inline-flex items-center gap-2 rounded-2xl px-7 py-4 text-sm font-medium text-[var(--text-primary)] transition-all hover:-translate-y-0.5 hover:border-[var(--border-glass-strong)]"
            >
              Explore Projects
            </a>
          )}
        </div>

        {/* Social links row */}
        {validSocials.length > 0 && (
          <div className="mt-7 flex flex-wrap items-center justify-center gap-2.5">
            {validSocials.map((link) => {
              const Icon = resolveSocialIcon(link.platform, link.icon)
              return (
                <a
                  key={link.id}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={link.platform}
                  title={link.platform}
                  className="glass-surface flex h-10 w-10 items-center justify-center rounded-xl text-[var(--text-secondary)] transition-all hover:-translate-y-0.5 hover:border-[#E8602E]/60 hover:text-[#E8602E]"
                >
                  <Icon size={17} />
                </a>
              )
            })}
          </div>
        )}
      </motion.div>

      {/* Portrait + Conditional Experience Journey Track (hidden when no experience exists) */}
      <motion.div
        initial={{ opacity: 0, y: 26 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
        className={`glass-surface mt-14 rounded-2xl p-4 sm:mt-16 sm:p-6 ${
          hasExperience ? 'w-full' : 'mx-auto w-full max-w-sm'
        }`}
      >
        <div
          className={`grid gap-6 text-left ${
            hasExperience ? 'items-stretch md:grid-cols-[0.82fr_1.18fr]' : 'grid-cols-1'
          }`}
        >
          {/* Portrait frame */}
          <div className="group relative overflow-hidden rounded-xl border border-[var(--border-glass)] bg-[var(--bg-subtle)]">
            {profile?.avatar_url && isSafeHttpUrl(profile.avatar_url) ? (
              <>
                <img
                  src={profile.avatar_url}
                  alt={profile.full_name || 'Profile portrait'}
                  className="aspect-[4/3] h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.04] md:aspect-auto md:min-h-[290px]"
                />
                {(profile.full_name || profile.location) && (
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent p-4">
                    {profile.full_name && (
                      <p className="font-[var(--font-display)] text-sm font-semibold text-white">
                        {profile.full_name}
                      </p>
                    )}
                    {profile.location && (
                      <p className="text-[11px] font-light text-white/75">{profile.location}</p>
                    )}
                  </div>
                )}
              </>
            ) : (
              <div className="flex min-h-[260px] flex-col items-center justify-center gap-3 p-8 text-center">
                <span className="flex h-16 w-16 items-center justify-center rounded-2xl border border-[#E8602E]/40 bg-[#E8602E]/[0.12] font-[var(--font-display)] text-xl font-semibold text-[#E8602E]">
                  {getInitials(profile?.full_name) || <UserRound className="h-7 w-7" />}
                </span>
                <p className="text-sm font-medium text-[var(--text-primary)]">
                  {profile?.full_name || 'Profile Portrait Slot'}
                </p>
                <p className="max-w-xs text-xs font-light leading-relaxed text-[var(--text-muted)]">
                  Upload your portrait photo from the Admin Console to feature it here.
                </p>
              </div>
            )}
          </div>

          {/* Experience Journey Track — rendered ONLY when experience entries exist */}
          {hasExperience && (
            <div className="flex flex-col justify-between rounded-xl border border-[var(--border-glass)] bg-[var(--bg-elevated)]/65 p-5 sm:p-6">
              <div>
                <div className="mb-5 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E8602E]/35 bg-[#E8602E]/12 text-[#E8602E]">
                      <Briefcase className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="font-[var(--font-display)] text-sm font-semibold text-[var(--text-primary)]">
                        Journey Track
                      </p>
                      <p className="text-[11px] font-light text-[var(--text-muted)]">
                        Experience timeline
                      </p>
                    </div>
                  </div>
                  <a
                    href="#experience"
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#E8602E] transition-colors hover:text-[#F2703F]"
                  >
                    Full details
                    <ArrowRight className="h-3.5 w-3.5" />
                  </a>
                </div>

                {/* Vertical connected track line */}
                <ol className="relative space-y-5 pl-6 before:absolute before:top-2 before:bottom-2 before:left-[7px] before:w-[2px] before:bg-gradient-to-b before:from-[#E8602E] before:via-[#E8602E]/45 before:to-transparent">
                  {experience.slice(0, 4).map((item, idx) => (
                    <motion.li
                      key={item.id}
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.4, delay: 0.18 + idx * 0.08 }}
                      className="relative"
                    >
                      {/* Journey node dot */}
                      <span
                        aria-hidden="true"
                        className={`absolute top-1.5 -left-6 flex h-4 w-4 items-center justify-center rounded-full border-2 border-[var(--bg-elevated)] ${
                          item.is_current
                            ? 'bg-[#E8602E] shadow-[0_0_0_4px_rgba(232,96,46,0.22)]'
                            : 'bg-[#E8602E]/75'
                        }`}
                      />

                      <div className="flex flex-col justify-between gap-1 sm:flex-row sm:items-start">
                        <div className="min-w-0">
                          <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                            {item.designation}
                          </h3>
                          <p className="text-xs font-medium text-[#E8602E]">
                            {item.company}
                            {item.employment_type && (
                              <span className="font-light text-[var(--text-muted)]">
                                {' '}
                                · {item.employment_type}
                              </span>
                            )}
                          </p>
                        </div>

                        <span className="inline-flex shrink-0 items-center gap-1 font-[var(--font-mono)] text-[11px] text-[var(--text-muted)]">
                          <Calendar className="h-3 w-3" />
                          {formatDateRange(item.start_date, item.end_date, item.is_current)}
                        </span>
                      </div>

                      {item.description && (
                        <p className="mt-1.5 line-clamp-2 text-xs font-light leading-relaxed text-[var(--text-secondary)]">
                          {item.description}
                        </p>
                      )}
                    </motion.li>
                  ))}
                </ol>
              </div>

              {experience.length > 4 && (
                <a
                  href="#experience"
                  className="mt-5 inline-flex items-center gap-1.5 border-t border-[var(--border-glass)] pt-3.5 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:text-[#E8602E]"
                >
                  View all {experience.length} roles
                  <ArrowRight className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
          )}
        </div>
      </motion.div>
    </section>
  )
}