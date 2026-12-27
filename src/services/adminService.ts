import { apiRequest } from './apiClient'
import type { DashboardOverviewData, UploadBucket, UploadResult } from '../types/admin'
import type {
  About,
  Certification,
  ContactMessage,
  Education,
  Experience,
  Profile,
  Project,
  SiteSettings,
  Skill,
  SocialLink,
} from '../types/portfolio'

export const ADMIN_KEYS = {
  dashboard: ['admin', 'dashboard'] as const,
  profile: ['admin', 'profile'] as const,
  about: ['admin', 'about'] as const,
  settings: ['admin', 'settings'] as const,
  skills: ['admin', 'skills'] as const,
  projects: ['admin', 'projects'] as const,
  experience: ['admin', 'experience'] as const,
  education: ['admin', 'education'] as const,
  certifications: ['admin', 'certifications'] as const,
  socialLinks: ['admin', 'social-links'] as const,
  messages: ['admin', 'messages'] as const,
}

/* Dashboard */
export function fetchDashboardOverview(): Promise<DashboardOverviewData> {
  return apiRequest<DashboardOverviewData>('/admin/dashboard')
}

/* Singletons */
export function fetchAdminProfile(): Promise<Profile | null> {
  return apiRequest<Profile | null>('/admin/profile')
}

export function saveAdminProfile(payload: Partial<Profile>): Promise<Profile> {
  return apiRequest<Profile>('/admin/profile', { method: 'PUT', body: payload })
}

export function fetchAdminAbout(): Promise<About | null> {
  return apiRequest<About | null>('/admin/about')
}

export function saveAdminAbout(payload: Partial<About>): Promise<About> {
  return apiRequest<About>('/admin/about', { method: 'PUT', body: payload })
}

export function fetchAdminSettings(): Promise<SiteSettings | null> {
  return apiRequest<SiteSettings | null>('/admin/settings')
}

export function saveAdminSettings(payload: Partial<SiteSettings>): Promise<SiteSettings> {
  return apiRequest<SiteSettings>('/admin/settings', { method: 'PUT', body: payload })
}

/* Generic CRUD factory */
function createCrudClient<T>(resource: string) {
  return {
    list: () => apiRequest<T[]>(`/admin/${resource}`),
    create: (payload: Record<string, unknown>) =>
      apiRequest<T>(`/admin/${resource}`, { method: 'POST', body: payload }),
    update: (id: string, payload: Record<string, unknown>) =>
      apiRequest<T>(`/admin/${resource}/${id}`, { method: 'PUT', body: payload }),
    remove: (id: string) =>
      apiRequest<{ message: string; id: string }>(`/admin/${resource}/${id}`, {
        method: 'DELETE',
      }),
  }
}

export const skillsApi = createCrudClient<Skill>('skills')
export const projectsApi = createCrudClient<Project>('projects')
export const experienceApi = createCrudClient<Experience>('experience')
export const educationApi = createCrudClient<Education>('education')
export const certificationsApi = createCrudClient<Certification>('certifications')
export const socialLinksApi = createCrudClient<SocialLink>('social-links')

/* Messages Inbox */
export function fetchAdminMessages(): Promise<ContactMessage[]> {
  return apiRequest<ContactMessage[]>('/admin/messages')
}

export function setMessageReadStatus(id: string, is_read: boolean): Promise<ContactMessage> {
  return apiRequest<ContactMessage>(`/admin/messages/${id}/read`, {
    method: 'PATCH',
    body: { is_read },
  })
}

export function deleteAdminMessage(id: string): Promise<{ message: string; id: string }> {
  return apiRequest<{ message: string; id: string }>(`/admin/messages/${id}`, {
    method: 'DELETE',
  })
}

/* File Uploads */
export function uploadAdminFile(bucket: UploadBucket, file: File): Promise<UploadResult> {
  const formData = new FormData()
  formData.append('file', file)
  return apiRequest<UploadResult>(`/admin/uploads/${bucket}`, {
    method: 'POST',
    body: formData,
  })
}

export function deleteAdminFile(bucket: UploadBucket, filename: string): Promise<{ message: string }> {
  return apiRequest<{ message: string }>(
    `/admin/uploads/${bucket}/${encodeURIComponent(filename)}`,
    { method: 'DELETE' }
  )
}

export function extractFilenameFromUploadUrl(url: string | null | undefined, bucket: UploadBucket): string | null {
  if (!url) return null
  const marker = `/uploads/${bucket}/`
  const idx = url.indexOf(marker)
  if (idx === -1) return null
  return url.slice(idx + marker.length).split('?')[0] || null
}
