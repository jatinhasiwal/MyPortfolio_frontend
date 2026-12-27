import { Suspense, lazy } from 'react'
import { Route, Routes } from 'react-router-dom'
import { Skeleton } from '../components/common/Skeleton'
import { ProtectedRoute } from './ProtectedRoute'

const Home = lazy(() => import('../pages/Home').then((m) => ({ default: m.Home })))
const ProjectDetail = lazy(() =>
  import('../pages/ProjectDetail').then((m) => ({ default: m.ProjectDetail }))
)
const AdminLogin = lazy(() =>
  import('../pages/admin/Login').then((m) => ({ default: m.AdminLogin }))
)
const AdminApp = lazy(() =>
  import('../pages/admin/AdminApp').then((m) => ({ default: m.AdminApp }))
)
const NotFound = lazy(() => import('../pages/NotFound').then((m) => ({ default: m.NotFound })))

function RouteFallback() {
  return (
    <div className="mx-auto flex min-h-screen max-w-6xl items-center justify-center px-6">
      <div className="w-full max-w-md space-y-4">
        <Skeleton className="h-8 w-2/3" />
        <Skeleton className="h-32 w-full rounded-3xl" />
      </div>
    </div>
  )
}

export function AppRoutes() {
  return (
    <Suspense fallback={<RouteFallback />}>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/projects/:slug" element={<ProjectDetail />} />

        <Route
          path="/preview"
          element={
            <ProtectedRoute>
              <Home includeDrafts />
            </ProtectedRoute>
          }
        />

        <Route path="/admin/login" element={<AdminLogin />} />

        <Route
          path="/admin/*"
          element={
            <ProtectedRoute>
              <AdminApp />
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  )
}
