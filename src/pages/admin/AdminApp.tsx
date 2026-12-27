import { Suspense, lazy } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { AdminLayout } from '../../components/admin/AdminLayout'
import { Skeleton } from '../../components/common/Skeleton'

const Dashboard = lazy(() => import('./Dashboard').then((m) => ({ default: m.Dashboard })))
const ProfileManager = lazy(() =>
  import('./ProfileManager').then((m) => ({ default: m.ProfileManager }))
)
const AboutManager = lazy(() =>
  import('./AboutManager').then((m) => ({ default: m.AboutManager }))
)
const SkillsManager = lazy(() =>
  import('./SkillsManager').then((m) => ({ default: m.SkillsManager }))
)
const ProjectsManager = lazy(() =>
  import('./ProjectsManager').then((m) => ({ default: m.ProjectsManager }))
)
const ExperienceManager = lazy(() =>
  import('./ExperienceManager').then((m) => ({ default: m.ExperienceManager }))
)
const EducationManager = lazy(() =>
  import('./EducationManager').then((m) => ({ default: m.EducationManager }))
)
const CertificationsManager = lazy(() =>
  import('./CertificationsManager').then((m) => ({ default: m.CertificationsManager }))
)
const ResumeManager = lazy(() =>
  import('./ResumeManager').then((m) => ({ default: m.ResumeManager }))
)
const MessagesInbox = lazy(() =>
  import('./MessagesInbox').then((m) => ({ default: m.MessagesInbox }))
)
const SocialLinksManager = lazy(() =>
  import('./SocialLinksManager').then((m) => ({ default: m.SocialLinksManager }))
)
const SiteSettingsManager = lazy(() =>
  import('./SiteSettingsManager').then((m) => ({ default: m.SiteSettingsManager }))
)

function AdminPageFallback() {
  return (
    <div className="space-y-4">
      <Skeleton className="h-8 w-48" />
      <Skeleton className="h-64 w-full rounded-2xl" />
    </div>
  )
}

export function AdminApp() {
  return (
    <AdminLayout>
      <Suspense fallback={<AdminPageFallback />}>
        <Routes>
          <Route index element={<Dashboard />} />
          <Route path="profile" element={<ProfileManager />} />
          <Route path="about" element={<AboutManager />} />
          <Route path="skills" element={<SkillsManager />} />
          <Route path="projects" element={<ProjectsManager />} />
          <Route path="experience" element={<ExperienceManager />} />
          <Route path="education" element={<EducationManager />} />
          <Route path="certifications" element={<CertificationsManager />} />
          <Route path="resume" element={<ResumeManager />} />
          <Route path="messages" element={<MessagesInbox />} />
          <Route path="social-links" element={<SocialLinksManager />} />
          <Route path="settings" element={<SiteSettingsManager />} />
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Routes>
      </Suspense>
    </AdminLayout>
  )
}
