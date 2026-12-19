import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  Bell,
  ChevronRight,
  Menu,
  Moon,
  Plus,
  Search,
  ShieldCheck,
  Sun,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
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
import { useTheme } from '@/app/providers/ThemeProvider'
import { useToast } from '@/app/providers/ToastProvider'
import { WORKSPACES } from '@/data/seed'
import { ROLE_CONFIG, ROLE_ORDER } from '@/lib/permissions'
import { cn } from '@/lib/utils'
import { useNexoraStore } from '@/store/useNexoraStore'
import type { RoleKey } from '@/types'

interface TopHeaderProps {
  onOpenMobileMenu: () => void
  onOpenSearch: () => void
  onOpenQuickCreate: () => void
}

function useBreadcrumbs(): { label: string; to?: string }[] {
  const location = useLocation()
  const clients = useNexoraStore((s) => s.clients)
  const segments = location.pathname.split('/').filter(Boolean)

  if (segments.length === 0 || segments[0] === 'dashboard') {
    return [{ label: 'Overview' }]
  }

  const labelMap: Record<string, string> = {
    projects: 'Projects',
    clients: 'Clients',
    finance: 'Finance',
    hiring: 'Hiring',
    sales: 'Sales',
    'design-system': 'Design System',
    settings: 'Settings',
    'meeting-prep': 'Meeting Prep',
  }

  const crumbs: { label: string; to?: string }[] = []
  segments.forEach((seg, idx) => {
    const path = '/' + segments.slice(0, idx + 1).join('/')
    const isLast = idx === segments.length - 1
    const clientMatch = clients.find((c) => c.id === seg)
    const label = clientMatch ? clientMatch.name : labelMap[seg] ?? seg
    crumbs.push({ label, to: isLast ? undefined : path })
  })
  return crumbs
}

