import { format, formatDistanceToNow, isPast, isToday, isTomorrow, parseISO } from 'date-fns'

export function formatCurrency(amount: number, compact = false): string {
  if (compact && Math.abs(amount) >= 1000) {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      notation: 'compact',
      maximumFractionDigits: 1,
    }).format(amount)
  }
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(amount)
}

export function formatShortDate(isoDate: string): string {
  try {
    return format(parseISO(isoDate), 'MMM d, yyyy')
  } catch {
    return isoDate
  }
}

export function formatDateNoYear(isoDate: string): string {
  try {
    return format(parseISO(isoDate), 'MMM d')
  } catch {
    return isoDate
  }
}

export function formatRelativeDate(isoDate: string): string {
  try {
    const date = parseISO(isoDate)
    if (isToday(date)) return `Today, ${format(date, 'h:mm a')}`
    if (isTomorrow(date)) return `Tomorrow, ${format(date, 'h:mm a')}`
    return formatDistanceToNow(date, { addSuffix: true })
  } catch {
    return isoDate
  }
}

export function formatDueLabel(isoDate: string): { label: string; isOverdue: boolean } {
  try {
    const date = parseISO(isoDate)
    if (isToday(date)) return { label: 'Due today', isOverdue: false }
    if (isTomorrow(date)) return { label: 'Due tomorrow', isOverdue: false }
    const overdue = isPast(date)
    return {
      label: overdue ? `Overdue · ${format(date, 'MMM d')}` : `Due ${format(date, 'MMM d')}`,
      isOverdue: overdue,
    }
  } catch {
    return { label: isoDate, isOverdue: false }
  }
}
