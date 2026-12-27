export function formatMonthYear(dateValue: string | null | undefined): string {
  if (!dateValue) return ''
  const parsed = new Date(dateValue)
  if (Number.isNaN(parsed.getTime())) return dateValue
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    year: 'numeric',
  }).format(parsed)
}

export function formatDateRange(
  startDate: string | null | undefined,
  endDate: string | null | undefined,
  isCurrent = false
): string {
  const start = formatMonthYear(startDate)
  if (!start) return ''
  if (isCurrent) return `${start} — Present`
  const end = formatMonthYear(endDate)
  return end ? `${start} — ${end}` : start
}

export function formatYearRange(startYear: string, endYear: string | null | undefined): string {
  if (!startYear) return ''
  return endYear ? `${startYear} — ${endYear}` : `${startYear} — Present`
}

export function isSafeHttpUrl(url: string | null | undefined): boolean {
  if (!url) return false
  if (url.startsWith('/') && !url.startsWith('//')) return true
  try {
    const parsed = new URL(url)
    return (
      parsed.protocol === 'https:' ||
      parsed.protocol === 'http:' ||
      parsed.protocol === 'mailto:'
    )
  } catch {
    return false
  }
}

export function getInitials(name: string | null | undefined): string {
  if (!name) return ''
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')
}

export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ')
}