export function TopHeader({ onOpenMobileMenu, onOpenSearch, onOpenQuickCreate }: TopHeaderProps) {
  const navigate = useNavigate()
  const { theme, toggleTheme } = useTheme()
  const { toast } = useToast()
  const breadcrumbs = useBreadcrumbs()

  const activeWorkspaceId = useNexoraStore((s) => s.activeWorkspaceId)
  const activeRole = useNexoraStore((s) => s.activeRole)
  const setActiveRole = useNexoraStore((s) => s.setActiveRole)
  const notifications = useNexoraStore((s) => s.notifications)
  const markNotificationRead = useNexoraStore((s) => s.markNotificationRead)
  const markAllNotificationsRead = useNexoraStore((s) => s.markAllNotificationsRead)

  const workspace = WORKSPACES.find((w) => w.id === activeWorkspaceId) ?? WORKSPACES[0]
  const roleMeta = ROLE_CONFIG[activeRole]
  const unreadCount = notifications.filter((n) => !n.read).length

  const handleRoleChange = (next: string) => {
    const role = next as RoleKey
    setActiveRole(role)
    toast({
      title: `Active role: ${ROLE_CONFIG[role].label}`,
      description: `Now viewing workspace as ${ROLE_CONFIG[role].userName}.`,
      variant: 'info',
    })
  }

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-border bg-surface/95 px-4 backdrop-blur supports-[backdrop-filter]:bg-surface/85 lg:px-6">
      {/* Left: mobile menu + breadcrumbs */}
      <div className="flex min-w-0 items-center gap-2.5">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="inline-flex h-8 w-8 items-center justify-center rounded-[var(--radius-md)] border border-border text-muted-foreground hover:bg-surface-muted hover:text-foreground lg:hidden"
        >
          <Menu className="h-4 w-4" />
        </button>

        <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1.5 text-[13px]">
          <span className="hidden text-subtle-foreground sm:inline">{workspace.name}</span>
          <ChevronRight className="hidden h-3.5 w-3.5 shrink-0 text-subtle-foreground sm:inline" />
          {breadcrumbs.map((crumb, idx) => (
            <span key={`${crumb.label}-${idx}`} className="flex min-w-0 items-center gap-1.5">
              {idx > 0 && <ChevronRight className="h-3.5 w-3.5 shrink-0 text-subtle-foreground" />}
              {crumb.to ? (
                <Link
                  to={crumb.to}
                  className="truncate text-muted-foreground transition-colors hover:text-foreground"
                >
                  {crumb.label}
                </Link>
              ) : (
                <span className="truncate font-semibold text-foreground">{crumb.label}</span>
              )}
            </span>
          ))}
        </nav>
      </div>

      {/* Right: search + quick create + theme + notifications + role/avatar */}
      <div className="flex shrink-0 items-center gap-2">
        <button
          type="button"
          onClick={onOpenSearch}
          className="hidden h-8 w-52 items-center justify-between rounded-[var(--radius-md)] border border-border bg-background/80 px-2.5 text-[12px] text-subtle-foreground transition-colors hover:border-border-strong hover:text-foreground md:flex cursor-pointer"
          aria-label="Open global search"
        >
          <span className="flex items-center gap-2">
            <Search className="h-3.5 w-3.5" />
            <span>Search workspace...</span>
          </span>
          <kbd className="rounded border border-border bg-surface px-1.5 py-0.5 text-[10px] font-medium text-subtle-foreground">
            ⌘K
          </kbd>
        </button>

        <Button
          variant="ghost"
          size="icon-sm"
          onClick={onOpenSearch}
          aria-label="Search"
          className="md:hidden"
        >
          <Search className="h-4 w-4" />
        </Button>

        <Button
          variant="primary"
          size="sm"
          onClick={onOpenQuickCreate}
          className="hidden sm:inline-flex"
        >
          <Plus className="h-3.5 w-3.5" />
          Quick create
        </Button>
        <Button
          variant="primary"
          size="icon-sm"
          onClick={onOpenQuickCreate}
          aria-label="Quick create"
          className="sm:hidden"
        >
          <Plus className="h-4 w-4" />
        </Button>

        <Button
          variant="ghost"
          size="icon-sm"
          onClick={toggleTheme}
          aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
        >
          {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </Button>

        {/* Notifications */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              aria-label="Open notifications"
              className="relative inline-flex h-8 w-8 items-center justify-center rounded-[var(--radius-md)] text-muted-foreground transition-colors hover:bg-surface-muted hover:text-foreground cursor-pointer"
            >
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="absolute right-1 top-1 flex h-2 w-2 rounded-full bg-danger ring-2 ring-surface" />
              )}
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-[320px] p-0">
            <div className="flex items-center justify-between border-b border-border px-3.5 py-2.5">
              <div className="flex items-center gap-2">
                <span className="text-[13px] font-semibold text-foreground">Notifications</span>
                {unreadCount > 0 && (
                  <span className="rounded-full bg-brand-soft px-1.5 py-0.5 text-[10px] font-semibold text-brand">
                    {unreadCount} new
                  </span>
                )}
              </div>
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={markAllNotificationsRead}
                  className="text-[11px] font-medium text-brand hover:underline cursor-pointer"
                >
                  Mark all read
                </button>
              )}
            </div>
            <div className="max-h-72 divide-y divide-border overflow-y-auto">
              {notifications.map((notif) => (
                <DropdownMenuItem
                  key={notif.id}
                  onSelect={() => {
                    markNotificationRead(notif.id)
                    navigate(notif.route)
                  }}
                  className={cn(
                    'flex-col items-start gap-0.5 rounded-none px-3.5 py-2.5',
                    !notif.read && 'bg-brand-soft/35',
                  )}
                >
                  <div className="flex w-full items-center justify-between gap-2">
                    <span className="text-[12px] font-semibold text-foreground">{notif.title}</span>
                    <span className="shrink-0 text-[10px] text-subtle-foreground">
                      {notif.timestampLabel}
                    </span>
                  </div>
                  <p className="text-[12px] leading-4 text-muted-foreground">{notif.description}</p>
                </DropdownMenuItem>
              ))}
            </div>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Role & Avatar switcher */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              aria-label="Account and role menu"
              className="flex items-center gap-2 rounded-full border border-border bg-surface p-0.5 pr-2 transition-colors hover:border-border-strong cursor-pointer"
            >
              <UserAvatar name={roleMeta.userName} color={roleMeta.avatarColor} size="sm" />
              <span className="hidden text-[12px] font-medium text-foreground lg:inline">
                {roleMeta.shortLabel}
              </span>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-[235px]">
            <div className="px-2.5 py-2">
              <p className="text-[13px] font-semibold text-foreground">{roleMeta.userName}</p>
              <p className="text-[11px] text-muted-foreground">{roleMeta.userEmail}</p>
            </div>
            <DropdownMenuSeparator />
            <DropdownMenuLabel className="flex items-center gap-1.5">
              <ShieldCheck className="h-3 w-3 text-brand" />
              Active Workspace Role
            </DropdownMenuLabel>
            <DropdownMenuRadioGroup value={activeRole} onValueChange={handleRoleChange}>
              {ROLE_ORDER.map((r) => (
                <DropdownMenuRadioItem key={r} value={r}>
                  {ROLE_CONFIG[r].label}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={() => navigate('/settings')}>
              Workspace settings
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}
