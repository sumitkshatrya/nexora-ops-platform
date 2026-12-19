import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Briefcase,
  Building2,
  FolderKanban,
  Receipt,
  Search,
  Users,
  ArrowRight,
} from 'lucide-react'
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { canAccessModule } from '@/lib/permissions'
import { formatCurrency } from '@/lib/format'
import { useNexoraStore } from '@/store/useNexoraStore'

interface SearchResult {
  id: string
  label: string
  subtitle: string
  route: string
  group: string
  icon: typeof Building2
}

export function GlobalSearchModal({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const [query, setQuery] = useState('')
  const navigate = useNavigate()

  const activeRole = useNexoraStore((s) => s.activeRole)
  const clients = useNexoraStore((s) => s.clients)
  const projects = useNexoraStore((s) => s.projects)
  const invoices = useNexoraStore((s) => s.invoices)
  const deals = useNexoraStore((s) => s.deals)
  const candidates = useNexoraStore((s) => s.candidates)

  const results = useMemo<SearchResult[]>(() => {
    const q = query.trim().toLowerCase()
    const items: SearchResult[] = []

    if (canAccessModule(activeRole, 'clients')) {
      clients.forEach((c) => {
        if (
          !q ||
          c.name.toLowerCase().includes(q) ||
          c.primaryContact.toLowerCase().includes(q) ||
          c.industry.toLowerCase().includes(q)
        ) {
          items.push({
            id: c.id,
            label: c.name,
            subtitle: `${c.primaryContact} · Meeting Prep available`,
            route: `/clients/${c.id}/meeting-prep`,
            group: 'Clients',
            icon: Building2,
          })
        }
      })
    }

    if (canAccessModule(activeRole, 'projects')) {
      projects.forEach((p) => {
        if (!q || p.name.toLowerCase().includes(q) || p.code.toLowerCase().includes(q)) {
          items.push({
            id: p.id,
            label: p.name,
            subtitle: `${p.code} · ${p.status} · ${p.progress}%`,
            route: `/projects?project=${p.id}`,
            group: 'Projects',
            icon: FolderKanban,
          })
        }
      })
    }

    if (canAccessModule(activeRole, 'finance')) {
      invoices.forEach((inv) => {
        if (
          !q ||
          inv.number.toLowerCase().includes(q) ||
          inv.description.toLowerCase().includes(q)
        ) {
          items.push({
            id: inv.id,
            label: inv.number,
            subtitle: `${formatCurrency(inv.amount)} · ${inv.status}`,
            route: '/finance',
            group: 'Finance',
            icon: Receipt,
          })
        }
      })
    }

    if (canAccessModule(activeRole, 'sales')) {
      deals.forEach((d) => {
        if (!q || d.title.toLowerCase().includes(q)) {
          items.push({
            id: d.id,
            label: d.title,
            subtitle: `${formatCurrency(d.value)} · ${d.stage}`,
            route: '/sales',
            group: 'Sales',
            icon: Briefcase,
          })
        }
      })
    }

    if (canAccessModule(activeRole, 'hiring')) {
      candidates.forEach((c) => {
        if (!q || c.name.toLowerCase().includes(q) || c.nextStep.toLowerCase().includes(q)) {
          items.push({
            id: c.id,
            label: c.name,
            subtitle: `${c.stage} · ${c.nextStep}`,
            route: '/hiring',
            group: 'Hiring',
            icon: Users,
          })
        }
      })
    }

    return items.slice(0, 12)
  }, [query, activeRole, clients, projects, invoices, deals, candidates])

  const handleSelect = (route: string) => {
    navigate(route)
    onOpenChange(false)
    setQuery('')
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl gap-0 p-0 overflow-hidden">
        <DialogTitle className="sr-only">Global Search</DialogTitle>
        <div className="flex items-center gap-2.5 border-b border-border px-4 py-3">
          <Search className="h-4 w-4 shrink-0 text-subtle-foreground" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search clients, projects, invoices, deals, candidates..."
            className="w-full bg-transparent text-[14px] text-foreground placeholder:text-subtle-foreground focus:outline-none"
          />
        </div>
        <div className="max-h-80 overflow-y-auto p-2">
          {results.length === 0 ? (
            <div className="py-10 text-center text-[13px] text-muted-foreground">
              No matching records found for your current role.
            </div>
          ) : (
            <ul className="space-y-0.5">
              {results.map((item) => {
                const Icon = item.icon
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => handleSelect(item.route)}
                      className="flex w-full items-center gap-3 rounded-[var(--radius-md)] px-3 py-2 text-left transition-colors hover:bg-surface-muted cursor-pointer"
                    >
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[var(--radius-sm)] border border-border bg-background text-muted-foreground">
                        <Icon className="h-4 w-4" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[13px] font-medium text-foreground">
                          {item.label}
                        </p>
                        <p className="truncate text-[12px] text-muted-foreground">
                          {item.group} · {item.subtitle}
                        </p>
                      </div>
                      <ArrowRight className="h-3.5 w-3.5 shrink-0 text-subtle-foreground" />
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
        </div>
        <div className="flex items-center justify-between border-t border-border bg-surface-muted/50 px-4 py-2 text-[11px] text-subtle-foreground">
          <span>Results filtered to your active role permissions</span>
          <span>Esc to close</span>
        </div>
      </DialogContent>
    </Dialog>
  )
}
