import { useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { motion } from 'framer-motion'
import {
  AlertCircle,
  ArrowLeft,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  ShieldCheck,
} from 'lucide-react'
import { useForm } from 'react-hook-form'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { AnimatedBackground } from '../../components/common/AnimatedBackground'
import { GlassCard } from '../../components/common/GlassCard'
import { SelectionBox } from '../../components/common/SelectionBox'
import { ThemeToggle } from '../../components/layout/ThemeToggle'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { useSEO } from '../../hooks/useSEO'
import { adminLoginSchema, type AdminLoginFormValues } from '../../utils/validators'

interface LocationState {
  from?: {
    pathname?: string
    search?: string
  }
}

export function AdminLogin() {
  const { isAuthenticated, isLoading, apiUnavailable, sessionExpired, login, clearSessionNotice } =
    useAuth()
  const { showToast } = useToast()
  const navigate = useNavigate()
  const location = useLocation()
  const [showPassword, setShowPassword] = useState(false)
  const [serverError, setServerError] = useState<string | null>(null)

  useSEO({
    title: 'Admin Sign In — Portfolio CMS',
    description: 'Secure administrator login for managing dynamic portfolio content.',
  })

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<AdminLoginFormValues>({
    resolver: zodResolver(adminLoginSchema),
    defaultValues: { email: '', password: '' },
  })

  const redirectTarget = (() => {
    const state = location.state as LocationState | null
    const pathname = state?.from?.pathname
    if (pathname && (pathname.startsWith('/admin') || pathname === '/preview') && pathname !== '/admin/login') {
      return `${pathname}${state?.from?.search ?? ''}`
    }
    return '/admin'
  })()

  if (!isLoading && isAuthenticated) {
    return <Navigate to={redirectTarget} replace />
  }

  const onSubmit = async (values: AdminLoginFormValues) => {
    setServerError(null)
    clearSessionNotice()
    try {
      const admin = await login(values)
      showToast({
        variant: 'success',
        title: `Welcome back, ${admin.name}`,
        description: 'Authenticated session started.',
      })
      navigate(redirectTarget, { replace: true })
    } catch (err) {
      setServerError(
        err instanceof Error ? err.message : 'Unable to sign in. Please verify your credentials.'
      )
    }
  }

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center px-4 py-16 sm:px-6">
      <AnimatedBackground />

      <div className="fixed top-4 right-4 left-4 flex items-center justify-between sm:top-6 sm:right-8 sm:left-8">
        <Link
          to="/"
          id="login-back-home"
          className="glass-surface inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--border-glass-strong)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Portfolio
        </Link>
        <ThemeToggle />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-md"
      >
        <div className="mb-8 text-center">
          <div className="mb-4 flex justify-center">
            <SelectionBox variant="subtle" className="px-3.5 py-1">
              <span className="font-[var(--font-display)] text-[11px] font-medium tracking-[0.22em] text-[#E8602E] uppercase">
                Admin Access
              </span>
            </SelectionBox>
          </div>
          <h1 className="text-3xl font-medium tracking-[-0.03em] text-[var(--text-primary)] sm:text-4xl">
            Portfolio CMS
          </h1>
          <p className="mt-2.5 text-sm font-light text-[var(--text-secondary)]">
            Sign in with your administrator credentials to manage content.
          </p>
        </div>

        <GlassCard padding="lg" className="rounded-2xl border-[var(--border-umber)]">
          {/* Status Notices */}
          {sessionExpired && (
            <div
              role="alert"
              className="mb-5 flex items-start gap-2.5 rounded-xl border border-amber-500/35 bg-amber-500/10 p-3.5 text-xs text-amber-300"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>Your previous session expired. Please sign in again to continue.</span>
            </div>
          )}

          {apiUnavailable && !serverError && (
            <div
              role="status"
              className="mb-5 flex items-start gap-2.5 rounded-xl border border-[#E8602E]/35 bg-[#E8602E]/10 p-3.5 text-xs leading-relaxed text-[var(--text-secondary)]"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#E8602E]" />
              <span>
                The Express + MongoDB backend is not responding right now. Start{' '}
                <code className="font-[var(--font-mono)] text-[11px] text-[#E8602E]">
                  server/
                </code>{' '}
                with your{' '}
                <code className="font-[var(--font-mono)] text-[11px] text-[#E8602E]">
                  MONGODB_URI
                </code>{' '}
                before signing in.
              </span>
            </div>
          )}

          {serverError && (
            <div
              role="alert"
              className="mb-5 flex items-start gap-2.5 rounded-xl border border-rose-500/35 bg-rose-500/10 p-3.5 text-xs text-rose-400"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{serverError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
            <div>
              <label
                htmlFor="admin-login-email"
                className="mb-2 block text-xs font-medium text-[var(--text-secondary)]"
              >
                Administrator Email
              </label>
              <input
                id="admin-login-email"
                type="email"
                autoComplete="email"
                placeholder="admin@example.com"
                {...register('email')}
                className="glass-input w-full rounded-xl px-4 py-3 text-sm"
              />
              {errors.email && (
                <p className="mt-1.5 text-xs text-rose-400">{errors.email.message}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="admin-login-password"
                className="mb-2 block text-xs font-medium text-[var(--text-secondary)]"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="admin-login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  {...register('password')}
                  className="glass-input w-full rounded-xl px-4 py-3 pr-11 text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute top-1/2 right-3 -translate-y-1/2 rounded-lg p-1 text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)]"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1.5 text-xs text-rose-400">{errors.password.message}</p>
              )}
            </div>

            <button
              id="admin-login-submit"
              type="submit"
              disabled={isSubmitting}
              className="btn-accent-glow inline-flex w-full items-center justify-center gap-2 rounded-xl px-6 py-3.5 text-sm font-bold disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Signing in...
                </>
              ) : (
                <>
                  <Lock className="h-4 w-4" />
                  Sign In to Console
                </>
              )}
            </button>
          </form>

          <div className="mt-6 flex items-start gap-2.5 border-t border-[var(--border-glass)] pt-5 text-[11px] leading-relaxed text-[var(--text-muted)]">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#E8602E]" />
            <span>
              Public registration is disabled. Sessions use secure{' '}
              <code className="font-[var(--font-mono)]">httpOnly</code> JWT cookies verified against
              MongoDB. Create your admin user with{' '}
              <code className="font-[var(--font-mono)] text-[var(--text-secondary)]">
                npm --prefix server run seed:admin
              </code>
              .
            </span>
          </div>
        </GlassCard>
      </motion.div>
    </div>
  )
}
