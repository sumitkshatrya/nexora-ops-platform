import { useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import type { ColumnDef } from '@tanstack/react-table'
import {
  AlertCircle,
  Check,
  CheckCircle2,
  FolderKanban,
  Plus,
  Search,
  Trash2,
  Wallet,
  ExternalLink,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Progress } from '@/components/ui/progress'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { DataTable } from '@/components/data-display/DataTable'
import { KpiCard } from '@/components/shared/KpiCard'
import { PageHeader } from '@/components/shared/PageHeader'
import { StatusTag } from '@/components/shared/StatusTag'
import { UserAvatar } from '@/components/shared/UserAvatar'
import { ConfirmDialog } from '@/components/shared/ConfirmDialog'
import { QuickCreateModal } from '@/components/layout/QuickCreateModal'
import { getTeamMember } from '@/data/mock/team'
import { formatCurrency, formatShortDate } from '@/lib/format'
import { cn } from '@/lib/utils'
import { useNexoraStore } from '@/store/useNexoraStore'
import { useToast } from '@/app/providers/ToastProvider'
import type { ProjectRecord, ProjectStatus } from '@/types'

export function ProjectsPage() {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const { toast } = useToast()

  const projects = useNexoraStore((s) => s.projects)
  const clients = useNexoraStore((s) => s.clients)
  const updateProjectStatus = useNexoraStore((s) => s.updateProjectStatus)
  const toggleProjectMilestone = useNexoraStore((s) => s.toggleProjectMilestone)
  const deleteProject = useNexoraStore((s) => s.deleteProject)

  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | ProjectStatus>('all')
  const [createOpen, setCreateOpen] = useState(false)
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false)

  const selectedId = searchParams.get('project')
  const selectedProject = useMemo(
    () => projects.find((p) => p.id === selectedId) ?? null,
    [projects, selectedId],
  )

  const filteredProjects = useMemo(() => {
    const q = query.trim().toLowerCase()
    return projects.filter((p) => {
      if (statusFilter !== 'all' && p.status !== statusFilter) return false
      if (!q) return true
      const clientName = clients.find((c) => c.id === p.clientId)?.name.toLowerCase() ?? ''
      return (
        p.name.toLowerCase().includes(q) ||
        p.code.toLowerCase().includes(q) ||
        clientName.includes(q)
      )
    })
  }, [projects, clients, query, statusFilter])

  const stats = useMemo(() => {
    const active = projects.filter((p) => p.status !== 'Completed' && p.status !== 'Cancelled').length
    const completed = projects.filter((p) => p.status === 'Completed').length
    const overdue = projects.filter((p) => p.status === 'Overdue').length
    const totalBudget = projects.reduce((s, p) => s + p.budget, 0)
    return { active, completed, overdue, totalBudget }
  }, [projects])

  const columns = useMemo<ColumnDef<ProjectRecord, unknown>[]>(
    () => [
      {
        accessorKey: 'name',
        header: 'Project',
        cell: ({ row }) => {
          const p = row.original
          const client = clients.find((c) => c.id === p.clientId)
          return (
            <div className="min-w-[220px]">
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-semibold text-subtle-foreground">{p.code}</span>
                <span className="font-semibold text-foreground">{p.name}</span>
              </div>
              <p className="mt-0.5 text-[12px] text-muted-foreground">{client?.name}</p>
            </div>
          )
        },
      },
      {
        accessorKey: 'status',
        header: 'Status',
        cell: ({ row }) => <StatusTag status={row.original.status} size="sm" />,
      },
      {
        accessorKey: 'progress',
        header: 'Progress',
        cell: ({ row }) => (
          <div className="flex w-32 items-center gap-2.5">
            <Progress
              value={row.original.progress}
              indicatorClassName={row.original.status === 'Overdue' ? 'bg-danger' : 'bg-brand'}
            />
            <span className="tabular-nums text-[12px] font-medium text-foreground">
              {row.original.progress}%
            </span>
          </div>
        ),
      },
      {
        id: 'owner',
        header: 'Owner',
        cell: ({ row }) => {
          const owner = getTeamMember(row.original.managerId)
          return (
            <div className="flex items-center gap-2 whitespace-nowrap">
              <UserAvatar name={owner?.name ?? 'Team'} color={owner?.avatarColor} size="xs" />
              <span className="text-foreground">{owner?.name}</span>
            </div>
          )
        },
      },
      {
        accessorKey: 'deadline',
        header: 'Deadline',
        cell: ({ row }) => (
          <span
            className={cn(
              'whitespace-nowrap',
              row.original.status === 'Overdue' ? 'font-medium text-danger' : 'text-muted-foreground',
            )}
          >
            {formatShortDate(row.original.deadline)}
          </span>
        ),
      },
      {
        accessorKey: 'budget',
        header: 'Budget',
        cell: ({ row }) => (
          <div className="text-right whitespace-nowrap">
            <p className="tabular-nums font-semibold text-foreground">
              {formatCurrency(row.original.budget)}
            </p>
            <p className="tabular-nums text-[11px] text-subtle-foreground">
              {formatCurrency(row.original.spent)} spent
            </p>
          </div>
        ),
      },
    ],
    [clients],
  )

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Projects"
        description="Track active deliveries, milestone progress, budgets, and team ownership."
        actions={
          <Button variant="primary" onClick={() => setCreateOpen(true)}>
            <Plus className="h-4 w-4" />
            New project
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard label="Active Projects" value={stats.active} icon={FolderKanban} iconTone="brand" />
        <KpiCard label="Completed" value={stats.completed} icon={CheckCircle2} iconTone="success" />
        <KpiCard
          label="Overdue"
          value={stats.overdue}
          delta={stats.overdue > 0 ? 'Needs attention' : 'On track'}
          deltaTone={stats.overdue > 0 ? 'negative' : 'positive'}
          icon={AlertCircle}
          iconTone={stats.overdue > 0 ? 'danger' : 'success'}
        />
        <KpiCard label="Total Budget" value={formatCurrency(stats.totalBudget, true)} icon={Wallet} iconTone="info" />
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Input
          leadingIcon={<Search className="h-4 w-4" />}
          placeholder="Search project name, code, or client..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          containerClassName="sm:max-w-xs"
        />
        <div className="flex flex-wrap items-center gap-1.5">
          {(['all', 'Active', 'In Progress', 'Pending', 'Overdue', 'Completed'] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={cn(
                'rounded-full border px-3 py-1 text-[12px] font-medium transition-colors cursor-pointer',
                statusFilter === st
                  ? 'border-brand bg-brand text-white'
                  : 'border-border bg-surface text-muted-foreground hover:border-border-strong hover:text-foreground',
              )}
            >
              {st === 'all' ? 'All' : st}
            </button>
          ))}
        </div>
      </div>

      <DataTable
        data={filteredProjects}
        columns={columns}
        getRowId={(r) => r.id}
        selectedRowId={selectedId ?? undefined}
        onRowClick={(p) => setSearchParams({ project: p.id })}
      />

      {/* Project Detail Drawer */}
      <Sheet
        open={Boolean(selectedProject)}
        onOpenChange={(open) => {
          if (!open) setSearchParams({})
        }}
      >
        <SheetContent className="overflow-y-auto">
          {selectedProject && (
            <>
              <SheetHeader>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-subtle-foreground">
                    {selectedProject.code}
                  </span>
                  <StatusTag status={selectedProject.status} size="sm" />
                </div>
                <SheetTitle>{selectedProject.name}</SheetTitle>
                <SheetDescription>{selectedProject.description}</SheetDescription>
              </SheetHeader>

              <div className="flex-1 space-y-5 p-6">
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-[var(--radius-md)] border border-border bg-background/60 p-3">
                    <p className="text-[11px] text-subtle-foreground">Client</p>
                    <p className="mt-0.5 text-[13px] font-semibold text-foreground">
                      {clients.find((c) => c.id === selectedProject.clientId)?.name}
                    </p>
                  </div>
                  <div className="rounded-[var(--radius-md)] border border-border bg-background/60 p-3">
                    <p className="text-[11px] text-subtle-foreground">Deadline</p>
                    <p className="mt-0.5 text-[13px] font-semibold text-foreground">
                      {formatShortDate(selectedProject.deadline)}
                    </p>
                  </div>
                  <div className="rounded-[var(--radius-md)] border border-border bg-background/60 p-3">
                    <p className="text-[11px] text-subtle-foreground">Budget</p>
                    <p className="mt-0.5 tabular-nums text-[13px] font-semibold text-foreground">
                      {formatCurrency(selectedProject.budget)}
                    </p>
                  </div>
                  <div className="rounded-[var(--radius-md)] border border-border bg-background/60 p-3">
                    <p className="text-[11px] text-subtle-foreground">Spent</p>
                    <p className="mt-0.5 tabular-nums text-[13px] font-semibold text-foreground">
                      {formatCurrency(selectedProject.spent)}
                    </p>
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-[12px] font-semibold text-foreground">
                    Update Project Status
                  </label>
                  <Select
                    value={selectedProject.status}
                    onValueChange={(v) => {
                      updateProjectStatus(selectedProject.id, v as ProjectStatus)
                      toast({
                        title: 'Status updated',
                        description: `${selectedProject.name} moved to ${v}.`,
                        variant: 'success',
                      })
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {(['Active', 'In Progress', 'Pending', 'Completed', 'Overdue', 'Cancelled'] as const).map(
                        (st) => (
                          <SelectItem key={st} value={st}>
                            {st}
                          </SelectItem>
                        ),
                      )}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between text-[12px]">
                    <span className="font-semibold text-foreground">Overall Progress</span>
                    <span className="tabular-nums font-medium text-muted-foreground">
                      {selectedProject.progress}%
                    </span>
                  </div>
                  <Progress
                    value={selectedProject.progress}
                    className="h-2.5"
                    indicatorClassName={selectedProject.status === 'Overdue' ? 'bg-danger' : 'bg-brand'}
                  />
                </div>

                <div>
                  <h3 className="mb-2 text-[12px] font-semibold uppercase tracking-[0.05em] text-subtle-foreground">
                    Milestones (Click to toggle)
                  </h3>
                  <ul className="space-y-2">
                    {selectedProject.milestones.map((m) => (
                      <li key={m.id}>
                        <button
                          type="button"
                          onClick={() => {
                            toggleProjectMilestone(selectedProject.id, m.id)
                            toast({
                              title: m.completed ? 'Milestone reopened' : 'Milestone completed',
                              description: m.title,
                              variant: 'success',
                            })
                          }}
                          className="flex w-full items-center gap-3 rounded-[var(--radius-md)] border border-border bg-surface p-3 text-left transition-colors hover:border-border-strong cursor-pointer"
                        >
                          <span
                            className={cn(
                              'flex h-5 w-5 shrink-0 items-center justify-center rounded-full border',
                              m.completed
                                ? 'border-success bg-success text-white'
                                : 'border-border-strong bg-background',
                            )}
                          >
                            {m.completed && <Check className="h-3 w-3" />}
                          </span>
                          <div className="min-w-0 flex-1">
                            <p
                              className={cn(
                                'text-[13px] font-medium text-foreground',
                                m.completed && 'line-through text-muted-foreground',
                              )}
                            >
                              {m.title}
                            </p>
                            <p className="text-[11px] text-subtle-foreground">
                              Target: {formatShortDate(m.dueDate)}
                            </p>
                          </div>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex flex-col gap-2 pt-2">
                  <Button
                    variant="soft"
                    className="w-full"
                    onClick={() => {
                      navigate(`/clients/${selectedProject.clientId}/meeting-prep`)
                    }}
                  >
                    Open client meeting prep
                    <ExternalLink className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    variant="outline"
                    className="w-full text-danger hover:bg-danger-soft hover:border-danger-border"
                    onClick={() => setConfirmDeleteOpen(true)}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete project
                  </Button>
                </div>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>

      <ConfirmDialog
        open={confirmDeleteOpen}
        onOpenChange={setConfirmDeleteOpen}
        title={`Delete ${selectedProject?.name ?? 'project'}?`}
        description="This removes the project and its linked attention items from your local workspace."
        confirmLabel="Delete project"
        destructive
        onConfirm={() => {
          if (selectedProject) {
            deleteProject(selectedProject.id)
            setSearchParams({})
            toast({ title: 'Project deleted', description: selectedProject.name, variant: 'info' })
          }
        }}
      />

      <QuickCreateModal open={createOpen} onOpenChange={setCreateOpen} />
    </div>
  )
}
