import type { ReactNode } from 'react'
import { AlertCircle, AlertTriangle, CheckCircle2, Info } from 'lucide-react'
import { cn } from '@/lib/utils'

export type AlertVariant = 'success' | 'warning' | 'error' | 'info'

interface AlertBannerProps {
  variant?: AlertVariant
  title: string
  description?: ReactNode
  action?: ReactNode
  className?: string
}

const ALERT_STYLES: Record<AlertVariant, { container: string; icon: string; title: string }> = {
  success: {
    container: 'border-success-border bg-success-soft',
    icon: 'text-success',
    title: 'text-foreground',
  },
  warning: {
    container: 'border-warning-border bg-warning-soft',
    icon: 'text-warning',
    title: 'text-foreground',
  },
  error: {
    container: 'border-danger-border bg-danger-soft',
    icon: 'text-danger',
    title: 'text-foreground',
  },
  info: {
    container: 'border-info-border bg-info-soft',
    icon: 'text-info',
    title: 'text-foreground',
  },
}

const ALERT_ICONS = {
  success: CheckCircle2,
  warning: AlertTriangle,
  error: AlertCircle,
  info: Info,
}

export function AlertBanner({
  variant = 'info',
  title,
  description,
  action,
  className,
}: AlertBannerProps) {
  const styles = ALERT_STYLES[variant]
  const Icon = ALERT_ICONS[variant]

  return (
    <div
      role={variant === 'error' ? 'alert' : 'status'}
      className={cn(
        'flex flex-col gap-3 rounded-[var(--radius-lg)] border p-3.5 sm:flex-row sm:items-start sm:justify-between',
        styles.container,
        className,
      )}
    >
      <div className="flex items-start gap-2.5 min-w-0">
        <Icon className={cn('mt-0.5 h-4 w-4 shrink-0', styles.icon)} />
        <div className="min-w-0">
          <p className={cn('text-[13px] font-semibold leading-5', styles.title)}>{title}</p>
          {description && (
            <div className="mt-0.5 text-[13px] leading-5 text-muted-foreground">{description}</div>
          )}
        </div>
      </div>
      {action && <div className="shrink-0 sm:pl-3">{action}</div>}
    </div>
  )
}
