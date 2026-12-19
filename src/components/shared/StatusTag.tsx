import { cn } from '@/lib/utils'

export type StatusValue =
  | 'Active'
  | 'Pending'
  | 'Completed'
  | 'Overdue'
  | 'Cancelled'
  | 'In Progress'
  | 'Paid'
  | 'Draft'
  | 'Healthy'
  | 'Needs Attention'
  | 'At Risk'
  | 'Applied'
  | 'Screening'
  | 'Interview'
  | 'Offer'
  | 'Hired'
  | 'Rejected'
  | 'Discovery'
  | 'Qualification'
  | 'Proposal'
  | 'Negotiation'
  | 'Won'
  | 'Lost'
  | 'Low'
  | 'Medium'
  | 'High'
  | 'Urgent'

interface StatusStyle {
  bg: string
  text: string
  border: string
  dot: string
}

const STATUS_MAP: Record<string, StatusStyle> = {
  Active: { bg: 'bg-success-soft', text: 'text-success', border: 'border-success-border', dot: 'bg-success' },
  Completed: { bg: 'bg-success-soft', text: 'text-success', border: 'border-success-border', dot: 'bg-success' },
  Paid: { bg: 'bg-success-soft', text: 'text-success', border: 'border-success-border', dot: 'bg-success' },
  Healthy: { bg: 'bg-success-soft', text: 'text-success', border: 'border-success-border', dot: 'bg-success' },
  Hired: { bg: 'bg-success-soft', text: 'text-success', border: 'border-success-border', dot: 'bg-success' },
  Won: { bg: 'bg-success-soft', text: 'text-success', border: 'border-success-border', dot: 'bg-success' },

  Pending: { bg: 'bg-warning-soft', text: 'text-warning', border: 'border-warning-border', dot: 'bg-warning' },
  'Needs Attention': { bg: 'bg-warning-soft', text: 'text-warning', border: 'border-warning-border', dot: 'bg-warning' },
  Medium: { bg: 'bg-warning-soft', text: 'text-warning', border: 'border-warning-border', dot: 'bg-warning' },
  Proposal: { bg: 'bg-warning-soft', text: 'text-warning', border: 'border-warning-border', dot: 'bg-warning' },
  Offer: { bg: 'bg-brand-soft', text: 'text-brand', border: 'border-brand-border', dot: 'bg-brand' },

  'In Progress': { bg: 'bg-info-soft', text: 'text-info', border: 'border-info-border', dot: 'bg-info' },
  Interview: { bg: 'bg-info-soft', text: 'text-info', border: 'border-info-border', dot: 'bg-info' },
  Screening: { bg: 'bg-info-soft', text: 'text-info', border: 'border-info-border', dot: 'bg-info' },
  Qualification: { bg: 'bg-info-soft', text: 'text-info', border: 'border-info-border', dot: 'bg-info' },
  Negotiation: { bg: 'bg-brand-soft', text: 'text-brand', border: 'border-brand-border', dot: 'bg-brand' },

  Overdue: { bg: 'bg-danger-soft', text: 'text-danger', border: 'border-danger-border', dot: 'bg-danger' },
  'At Risk': { bg: 'bg-danger-soft', text: 'text-danger', border: 'border-danger-border', dot: 'bg-danger' },
  Urgent: { bg: 'bg-danger-soft', text: 'text-danger', border: 'border-danger-border', dot: 'bg-danger' },
  High: { bg: 'bg-warning-soft', text: 'text-warning', border: 'border-warning-border', dot: 'bg-warning' },
  Rejected: { bg: 'bg-danger-soft', text: 'text-danger', border: 'border-danger-border', dot: 'bg-danger' },
  Lost: { bg: 'bg-danger-soft', text: 'text-danger', border: 'border-danger-border', dot: 'bg-danger' },

  Cancelled: { bg: 'bg-surface-muted', text: 'text-muted-foreground', border: 'border-border', dot: 'bg-subtle-foreground' },
  Draft: { bg: 'bg-surface-muted', text: 'text-muted-foreground', border: 'border-border', dot: 'bg-subtle-foreground' },
  Applied: { bg: 'bg-surface-muted', text: 'text-muted-foreground', border: 'border-border', dot: 'bg-subtle-foreground' },
  Discovery: { bg: 'bg-surface-muted', text: 'text-muted-foreground', border: 'border-border', dot: 'bg-subtle-foreground' },
  Low: { bg: 'bg-surface-muted', text: 'text-muted-foreground', border: 'border-border', dot: 'bg-subtle-foreground' },
}

export interface StatusTagProps {
  status: StatusValue | string
  showDot?: boolean
  size?: 'sm' | 'md'
  className?: string
}

export function StatusTag({ status, showDot = true, size = 'md', className }: StatusTagProps) {
  const style = STATUS_MAP[status] ?? {
    bg: 'bg-surface-muted',
    text: 'text-muted-foreground',
    border: 'border-border',
    dot: 'bg-subtle-foreground',
  }

  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border font-medium',
        size === 'sm' ? 'px-2 py-0.5 text-[11px] leading-4' : 'px-2.5 py-0.5 text-[12px] leading-4',
        style.bg,
        style.text,
        style.border,
        className,
      )}
    >
      {showDot && <span className={cn('h-1.5 w-1.5 rounded-full', style.dot)} />}
      {status}
    </span>
  )
}
