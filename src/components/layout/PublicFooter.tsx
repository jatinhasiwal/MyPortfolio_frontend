import { ArrowUp, Lock } from 'lucide-react'
import { Link } from 'react-router-dom'
import { isSafeHttpUrl } from '../../utils/formatters'
import { resolveSocialIcon } from '../../utils/icons'
import type { Profile, SiteSettings, SocialLink } from '../../types/portfolio'

interface PublicFooterProps {
  profile: Profile | null
  settings: SiteSettings | null
  socialLinks: SocialLink[]
}

const QUICK_LINKS = [
  { href: '#home', label: 'Home' },
  { href: '#about', label: 'About' },
  { href: '#skills', label: 'Skills' },
  { href: '#experience', label: 'Experience' },
  { href: '#projects', label: 'Projects' },
  { href: '#contact', label: 'Contact' },
]

export function PublicFooter({ profile, settings, socialLinks }: PublicFooterProps) {
  const year = new Date().getFullYear()
  const owner = profile?.full_name || settings?.site_title || 'Portfolio'
  const strokeText = owner|| 'Portfolio'
  const footerText = settings?.footer_text || `© ${year} ${owner}. All rights reserved.`

  return (
    <footer className="relative mt-24 overflow-hidden border-t border-[var(--border-glass)]">
      {/* Subtle oversized hollow stroked wordmark */}
      <div
        aria-hidden="true"
        className="pointer-events-none mx-auto max-w-7xl overflow-hidden px-4 pt-10 text-center"
      >
        <p className="wordmark-stroke font-[var(--font-display)] text-[clamp(3.6rem,15vw,11.5rem)] leading-[0.88] font-medium tracking-[-0.04em] whitespace-nowrap">
          {strokeText}
        </p>
      </div>

      <div className="mx-auto max-w-6xl px-4 pt-8 pb-12 sm:px-6">
        <div className="flex flex-col justify-between gap-8 border-t border-[var(--border-glass)] pt-8 md:flex-row md:items-center">
          <div>
            <p className="font-[var(--font-display)] text-base font-semibold text-[var(--text-primary)]">
              {owner}
            </p>
            {profile?.designation && (
              <p className="mt-1 text-sm font-light text-[var(--text-secondary)]">
                {profile.designation}
              </p>
            )}
          </div>

          <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-x-6 gap-y-2">
            {QUICK_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="text-sm font-light text-[var(--text-secondary)] transition-colors hover:text-[#E8602E]"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            {socialLinks
              .filter((link) => isSafeHttpUrl(link.url))
              .map((link) => {
                const Icon = resolveSocialIcon(link.platform, link.icon)
                return (
                  <a
                    key={link.id}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={link.platform}
                    title={link.platform}
                    className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-glass)] bg-[var(--surface-glass)] text-[var(--text-secondary)] transition-colors hover:border-[var(--border-glass-strong)] hover:text-[#E8602E]"
                  >
                    <Icon size={16} />
                  </a>
                )
              })}
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              aria-label="Back to top"
              title="Back to top"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-glass)] bg-[var(--surface-glass)] text-[var(--text-secondary)] transition-colors hover:border-[var(--border-glass-strong)] hover:text-[var(--text-primary)]"
            >
              <ArrowUp className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-start justify-between gap-3 border-t border-[var(--border-glass)] pt-6 text-xs font-light text-[var(--text-muted)] sm:flex-row sm:items-center">
          <p>{footerText}</p>
          <Link
            to="/admin"
            id="footer-admin-link"
            className="inline-flex items-center gap-1.5 transition-colors hover:text-[var(--text-primary)]"
          >
            <Lock className="h-3.5 w-3.5" />
            Admin Console
          </Link>
        </div>
      </div>
    </footer>
  )
}
