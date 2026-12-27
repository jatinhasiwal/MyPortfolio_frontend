import { apiRequest } from './apiClient'
import type {
  Certification,
  Education,
  Experience,
  PortfolioData,
  Skill,
  SocialLink,
} from '../types/portfolio'

export async function fetchPortfolioBundle(includeDrafts = false): Promise<PortfolioData> {
  const endpoint = includeDrafts ? '/admin/preview/portfolio' : '/portfolio'
  return apiRequest<PortfolioData>(endpoint)
}

export async function fetchSkills(includeDrafts = false): Promise<Skill[]> {
  const bundle = await fetchPortfolioBundle(includeDrafts)
  return bundle.skills ?? []
}

export async function fetchExperience(includeDrafts = false): Promise<Experience[]> {
  const bundle = await fetchPortfolioBundle(includeDrafts)
  return bundle.experience ?? []
}

export async function fetchEducation(includeDrafts = false): Promise<Education[]> {
  const bundle = await fetchPortfolioBundle(includeDrafts)
  return bundle.education ?? []
}

export async function fetchCertifications(includeDrafts = false): Promise<Certification[]> {
  const bundle = await fetchPortfolioBundle(includeDrafts)
  return bundle.certifications ?? []
}

export async function fetchSocialLinks(includeDrafts = false): Promise<SocialLink[]> {
  const bundle = await fetchPortfolioBundle(includeDrafts)
  return bundle.socialLinks ?? []
}
