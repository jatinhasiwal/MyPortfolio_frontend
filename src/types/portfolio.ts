export type ThemeMode = 'dark' | 'light'

export type AvailabilityStatus = 'available' | 'open_to_offers' | 'busy' | 'unavailable'

export interface Profile {
  id: string
  full_name: string
  designation: string
  designation_roles: string[]
  tagline: string | null
  short_intro: string | null
  avatar_url: string | null
  email: string | null
  phone: string | null
  location: string | null
  resume_url: string | null
  resume_filename: string | null
  resume_updated_at: string | null
  availability_status: AvailabilityStatus
  availability_text: string | null
  updated_at: string
}

export interface AboutStat {
  label: string
  value: string
  description?: string
}

export interface About {
  id: string
  headline: string | null
  introduction: string | null
  background: string | null
  career_objectives: string | null
  stats: AboutStat[]
  updated_at: string
}

export interface Skill {
  id: string
  name: string
  category: string
  icon: string | null
  proficiency: number
  display_order: number
  is_published: boolean
  created_at: string
  updated_at: string
}

export interface Project {
  id: string
  title: string
  slug: string
  short_description: string
  full_description: string | null
  thumbnail_url: string | null
  technologies: string[]
  github_url: string | null
  live_url: string | null
  start_date: string | null
  end_date: string | null
  is_featured: boolean
  is_published: boolean
  display_order: number
  created_at: string
  updated_at: string
}

export interface Experience {
  id: string
  company: string
  designation: string
  employment_type: string | null
  location: string | null
  description: string | null
  responsibilities: string[]
  start_date: string
  end_date: string | null
  is_current: boolean
  display_order: number
  is_published: boolean
  created_at: string
  updated_at: string
}

export interface Education {
  id: string
  degree: string
  institution: string
  field_of_study: string | null
  location: string | null
  start_year: string
  end_year: string | null
  grade: string | null
  description: string | null
  display_order: number
  is_published: boolean
  created_at: string
  updated_at: string
}

export interface Certification {
  id: string
  title: string
  issuer: string
  issue_date: string | null
  expiry_date: string | null
  credential_id: string | null
  credential_url: string | null
  image_url: string | null
  display_order: number
  is_published: boolean
  created_at: string
  updated_at: string
}

export interface SocialLink {
  id: string
  platform: string
  url: string
  icon: string | null
  display_order: number
  is_published: boolean
  created_at: string
  updated_at: string
}

export interface ContactMessage {
  id: string
  sender_name: string
  sender_email: string
  subject: string
  message: string
  is_read: boolean
  created_at: string
}

export interface ContactMessageInput {
  sender_name: string
  sender_email: string
  subject: string
  message: string
}

export interface SiteSettings {
  id: string
  site_title: string
  site_tagline: string | null
  meta_description: string | null
  og_image_url: string | null
  default_theme: ThemeMode
  accent_color: string | null
  show_resume_button: boolean
  show_availability_badge: boolean
  footer_text: string | null
  updated_at: string
}

export interface PortfolioData {
  profile: Profile | null
  about: About | null
  skills: Skill[]
  projects: Project[]
  experience: Experience[]
  education: Education[]
  certifications: Certification[]
  socialLinks: SocialLink[]
  settings: SiteSettings | null
}
