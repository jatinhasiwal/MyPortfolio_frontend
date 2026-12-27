import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion'
import { Menu, MessageSquare, X } from 'lucide-react'
import { ThemeToggle } from './ThemeToggle'
import { useActiveSection } from '../../hooks/useActiveSection'
import { cn, getInitials } from '../../utils/formatters'
import type { Profile, SiteSettings } from '../../types/portfolio'

interface PublicNavbarProps {
  profile: Profile | null
  settings: SiteSettings | null
}

const NAV_ITEMS = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'skills', label: 'Skills' },
  { id: 'experience', label: 'Experience' },
  { id: 'projects', label: 'Projects' },
  { id: 'education', label: 'Education' },
  { id: 'contact', label: 'Contact' },
]

const SECTION_IDS = NAV_ITEMS.map((item) => item.id)

export function PublicNavbar({ profile, settings }: PublicNavbarProps) {
  const activeSection = useActiveSection(SECTION_IDS, 'home')
  const [mobileOpen, setMobileOpen] = useState(false)
  const [hidden, setHidden] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const lastScrollY = useRef(0)

  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 32,
    restDelta: 0.001,
  })

  useEffect(() => {
    const handleScroll = () => {
      const currentY = window.scrollY
      setScrolled(currentY > 12)
      if (mobileOpen || currentY < 110) {
        setHidden(false)
      } else if (currentY > lastScrollY.current + 10) {
        setHidden(true)
      } else if (currentY < lastScrollY.current - 10) {
        setHidden(false)
      }
      lastScrollY.current = currentY
    }
    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [mobileOpen])

  const brandName = profile?.full_name || settings?.site_title || 'Portfolio'
  const brandSubtitle = profile?.designation || settings?.site_tagline || 'Studio'
  const brandInitials = getInitials(profile?.full_name || settings?.site_title) || 'P'

  return (
    <header
      className={cn(
        'glass-header fixed top-0 right-0 left-0 z-50 transition-all duration-300',
        hidden && '-translate-y-full',
        scrolled ? 'py-2.5 sm:py-3' : 'py-3.5 sm:py-4'
      )}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 sm:px-8">
        {/* Left: Emblem + hairline divider + stacked wordmark */}
        <a
          href="#home"
          id="nav-brand-link"
          className="group flex shrink-0 items-center gap-3 text-[var(--text-primary)]"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#E8602E] font-[var(--font-display)] text-xs font-bold tracking-tight text-white shadow-sm transition-transform duration-200 group-hover:scale-105">
            {brandInitials}
          </span>
          <span
            aria-hidden="true"
            className="hidden h-7 w-px bg-[var(--border-glass-strong)] sm:block"
          />
          <span className="hidden flex-col leading-tight sm:flex">
            <span className="max-w-[150px] truncate font-[var(--font-display)] text-sm font-semibold">
              {brandName}
            </span>
            <span className="max-w-[150px] truncate text-[11px] font-light text-[var(--text-muted)]">
              {brandSubtitle}
            </span>
          </span>
        </a>

        {/* Center: 0.5px gradient-border floating frosted pill */}
        <nav aria-label="Primary navigation" className="nav-pill-frame hidden lg:block">
          <div className="nav-pill-inner flex items-center gap-1 px-2.5 py-1.5">
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id
              return (
                <a
                  key={item.id}
                  id={`nav-link-${item.id}`}
                  href={`#${item.id}`}
                  className={cn(
                    'relative rounded-lg px-3.5 py-1.5 text-[13px] transition-colors duration-200',
                    isActive
                      ? 'font-medium text-[var(--text-primary)]'
                      : 'font-light text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  )}
                >
                  {isActive && (
                    <motion.span
                      layoutId="active-nav-indicator"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                      className="absolute inset-0 -z-10 rounded-lg bg-[var(--accent-soft)]"
                    />
                  )}
                  {item.label}
                </a>
              )
            })}
          </div>
        </nav>

        {/* Right: Actions */}
        <div className="flex shrink-0 items-center gap-2.5">
          <ThemeToggle />
          <a
            href="#contact"
            id="nav-contact-cta"
            className="hidden items-center gap-2 rounded-full border border-[#E8602E] bg-[var(--accent-pill-bg)] px-4 py-2 text-xs font-medium text-[#E8602E] transition-all duration-250 hover:bg-[#E8602E] hover:text-white hover:shadow-[0_0_24px_rgba(232,96,46,0.4)] sm:inline-flex"
          >
            <MessageSquare className="h-3.5 w-3.5" />
            Let&apos;s Talk
          </a>
          <button
            id="mobile-menu-toggle"
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-glass-strong)] bg-[var(--bg-nav-pill)] text-[var(--text-primary)] backdrop-blur-2xl lg:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Scroll progress indicator hairline */}
      <motion.div
        aria-hidden="true"
        style={{ scaleX }}
        className="pointer-events-none absolute right-0 bottom-0 left-0 h-[1.5px] origin-left bg-[#E8602E]"
      />

      <AnimatePresence>
        {mobileOpen && (
          <motion.nav
            aria-label="Mobile navigation"
            initial={{ opacity: 0, y: -10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="glass-mobile-menu mx-4 mt-3 overflow-hidden rounded-2xl p-3 sm:mx-8 lg:hidden"
          >
            <div className="flex flex-col gap-1">
              {NAV_ITEMS.map((item) => {
                const isActive = activeSection === item.id
                return (
                  <a
                    key={item.id}
                    href={`#${item.id}`}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      'rounded-xl px-4 py-3 text-sm transition-colors',
                      isActive
                        ? 'bg-[var(--accent-soft)] font-semibold text-[#E8602E]'
                        : 'font-light text-[var(--text-secondary)] hover:bg-[var(--border-glass)] hover:text-[var(--text-primary)]'
                    )}
                  >
                    {item.label}
                  </a>
                )
              })}
              <a
                href="#contact"
                onClick={() => setMobileOpen(false)}
                className="mt-2 inline-flex items-center justify-center gap-2 rounded-xl bg-[#E8602E] px-4 py-3 text-sm font-semibold text-white"
              >
                <MessageSquare className="h-4 w-4" />
                Let&apos;s Talk
              </a>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  )
}
