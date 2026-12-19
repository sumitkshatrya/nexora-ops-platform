import type { LucideIcon } from 'lucide-react'
import { TrendingDown, TrendingUp } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { cn } from '@/lib/utils'

interface KpiCardProps {
  label: string
  value: string | number
  delta?: string
  deltaTone?: 'positive' | 'negative' | 'neutral'
  helper?: string
  icon: LucideIcon
  iconTone?: 'brand' | 'success' | 'warning' | 'danger' | 'info'
  onClick?: () => void
  className?: string
}

const ICON_TONE_MAP: Record<NonNullable<KpiCardProps['iconTone']>, string> = {
  brand: 'bg-brand-soft text-brand',
  success: 'bg-success-soft text-success',
  warning: 'bg-warning-soft text-warning',
  danger: 'bg-danger-soft text-danger',
  info: 'bg-info-soft text-info',
}

export function KpiCard({
  label,
  value,
  delta,
  deltaTone = 'neutral',
  helper,
  icon: Icon,
  iconTone = 'brand',
  onClick,
  className,
}: KpiCardProps) {
  return (
    <Card
      interactive={Boolean(onClick)}
      onClick={onClick}
      tabIndex={onClick ? 0 : undefined}
      role={onClick ? 'button' : undefined}
      onKeyDown={
        onClick
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                onClick()
              }
            }
          : undefined
      }
      className={cn('flex flex-col justify-between gap-3 p-4', className)}
    >
      <div className="flex items-start justify-between gap-2">
        <span className="text-[12px] font-medium text-muted-foreground">{label}</span>
        <span
          className={cn(
            'flex h-8 w-8 shrink-0 items-center justify-center rounded-[var(--radius-md)]',
            ICON_TONE_MAP[iconTone],
          )}
        >
          <Icon className="h-4 w-4" />
        </span>
      </div>
      <div>
        <div className="tabular-nums text-[24px] font-semibold leading-7 tracking-[-0.02em] text-foreground">
          {value}
        </div>
        {(delta || helper) && (
          <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[12px]">
            {delta && (
              <span
                className={cn(
                  'inline-flex items-center gap-0.5 font-medium',
                  deltaTone === 'positive' && 'text-success',
                  deltaTone === 'negative' && 'text-danger',
                  deltaTone === 'neutral' && 'text-muted-foreground',
                )}
              >
                {deltaTone === 'positive' && <TrendingUp className="h-3 w-3" />}
                {deltaTone === 'negative' && <TrendingDown className="h-3 w-3" />}
                {delta}
              </span>
            )}
            {helper && <span className="text-subtle-foreground">{helper}</span>}
          </div>
        )}
      </div>
    </Card>
  )
}
