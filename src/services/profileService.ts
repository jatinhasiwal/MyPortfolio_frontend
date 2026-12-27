import { apiRequest } from './apiClient'
import type { About, Profile, SiteSettings } from '../types/portfolio'
import { fetchPortfolioBundle } from './contentService'

export async function fetchProfile(): Promise<Profile | null> {
  const data = await fetchPortfolioBundle(false)
  return data.profile
}

export async function fetchAbout(): Promise<About | null> {
  const data = await fetchPortfolioBundle(false)
  return data.about
}

export async function fetchSiteSettings(): Promise<SiteSettings | null> {
  const data = await fetchPortfolioBundle(false)
  return data.settings
}

export async function checkApiHealth(): Promise<{ status: string; database: string }> {
  return apiRequest('/health')
}
