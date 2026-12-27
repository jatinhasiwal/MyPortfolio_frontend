import { ArrowLeft, Compass } from 'lucide-react'
import { Link } from 'react-router-dom'
import { AnimatedBackground } from '../components/common/AnimatedBackground'
import { GlassCard } from '../components/common/GlassCard'

export function NotFound() {
  return (
    <div className="relative flex min-h-screen items-center justify-center p-6">
      <AnimatedBackground />
      <GlassCard padding="lg" className="max-w-md text-center">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--accent-soft)] text-[#E8602E]">
          <Compass className="h-6 w-6" />
        </div>
        <h1 className="text-3xl font-extrabold text-[var(--text-primary)]">404</h1>
        <p className="mt-2 text-sm text-[var(--text-secondary)]">
          The page you&apos;re looking for doesn&apos;t exist or has been moved.
        </p>
        <Link
          to="/"
          className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-[#E8602E] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#F07142]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back home
        </Link>
      </GlassCard>
    </div>
  )
}
