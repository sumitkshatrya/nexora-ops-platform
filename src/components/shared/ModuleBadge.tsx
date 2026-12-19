import { Briefcase, Building2, FolderKanban, Receipt, Users } from 'lucide-react'
import { cn } from '@/lib/utils'

export type BusinessModule = 'projects' | 'clients' | 'finance' | 'hiring' | 'sales'

const MODULE_META: Record<
  BusinessModule,
  { label: string; icon: typeof FolderKanban; className: string }
> = {
  projects: {
    label: 'Projects',
    icon: FolderKanban,
    className: 'bg-brand-soft text-brand border-brand-border/60',
  },
  clients: {
    label: 'Clients',
    icon: Building2,
    className: 'bg-info-soft text-info border-info-border/60',
  },
  finance: {
    label: 'Finance',
    icon: Receipt,
    className: 'bg-success-soft text-success border-success-border/60',
  },
  hiring: {
    label: 'Hiring',
    icon: Users,
    className: 'bg-warning-soft text-warning border-warning-border/60',
  },
  sales: {
    label: 'Sales',
    icon: Briefcase,
    className: 'bg-surface-muted text-foreground border-border',
  },
}

export function ModuleBadge({
  module,
  showIcon = true,
  className,
}: {
  module: BusinessModule
  showIcon?: boolean
  className?: string
}) {
  const meta = MODULE_META[module]
  const Icon = meta.icon
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center gap-1 rounded-[var(--radius-sm)] border px-2 py-0.5 text-[11px] font-medium leading-4',
        meta.className,
        className,
      )}
    >
      {showIcon && <Icon className="h-3 w-3" />}
      {meta.label}
    </span>
  )
}
