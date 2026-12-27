import { useQuery } from '@tanstack/react-query'
import { fetchPortfolioBundle } from '../services/contentService'
import { fetchProjectBySlug } from '../services/projectService'

export const PORTFOLIO_QUERY_KEY = ['portfolio'] as const

export function usePortfolioData(includeDrafts = false) {
  return useQuery({
    queryKey: [...PORTFOLIO_QUERY_KEY, { includeDrafts }],
    queryFn: () => fetchPortfolioBundle(includeDrafts),
    staleTime: 1000 * 60 * 2,
    retry: 0,
  })
}

export function useProjectDetail(slug: string | undefined, includeDrafts = false) {
  return useQuery({
    queryKey: ['project', slug, { includeDrafts }],
    queryFn: () => fetchProjectBySlug(slug ?? '', includeDrafts),
    enabled: Boolean(slug),
    staleTime: 1000 * 60 * 2,
    retry: 0,
  })
}
