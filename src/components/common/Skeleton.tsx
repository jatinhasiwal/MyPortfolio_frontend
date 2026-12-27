import { cn } from '../../utils/formatters'

interface SkeletonProps {
  className?: string
}

export function Skeleton({ className }: SkeletonProps) {
  return <div aria-hidden="true" className={cn('skeleton-shimmer rounded-2xl', className)} />
}
