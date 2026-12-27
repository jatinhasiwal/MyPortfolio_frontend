import { apiRequest } from './apiClient'
import type { Project } from '../types/portfolio'

export async function fetchProjects(includeDrafts = false): Promise<Project[]> {
  if (includeDrafts) {
    return apiRequest<Project[]>('/admin/projects')
  }
  const bundle = await apiRequest<{ projects: Project[] }>('/portfolio')
  return bundle.projects ?? []
}

export async function fetchProjectBySlug(
  slug: string,
  includeDrafts = false
): Promise<Project | null> {
  if (!slug) return null
  if (includeDrafts) {
    const projects = await apiRequest<Project[]>('/admin/projects')
    return projects.find((project) => project.slug === slug.toLowerCase()) ?? null
  }
  return apiRequest<Project>(`/projects/${encodeURIComponent(slug.toLowerCase())}`)
}
