import type { ReactNode } from 'react'
import type { IconComponent } from '../../utils/icons'
import { GlassCard } from './GlassCard'
import { cn } from '../../utils/formatters'

interface EmptyStateProps {
  icon: IconComponent
  title: string
  description: string
  action?: ReactNode
  className?: string
}

export function EmptyState({ icon: Icon, title, description, action, className }: EmptyStateProps) {
  return (
    <GlassCard
      className={cn(
        'flex flex-col items-center justify-center px-6 py-12 text-center sm:py-14',
        className
      )}
    >
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--accent-soft)] text-[#E8602E]">
        <Icon className="h-5 w-5" />
      </div>
      <h3 className="text-base font-semibold text-[var(--text-primary)]">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm leading-relaxed text-[var(--text-secondary)]">
        {description}
      </p>
      {action && <div className="mt-5">{action}</div>}
    </GlassCard>
  )
}
