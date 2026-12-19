import { ArrowLeft, Lock, ShieldAlert } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { ROLE_CONFIG, ROLE_ORDER, getModuleLabel } from '@/lib/permissions'
import { useNexoraStore } from '@/store/useNexoraStore'
import type { ModuleKey } from '@/types'

export function AccessDenied({ module }: { module: ModuleKey }) {
  const navigate = useNavigate()
  const activeRole = useNexoraStore((s) => s.activeRole)
  const setActiveRole = useNexoraStore((s) => s.setActiveRole)
  const roleMeta = ROLE_CONFIG[activeRole]

  const eligibleRoles = ROLE_ORDER.filter((r) => ROLE_CONFIG[r].allowedModules.includes(module))

  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center justify-center py-12 animate-fade-in">
      <Card className="w-full p-8 text-center">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-danger-border bg-danger-soft text-danger">
          <Lock className="h-5 w-5" />
        </div>
        <div className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-border bg-surface-muted px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground">
          <ShieldAlert className="h-3 w-3" />
          Route access restricted · Active role: {roleMeta.label}
        </div>
        <h1 className="mt-2 text-[22px] font-semibold tracking-[-0.02em] text-foreground">
          You don’t have access to {getModuleLabel(module)}
        </h1>
        <p className="mx-auto mt-2 max-w-md text-[14px] leading-6 text-muted-foreground">
          Your current workspace role (<strong className="font-medium text-foreground">{roleMeta.shortLabel}</strong>) is scoped to{' '}
          {roleMeta.allowedModules
            .filter((m) => m !== 'dashboard' && m !== 'settings')
            .map((m) => getModuleLabel(m))
            .join(', ')}
          . Navigation and direct route access are both enforced.
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
          <Button variant="primary" onClick={() => navigate('/dashboard')}>
            <ArrowLeft className="h-4 w-4" />
            Back to Overview
          </Button>
          {eligibleRoles[0] && (
            <Button
              variant="outline"
              onClick={() => {
                setActiveRole(eligibleRoles[0])
              }}
            >
              Switch to {ROLE_CONFIG[eligibleRoles[0]].shortLabel} role
            </Button>
          )}
        </div>

        <div className="mt-6 border-t border-border pt-4 text-[12px] text-subtle-foreground">
          Roles with access to {getModuleLabel(module)}:{' '}
          <span className="font-medium text-muted-foreground">
            {eligibleRoles.map((r) => ROLE_CONFIG[r].label).join(' · ')}
          </span>
        </div>
      </Card>
    </div>
  )
}
