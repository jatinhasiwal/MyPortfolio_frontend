import type { ContactMessage, Project } from './portfolio'

export type UploadBucket = 'profile-images' | 'project-images' | 'certificates' | 'resumes'

export interface AdminUser {
  id: string
  email: string
  name: string
  role: 'admin'
}

export interface UploadResult {
  bucket: UploadBucket
  filename: string
  original_name: string
  mime_type: string
  size: number
  url: string
}

export interface DashboardCounts {
  projects: number
  published_projects: number
  draft_projects: number
  skills: number
  experience: number
  education: number
  certifications: number
  messages: number
  unread_messages: number
}

export interface SkillCategoryMetric {
  category: string
  count: number
}

export interface DashboardOverviewData {
  counts: DashboardCounts
  skills_by_category: SkillCategoryMetric[]
  recent_messages: ContactMessage[]
  recent_projects: Project[]
}
