import type { HTMLAttributes, ReactNode } from 'react'
import { cn } from '../../utils/formatters'

interface GlassCardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode
  interactive?: boolean
  padding?: 'none' | 'sm' | 'md' | 'lg'
}

const paddingMap = {
  none: '',
  sm: 'p-4 sm:p-5',
  md: 'p-6 sm:p-7',
  lg: 'p-7 sm:p-9',
}

export function GlassCard({
  children,
  interactive = false,
  padding = 'md',
  className,
  ...props
}: GlassCardProps) {
  return (
    <div
      className={cn(
        'rounded-3xl',
        interactive ? 'glass-surface-interactive' : 'glass-surface',
        paddingMap[padding],
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
}
