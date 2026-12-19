import type { ReactNode } from 'react'
import { AccessDenied } from '@/components/shared/AccessDenied'
import { canAccessModule } from '@/lib/permissions'
import { useNexoraStore } from '@/store/useNexoraStore'
import type { ModuleKey } from '@/types'

export function RouteGuard({ module, children }: { module: ModuleKey; children: ReactNode }) {
  const activeRole = useNexoraStore((s) => s.activeRole)
  if (!canAccessModule(activeRole, module)) {
    return <AccessDenied module={module} />
  }
  return <>{children}</>
}
