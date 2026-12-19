import { NavLink, useLocation } from 'react-router-dom'
import {
  Briefcase,
  Building2,
  Check,
  ChevronsUpDown,
  FolderKanban,
  Layers,
  LayoutDashboard,
  Receipt,
  Settings,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { UserAvatar } from '@/components/shared/UserAvatar'
import { WORKSPACES } from '@/data/seed'
import { ROLE_CONFIG, ROLE_ORDER, canAccessModule } from '@/lib/permissions'
import { cn } from '@/lib/utils'
import { useNexoraStore } from '@/store/useNexoraStore'
import { useToast } from '@/app/providers/ToastProvider'
import type { ModuleKey, RoleKey } from '@/types'

interface NavItem {
  label: string
  to: string
  module: ModuleKey
  icon: typeof LayoutDashboard
  section: 'core' | 'system'
}

const NAV_ITEMS: NavItem[] = [
  { label: 'Overview', to: '/dashboard', module: 'dashboard', icon: LayoutDashboard, section: 'core' },
  { label: 'Projects', to: '/projects', module: 'projects', icon: FolderKanban, section: 'core' },
  { label: 'Clients', to: '/clients', module: 'clients', icon: Building2, section: 'core' },
  { label: 'Finance', to: '/finance', module: 'finance', icon: Receipt, section: 'core' },
  { label: 'Hiring', to: '/hiring', module: 'hiring', icon: Users, section: 'core' },
  { label: 'Sales', to: '/sales', module: 'sales', icon: Briefcase, section: 'core' },
  { label: 'Design System', to: '/design-system', module: 'design-system', icon: Layers, section: 'system' },
  { label: 'Settings', to: '/settings', module: 'settings', icon: Settings, section: 'system' },
]

export function NexoraLogo() {
  return (
    <div className="flex items-center gap-2.5">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[var(--radius-md)] bg-brand shadow-[var(--shadow-xs)]">
        <svg viewBox="0 0 24 24" className="h-4.5 w-4.5" fill="none" aria-hidden="true">
          <path d="M6 18V6h2.7l6.6 7.5V6H18v12h-2.7l-6.6-7.5V18H6Z" fill="#FFFFFF" />
          <circle cx="18.2" cy="5.8" r="1.8" fill="#A5B4FC" />
        </svg>
      </div>
      <div className="flex flex-col leading-none">
        <span className="text-[14px] font-bold tracking-[0.06em] text-foreground">NEXORA</span>
        <span className="mt-0.5 text-[10px] font-medium tracking-[0.02em] text-subtle-foreground">
          Operations OS
        </span>
      </div>
    </div>
  )
}

const ROLE_PILL_STYLES: Record<RoleKey, string> = {
  ADMIN: 'bg-brand-soft text-brand border-brand-border/70',
  EDITOR: 'bg-info-soft text-info border-info-border/70',
  FINANCE: 'bg-success-soft text-success border-success-border/70',
  RECRUITER: 'bg-warning-soft text-warning border-warning-border/70',
}

interface SidebarContentProps {
  onNavigate?: () => void
  showCloseButton?: boolean
  onClose?: () => void
}

export function SidebarContent({ onNavigate, showCloseButton, onClose }: SidebarContentProps) {
  const location = useLocation()
  const activeWorkspaceId = useNexoraStore((s) => s.activeWorkspaceId)
  const setActiveWorkspace = useNexoraStore((s) => s.setActiveWorkspace)
  const activeRole = useNexoraStore((s) => s.activeRole)
  const setActiveRole = useNexoraStore((s) => s.setActiveRole)
  const attentionItems = useNexoraStore((s) => s.attentionItems)
  const { toast } = useToast()

  const workspace = WORKSPACES.find((w) => w.id === activeWorkspaceId) ?? WORKSPACES[0]
  const roleMeta = ROLE_CONFIG[activeRole]

  const coreNav = NAV_ITEMS.filter(
    (item) => item.section === 'core' && canAccessModule(activeRole, item.module),
  )
  const systemNav = NAV_ITEMS.filter(
    (item) => item.section === 'system' && canAccessModule(activeRole, item.module),
  )

  const openAttentionCount = (module: ModuleKey) => {
    if (module === 'dashboard') {
      return attentionItems.filter(
        (i) => !i.completed && canAccessModule(activeRole, i.module),
      ).length
    }
    return attentionItems.filter((i) => !i.completed && i.module === module).length
  }

  const handleRoleSwitch = (nextRole: string) => {
    const role = nextRole as RoleKey
    setActiveRole(role)
    toast({
      title: `Switched to ${ROLE_CONFIG[role].label}`,
      description: ROLE_CONFIG[role].description,
      variant: 'info',
    })
  }

  return (
    <div className="flex h-full flex-col bg-surface">
      {/* Brand header */}
      <div className="flex h-14 items-center justify-between border-b border-border px-4">
        <NavLink to="/dashboard" onClick={onNavigate} className="focus-visible:outline-none">
          <NexoraLogo />
        </NavLink>
        {showCloseButton && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation"
            className="rounded-[var(--radius-sm)] p-1 text-subtle-foreground hover:bg-surface-muted hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Workspace switcher */}
      <div className="px-3 pt-3">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className="flex w-full items-center justify-between gap-2 rounded-[var(--radius-md)] border border-border bg-background/70 px-2.5 py-2 text-left transition-colors hover:border-border-strong hover:bg-surface-hover cursor-pointer"
            >
              <div className="min-w-0">
                <p className="truncate text-[13px] font-semibold leading-4 text-foreground">
                  {workspace.name}
                </p>
                <p className="mt-0.5 text-[11px] leading-3 text-subtle-foreground">
                  {workspace.plan} · {workspace.memberCount} members
                </p>
              </div>
              <ChevronsUpDown className="h-3.5 w-3.5 shrink-0 text-subtle-foreground" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-[228px]">
            <DropdownMenuLabel>Workspaces</DropdownMenuLabel>
            {WORKSPACES.map((ws) => (
              <DropdownMenuItem
                key={ws.id}
                onSelect={() => {
                  setActiveWorkspace(ws.id)
                  toast({ title: `Workspace: ${ws.name}`, description: `${ws.plan} plan active.` })
                }}
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{ws.name}</p>
                  <p className="text-[11px] text-subtle-foreground">
                    {ws.plan} · {ws.memberCount} members
                  </p>
                </div>
                {ws.id === workspace.id && <Check className="h-3.5 w-3.5 text-brand" />}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Navigation */}
      <nav aria-label="Main navigation" className="flex-1 overflow-y-auto px-3 py-4">
        <div className="mb-1.5 flex items-center justify-between px-2">
          <span className="text-[10px] font-semibold uppercase tracking-[0.06em] text-subtle-foreground">
            Workspace
          </span>
          <span
            className={cn(
              'inline-flex items-center rounded border px-1.5 py-0.5 text-[10px] font-semibold leading-none',
              ROLE_PILL_STYLES[activeRole],
            )}
          >
            {roleMeta.shortLabel}
          </span>
        </div>

        <ul className="space-y-0.5">
          {coreNav.map((item) => {
            const Icon = item.icon
            const count = openAttentionCount(item.module)
            const isActive =
              location.pathname === item.to ||
              (item.to !== '/dashboard' && location.pathname.startsWith(`${item.to}/`))
            return (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  onClick={onNavigate}
                  className={cn(
                    'group flex items-center justify-between gap-2.5 rounded-[var(--radius-md)] px-2.5 py-2 text-[13px] font-medium transition-colors duration-100',
                    isActive
                      ? 'bg-brand-soft text-brand'
                      : 'text-muted-foreground hover:bg-surface-muted hover:text-foreground',
                  )}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <Icon
                      className={cn(
                        'h-4 w-4 shrink-0',
                        isActive ? 'text-brand' : 'text-subtle-foreground group-hover:text-foreground',
                      )}
                    />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {count > 0 && item.module !== 'dashboard' && (
                    <span
                      className={cn(
                        'tabular-nums inline-flex h-5 min-w-[20px] items-center justify-center rounded-full px-1.5 text-[11px] font-medium',
                        isActive
                          ? 'bg-brand/15 text-brand'
                          : 'bg-surface-muted text-muted-foreground',
                      )}
                    >
                      {count}
                    </span>
                  )}
                </NavLink>
              </li>
            )
          })}
        </ul>

        {/* Quick link to signature client meeting prep if accessible */}
        {canAccessModule(activeRole, 'clients') && (
          <div className="mt-5">
            <span className="mb-1.5 block px-2 text-[10px] font-semibold uppercase tracking-[0.06em] text-subtle-foreground">
              Upcoming Call
            </span>
            <NavLink
              to="/clients/cli-acme/meeting-prep"
              onClick={onNavigate}
              className={({ isActive }) =>
                cn(
                  'block rounded-[var(--radius-md)] border p-2.5 transition-colors',
                  isActive
                    ? 'border-brand-border bg-brand-soft'
                    : 'border-border bg-background/60 hover:border-border-strong hover:bg-surface-hover',
                )
              }
            >
              <div className="flex items-center justify-between gap-2">
                <span className="truncate text-[12px] font-semibold text-foreground">
                  Acme Corporation
                </span>
                <span className="shrink-0 rounded-full bg-warning-soft px-1.5 py-0.5 text-[10px] font-semibold text-warning">
                  In 10m
                </span>
              </div>
              <p className="mt-0.5 truncate text-[11px] text-muted-foreground">
                Open meeting preparation
              </p>
            </NavLink>
          </div>
        )}

        <div className="mt-5">
          <span className="mb-1.5 block px-2 text-[10px] font-semibold uppercase tracking-[0.06em] text-subtle-foreground">
            System
          </span>
          <ul className="space-y-0.5">
            {systemNav.map((item) => {
              const Icon = item.icon
              const isActive = location.pathname === item.to
              return (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    onClick={onNavigate}
                    className={cn(
                      'group flex items-center gap-2.5 rounded-[var(--radius-md)] px-2.5 py-2 text-[13px] font-medium transition-colors duration-100',
                      isActive
                        ? 'bg-brand-soft text-brand'
                        : 'text-muted-foreground hover:bg-surface-muted hover:text-foreground',
                    )}
                  >
                    <Icon
                      className={cn(
                        'h-4 w-4 shrink-0',
                        isActive ? 'text-brand' : 'text-subtle-foreground group-hover:text-foreground',
                      )}
                    />
                    <span className="truncate">{item.label}</span>
                  </NavLink>
                </li>
              )
            })}
          </ul>
        </div>
      </nav>

      {/* Role switcher & user profile */}
      <div className="border-t border-border p-3">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className="flex w-full items-center gap-2.5 rounded-[var(--radius-md)] p-1.5 text-left transition-colors hover:bg-surface-muted cursor-pointer"
              aria-label="Switch workspace role and profile"
            >
              <UserAvatar name={roleMeta.userName} color={roleMeta.avatarColor} size="md" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-[13px] font-semibold leading-4 text-foreground">
                  {roleMeta.userName}
                </p>
                <p className="mt-0.5 flex items-center gap-1 truncate text-[11px] leading-3 text-muted-foreground">
                  <ShieldCheck className="h-3 w-3 text-brand" />
                  {roleMeta.label}
                </p>
              </div>
              <ChevronsUpDown className="h-3.5 w-3.5 shrink-0 text-subtle-foreground" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent side="top" align="start" className="w-[240px]">
            <DropdownMenuLabel>Switch Demo Role</DropdownMenuLabel>
            <DropdownMenuRadioGroup value={activeRole} onValueChange={handleRoleSwitch}>
              {ROLE_ORDER.map((roleKey) => {
                const meta = ROLE_CONFIG[roleKey]
                const count = meta.allowedModules.filter(
                  (m) => m !== 'dashboard' && m !== 'settings' && m !== 'design-system',
                ).length
                return (
                  <DropdownMenuRadioItem key={roleKey} value={roleKey} className="items-start py-2">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-medium text-foreground">{meta.shortLabel}</span>
                        <span className="text-[10px] text-subtle-foreground">
                          {count} {count === 1 ? 'module' : 'modules'}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[11px] leading-3.5 text-muted-foreground">
                        {meta.userName}
                      </p>
                    </div>
                  </DropdownMenuRadioItem>
                )
              })}
            </DropdownMenuRadioGroup>
            <DropdownMenuSeparator />
            <div className="px-2.5 py-1.5 text-[11px] leading-4 text-subtle-foreground">
              Sidebar items and route guards update immediately to match the selected role.
            </div>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  )
}
