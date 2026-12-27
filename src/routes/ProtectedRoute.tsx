import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { AnimatedBackground } from '../components/common/AnimatedBackground'
import { Skeleton } from '../components/common/Skeleton'
import { useAuth } from '../context/AuthContext'

export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth()
  const location = useLocation()

  if (isLoading) {
    return (
      <div className="relative flex min-h-screen items-center justify-center p-6">
        <AnimatedBackground />
        <div className="glass-surface w-full max-w-md space-y-4 rounded-2xl p-8">
          <Skeleton className="h-5 w-32" />
          <Skeleton className="h-8 w-2/3" />
          <Skeleton className="h-24 w-full rounded-xl" />
          <p className="text-center text-xs text-[var(--text-muted)]">
            Verifying administrator session...
          </p>
        </div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/admin/login" replace state={{ from: location }} />
  }

  return <>{children}</>
}
