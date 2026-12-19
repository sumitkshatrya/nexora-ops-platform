import { useState } from 'react'
import { Check, Moon, RotateCcw, ShieldCheck, Sun } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Switch } from '@/components/ui/switch'
import { ConfirmDialog } from '@/components/shared/ConfirmDialog'
import { PageHeader } from '@/components/shared/PageHeader'
import { useTheme } from '@/app/providers/ThemeProvider'
import { useToast } from '@/app/providers/ToastProvider'
import { ROLE_CONFIG, ROLE_ORDER, getModuleLabel } from '@/lib/permissions'
import { cn } from '@/lib/utils'
import { useNexoraStore } from '@/store/useNexoraStore'
import type { ModuleKey } from '@/types'

const MATRIX_MODULES: ModuleKey[] = ['projects', 'clients', 'finance', 'hiring', 'sales', 'design-system']

export function SettingsPage() {
  const { theme, toggleTheme } = useTheme()
  const { toast } = useToast()
  const activeRole = useNexoraStore((s) => s.activeRole)
  const setActiveRole = useNexoraStore((s) => s.setActiveRole)
  const resetDemoData = useNexoraStore((s) => s.resetDemoData)
  const [confirmOpen, setConfirmOpen] = useState(false)

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Settings"
        description="Configure appearance, inspect role-based permissions, or reset local demo state."
      />

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-brand" />
            <CardTitle>Role-Based Access Matrix</CardTitle>
          </div>
          <CardDescription>
            Click any role card to immediately switch active navigation and route permissions.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {ROLE_ORDER.map((r) => {
              const meta = ROLE_CONFIG[r]
              const active = activeRole === r
              return (
                <button
                  key={r}
                  type="button"
                  onClick={() => {
                    setActiveRole(r)
                    toast({ title: `Active role: ${meta.label}`, variant: 'info' })
                  }}
                  className={cn(
                    'rounded-[var(--radius-lg)] border p-4 text-left transition-all cursor-pointer',
                    active
                      ? 'border-brand bg-brand-soft/60 ring-1 ring-brand/30'
                      : 'border-border bg-surface hover:border-border-strong',
                  )}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[13px] font-semibold text-foreground">{meta.shortLabel}</span>
                    {active && (
                      <span className="rounded-full bg-brand px-2 py-0.5 text-[10px] font-semibold text-white">
                        Active
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-[12px] leading-4 text-muted-foreground">{meta.description}</p>
                </button>
              )
            })}
          </div>

          <div className="overflow-x-auto rounded-[var(--radius-md)] border border-border">
            <table className="w-full text-left text-[13px]">
              <thead className="border-b border-border bg-surface-muted/60 text-[11px] font-semibold uppercase tracking-[0.04em] text-muted-foreground">
                <tr>
                  <th className="px-4 py-2.5">Module</th>
                  {ROLE_ORDER.map((r) => (
                    <th key={r} className="px-4 py-2.5 text-center">{ROLE_CONFIG[r].shortLabel}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {MATRIX_MODULES.map((m) => (
                  <tr key={m}>
                    <td className="px-4 py-2.5 font-medium text-foreground">{getModuleLabel(m)}</td>
                    {ROLE_ORDER.map((r) => {
                      const allowed = ROLE_CONFIG[r].allowedModules.includes(m)
                      return (
                        <td key={r} className="px-4 py-2.5 text-center">
                          {allowed ? (
                            <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-success-soft text-success">
                              <Check className="h-3.5 w-3.5" />
                            </span>
                          ) : (
                            <span className="text-subtle-foreground">—</span>
                          )}
                        </td>
                      )
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Appearance</CardTitle>
            <CardDescription>Switch between light SaaS workspace and dark mode.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between rounded-[var(--radius-md)] border border-border bg-background/60 p-3.5">
              <div className="flex items-center gap-2.5">
                {theme === 'dark' ? (
                  <Moon className="h-4 w-4 text-brand" />
                ) : (
                  <Sun className="h-4 w-4 text-warning" />
                )}
                <div>
                  <p className="text-[13px] font-semibold text-foreground">Dark Mode</p>
                  <p className="text-[12px] text-muted-foreground">
                    Currently using {theme === 'dark' ? 'dark' : 'light'} semantic tokens
                  </p>
                </div>
              </div>
              <Switch checked={theme === 'dark'} onCheckedChange={toggleTheme} />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Demo Data Storage</CardTitle>
            <CardDescription>All edits persist automatically in browser localStorage.</CardDescription>
          </CardHeader>
          <CardContent className="flex items-center justify-between gap-3">
            <p className="text-[13px] text-muted-foreground">
              Restore the original seeded Acme, Bright Labs, NovaTech, PixelWorks, and Vertex data.
            </p>
            <Button variant="outline" onClick={() => setConfirmOpen(true)} className="shrink-0">
              <RotateCcw className="h-3.5 w-3.5" />
              Reset data
            </Button>
          </CardContent>
        </Card>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="Reset workspace demo data?"
        description="This clears your localStorage changes (created tasks, notes, invoices, stage updates) and restores the default NEXORA sample dataset."
        confirmLabel="Reset workspace"
        destructive
        onConfirm={() => {
          resetDemoData()
          toast({ title: 'Workspace reset', description: 'Seeded demo data restored.', variant: 'info' })
        }}
      />
    </div>
  )
}
