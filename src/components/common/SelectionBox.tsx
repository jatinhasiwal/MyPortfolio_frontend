import type { ReactNode } from 'react'
import { cn } from '../../utils/formatters'

interface SelectionBoxProps {
  children: ReactNode
  variant?: 'accent' | 'subtle'
  className?: string
}

export function SelectionBox({ children, variant = 'accent', className }: SelectionBoxProps) {
  return (
    <span
      className={cn(
        'relative inline-flex items-center justify-center border px-3 py-0.5',
        variant === 'accent'
          ? 'border-[#E8602E] bg-[#E8602E]/[0.13]'
          : 'border-[#E8602E]/45 bg-[#E8602E]/[0.07]',
        className
      )}
    >
      {/* 4 corner design-tool selection anchor handles */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-[3px] -left-[3px] h-[5px] w-[5px] bg-[var(--selection-corner)]"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-[3px] -right-[3px] h-[5px] w-[5px] bg-[var(--selection-corner)]"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-[3px] -left-[3px] h-[5px] w-[5px] bg-[var(--selection-corner)]"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-[3px] -right-[3px] h-[5px] w-[5px] bg-[var(--selection-corner)]"
      />
      {children}
    </span>
  )
}
