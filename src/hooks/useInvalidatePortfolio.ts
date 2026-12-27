import { useCallback } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { ADMIN_KEYS } from '../services/adminService'
import { PORTFOLIO_QUERY_KEY } from './usePortfolioData'

export function useInvalidatePortfolio() {
  const queryClient = useQueryClient()

  return useCallback(
    async (extraKey?: readonly unknown[]) => {
      const tasks: Array<Promise<unknown>> = [
        queryClient.invalidateQueries({ queryKey: PORTFOLIO_QUERY_KEY }),
        queryClient.invalidateQueries({ queryKey: ADMIN_KEYS.dashboard }),
      ]
      if (extraKey) {
        tasks.push(queryClient.invalidateQueries({ queryKey: extraKey }))
      }
      await Promise.all(tasks)
    },
    [queryClient]
  )
}
