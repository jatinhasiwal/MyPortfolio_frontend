import { motion } from 'framer-motion'
import { cn } from '../../utils/formatters'
import { SelectionBox } from './SelectionBox'

interface SectionHeadingProps {
  eyebrow: string
  title: string
  description?: string
  align?: 'left' | 'center'
  className?: string
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = 'left',
  className,
}: SectionHeadingProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.35 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className={cn(
        'mb-10 sm:mb-12',
        align === 'center' && 'mx-auto max-w-2xl text-center',
        className
      )}
    >
      <div className={cn('mb-4', align === 'center' && 'flex justify-center')}>
        <SelectionBox variant="subtle" className="px-3.5 py-1">
          <span className="font-[var(--font-display)] text-[11px] font-medium tracking-[0.22em] text-[#E8602E] uppercase">
            {eyebrow}
          </span>
        </SelectionBox>
      </div>
      <h2 className="text-3xl font-medium tracking-[-0.03em] text-[var(--text-primary)] sm:text-4xl lg:text-[2.65rem]">
        {title}
      </h2>
      {description && (
        <p className="mt-3 max-w-2xl text-sm font-light leading-relaxed text-[var(--text-secondary)] sm:text-base">
          {description}
        </p>
      )}
    </motion.div>
  )
}
