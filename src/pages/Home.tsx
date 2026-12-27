import { useEffect } from 'react'
import { Database, RefreshCw } from 'lucide-react'
import { Link } from 'react-router-dom'
import { AnimatedBackground } from '../components/common/AnimatedBackground'
import { GlassCard } from '../components/common/GlassCard'
import { PublicFooter } from '../components/layout/PublicFooter'
import { PublicNavbar } from '../components/layout/PublicNavbar'
import { AboutSection } from '../components/portfolio/AboutSection'
import { CertificationsSection } from '../components/portfolio/CertificationsSection'
import { ContactSection } from '../components/portfolio/ContactSection'
import { EducationSection } from '../components/portfolio/EducationSection'
import { ExperienceSection } from '../components/portfolio/ExperienceSection'
import { HeroSection } from '../components/portfolio/HeroSection'
import { ProjectsSection } from '../components/portfolio/ProjectsSection'
import { SkillsSection } from '../components/portfolio/SkillsSection'
import { useTheme } from '../context/ThemeContext'
import { usePortfolioData } from '../hooks/usePortfolioData'
import { useSEO } from '../hooks/useSEO'

interface HomeProps {
  includeDrafts?: boolean
}

export function Home({ includeDrafts = false }: HomeProps) {
  const { data, isLoading, isError, error, refetch } = usePortfolioData(includeDrafts)
  const { applyDefaultTheme } = useTheme()

  const profile = data?.profile ?? null
  const about = data?.about ?? null
  const skills = data?.skills ?? []
  const projects = data?.projects ?? []
  const experience = data?.experience ?? []
  const education = data?.education ?? []
  const certifications = data?.certifications ?? []
  const socialLinks = data?.socialLinks ?? []
  const settings = data?.settings ?? null

  useEffect(() => {
    if (settings?.default_theme) {
      applyDefaultTheme(settings.default_theme)
    }
  }, [settings?.default_theme, applyDefaultTheme])

  useSEO({
    title:
      settings?.site_title ||
      (profile?.full_name
        ? `${profile.full_name}${profile.designation ? ` — ${profile.designation}` : ''}`
        : 'Portfolio'),
    description:
      settings?.meta_description ||
      profile?.short_intro ||
      'Dynamic glassmorphism portfolio powered by MongoDB.',
    ogImage: settings?.og_image_url || profile?.avatar_url || undefined,
  })

  return (
    <div className="relative min-h-screen">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:rounded-xl focus:bg-[#E8602E] focus:px-4 focus:py-2 focus:text-xs focus:font-semibold focus:text-white"
      >
        Skip to main content
      </a>
      <AnimatedBackground />
      <PublicNavbar profile={profile} settings={settings} />

      <main id="main-content">
        {includeDrafts && (
          <div className="fixed right-4 bottom-4 z-50">
            <Link
              to="/admin"
              className="glass-mobile-menu inline-flex items-center gap-2 rounded-full border-[#E8602E]/60 px-4 py-2 text-xs font-semibold text-[#E8602E] shadow-lg transition-colors hover:bg-[#E8602E] hover:text-white"
            >
              Draft Preview Mode — Back to Admin
            </Link>
          </div>
        )}

        {isError && (
          <div className="mx-auto max-w-6xl px-4 pt-28 sm:px-6">
            <GlassCard
              padding="sm"
              className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center"
            >
              <div className="flex items-start gap-3">
                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[#E8602E]">
                  <Database className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-[var(--text-primary)]">
                    MongoDB API not connected yet
                  </p>
                  <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                    {error instanceof Error
                      ? error.message
                      : 'Start the Express + MongoDB server in server/ with your MONGODB_URI in server/.env.'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => void refetch()}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[#E8602E] px-4 py-2 text-xs font-semibold text-white hover:bg-[#F2703F]"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Retry
              </button>
            </GlassCard>
          </div>
        )}

        <HeroSection
          profile={profile}
          experience={experience}
          settings={settings}
          socialLinks={socialLinks}
          isLoading={isLoading}
          isConnected={!isError}
        />

        <AboutSection about={about} isLoading={isLoading} />
        <SkillsSection skills={skills} isLoading={isLoading} />
        <ExperienceSection experience={experience} isLoading={isLoading} />
        <ProjectsSection projects={projects} isLoading={isLoading} />
        <EducationSection education={education} isLoading={isLoading} />
        <CertificationsSection certifications={certifications} isLoading={isLoading} />
        <ContactSection profile={profile} socialLinks={socialLinks} />
      </main>

      <PublicFooter profile={profile} settings={settings} socialLinks={socialLinks} />
    </div>
  )
}