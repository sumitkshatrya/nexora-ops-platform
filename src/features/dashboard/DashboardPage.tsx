import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  XAxis,
  YAxis,
} from 'recharts'
import {
  AlertCircle,
  ArrowRight,
  Briefcase,
  Building2,
  CalendarClock,
  Check,
  CheckCircle2,
  Clock,
  FolderKanban,
  Receipt,
  RotateCcw,
  Users,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { KpiCard } from '@/components/shared/KpiCard'
import { ModuleBadge } from '@/components/shared/ModuleBadge'
import { StatusTag } from '@/components/shared/StatusTag'
import { EmptyState } from '@/components/shared/EmptyState'
import { PageHeader } from '@/components/shared/PageHeader'
import { REVENUE_HISTORY } from '@/data/seed'
import { formatCurrency, formatDateNoYear, formatDueLabel } from '@/lib/format'
import { ROLE_CONFIG, canAccessModule } from '@/lib/permissions'
import { cn } from '@/lib/utils'
import { useNexoraStore } from '@/store/useNexoraStore'
import { useToast } from '@/app/providers/ToastProvider'

type AttentionFilter = 'all' | 'us' | 'client' | 'overdue'

export function DashboardPage() {
  const navigate = useNavigate()
  const { toast } = useToast()
  const [filter, setFilter] = useState<AttentionFilter>('all')
  const [showCompleted, setShowCompleted] = useState(false)

  const activeRole = useNexoraStore((s) => s.activeRole)
  const projects = useNexoraStore((s) => s.projects)
  const clients = useNexoraStore((s) => s.clients)
  const invoices = useNexoraStore((s) => s.invoices)
  const positions = useNexoraStore((s) => s.positions)
  const candidates = useNexoraStore((s) => s.candidates)
  const deals = useNexoraStore((s) => s.deals)
  const attentionItems = useNexoraStore((s) => s.attentionItems)
  const activities = useNexoraStore((s) => s.activities)
  const toggleAttentionComplete = useNexoraStore((s) => s.toggleAttentionComplete)
  const snoozeAttentionItem = useNexoraStore((s) => s.snoozeAttentionItem)

  const roleMeta = ROLE_CONFIG[activeRole]
  const firstName = roleMeta.userName.split(' ')[0]

  const metrics = useMemo(() => {
    const activeProjects = projects.filter(
      (p) => p.status !== 'Completed' && p.status !== 'Cancelled',
    ).length
    const activeClients = clients.filter((c) => c.status !== 'Cancelled').length
    const outstandingAmount = invoices
      .filter((i) => i.status === 'Pending' || i.status === 'Overdue')
      .reduce((sum, i) => sum + i.amount, 0)
    const overdueCount = invoices.filter((i) => i.status === 'Overdue').length
    const openPositions = positions.filter(
      (p) => p.status === 'Active' || p.status === 'Pending',
    ).length
    const pipelineValue = deals
      .filter((d) => d.stage !== 'Won' && d.stage !== 'Lost')
      .reduce((sum, d) => sum + d.value, 0)
    return { activeProjects, activeClients, outstandingAmount, overdueCount, openPositions, pipelineValue }
  }, [projects, clients, invoices, positions, deals])

  const accessibleAttention = useMemo(
    () => attentionItems.filter((item) => canAccessModule(activeRole, item.module)),
    [attentionItems, activeRole],
  )

  const filterCounts = useMemo(() => {
    const open = accessibleAttention.filter((i) => !i.completed)
    return {
      all: open.length,
      us: open.filter((i) => i.waitingOn === 'us').length,
      client: open.filter((i) => i.waitingOn === 'client').length,
      overdue: open.filter((i) => i.isOverdue).length,
    }
  }, [accessibleAttention])

  const filteredAttention = useMemo(() => {
    return accessibleAttention.filter((item) => {
      if (!showCompleted && item.completed) return false
      if (filter === 'us') return item.waitingOn === 'us'
      if (filter === 'client') return item.waitingOn === 'client'
      if (filter === 'overdue') return item.isOverdue
      return true
    })
  }, [accessibleAttention, filter, showCompleted])

  const salesByStage = useMemo(() => {
    const stages = ['Discovery', 'Qualification', 'Proposal', 'Negotiation'] as const
    return stages.map((stage) => ({
      stage,
      value: deals.filter((d) => d.stage === stage).reduce((s, d) => s + d.value, 0) / 1000,
    }))
  }, [deals])

  const hiringSummary = useMemo(() => {
    const stages = ['Applied', 'Screening', 'Interview', 'Offer', 'Hired'] as const
    return stages.map((stage) => ({
      stage,
      count: candidates.filter((c) => c.stage === stage).length,
    }))
  }, [candidates])

  const upcomingDeadlines = useMemo(
    () =>
      [...projects]
        .filter((p) => p.status !== 'Completed' && p.status !== 'Cancelled')
        .sort((a, b) => a.deadline.localeCompare(b.deadline))
        .slice(0, 4),
    [projects],
  )

  const recentActivity = useMemo(
    () => activities.filter((a) => canAccessModule(activeRole, a.module)).slice(0, 5),
    [activities, activeRole],
  )

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title={`Good morning, ${firstName}.`}
        description="Here's what's happening across your workspace today."
        actions={
          canAccessModule(activeRole, 'clients') ? (
            <Button
              variant="outline"
              onClick={() => navigate('/clients/cli-acme/meeting-prep')}
            >
              <CalendarClock className="h-4 w-4 text-brand" />
              Acme call in 10 min
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          ) : undefined
        }
      />

      {/* Top KPI Cards */}
      <section aria-label="Key metrics" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <KpiCard
          label="Active Projects"
          value={metrics.activeProjects}
          delta="+1"
          deltaTone="positive"
          helper="vs last month"
          icon={FolderKanban}
          iconTone="brand"
          onClick={canAccessModule(activeRole, 'projects') ? () => navigate('/projects') : undefined}
        />
        <KpiCard
          label="Active Clients"
          value={metrics.activeClients}
          delta="2 need review"
          deltaTone="neutral"
          icon={Building2}
          iconTone="info"
          onClick={canAccessModule(activeRole, 'clients') ? () => navigate('/clients') : undefined}
        />
        <KpiCard
          label="Outstanding Invoices"
          value={formatCurrency(metrics.outstandingAmount, true)}
          delta={`${metrics.overdueCount} overdue`}
          deltaTone={metrics.overdueCount > 0 ? 'negative' : 'positive'}
          icon={Receipt}
          iconTone={metrics.overdueCount > 0 ? 'danger' : 'success'}
          onClick={canAccessModule(activeRole, 'finance') ? () => navigate('/finance') : undefined}
        />
        <KpiCard
          label="Open Positions"
          value={metrics.openPositions}
          delta="3 awaiting feedback"
          deltaTone="neutral"
          icon={Users}
          iconTone="warning"
          onClick={canAccessModule(activeRole, 'hiring') ? () => navigate('/hiring') : undefined}
        />
        <KpiCard
          label="Pipeline Value"
          value={formatCurrency(metrics.pipelineValue, true)}
          delta="+18.4%"
          deltaTone="positive"
          helper="vs Q3"
          icon={Briefcase}
          iconTone="success"
          onClick={canAccessModule(activeRole, 'sales') ? () => navigate('/sales') : undefined}
        />
      </section>

      {/* Main focal section: Needs Your Attention + Upcoming Deadlines */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <Card className="xl:col-span-8">
          <CardHeader className="flex flex-col gap-3 border-b border-border pb-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex items-center gap-2">
                <CardTitle className="text-[16px]">Needs Your Attention</CardTitle>
                <span className="tabular-nums rounded-full bg-brand-soft px-2 py-0.5 text-[11px] font-semibold text-brand">
                  {filterCounts.all} open
                </span>
              </div>
              <CardDescription className="mt-0.5">
                Unified action feed across your accessible modules, prioritized for today.
              </CardDescription>
            </div>
            <button
              type="button"
              onClick={() => setShowCompleted((v) => !v)}
              className="self-start text-[12px] font-medium text-muted-foreground transition-colors hover:text-foreground sm:self-auto cursor-pointer"
            >
              {showCompleted ? 'Hide completed' : 'Show completed'}
            </button>
          </CardHeader>

          {/* Filter pills */}
          <div className="flex flex-wrap items-center gap-2 border-b border-border bg-surface-muted/40 px-5 py-2.5">
            {(
              [
                { id: 'all', label: 'All', count: filterCounts.all },
                { id: 'us', label: 'Waiting on us', count: filterCounts.us },
                { id: 'client', label: 'Waiting on client', count: filterCounts.client },
                { id: 'overdue', label: 'Overdue', count: filterCounts.overdue },
              ] as const
            ).map((f) => {
              const active = filter === f.id
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setFilter(f.id)}
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[12px] font-medium transition-colors cursor-pointer',
                    active
                      ? 'border-brand bg-brand text-white'
                      : 'border-border bg-surface text-muted-foreground hover:border-border-strong hover:text-foreground',
                  )}
                >
                  <span>{f.label}</span>
                  <span
                    className={cn(
                      'tabular-nums rounded-full px-1.5 text-[10px]',
                      active ? 'bg-white/20 text-white' : 'bg-surface-muted text-muted-foreground',
                    )}
                  >
                    {f.count}
                  </span>
                </button>
              )
            })}
          </div>

          <CardContent className="p-0">
            {filteredAttention.length === 0 ? (
              <div className="p-6">
                <EmptyState
                  compact
                  icon={CheckCircle2}
                  title="All caught up"
                  description="No items match this filter right now. Switch filters or show completed tasks to review history."
                  actionLabel={filter !== 'all' ? 'View all open items' : undefined}
                  onAction={filter !== 'all' ? () => setFilter('all') : undefined}
                />
              </div>
            ) : (
              <ul className="divide-y divide-border">
                {filteredAttention.map((item) => {
                  const due = formatDueLabel(item.dueDate)
                  return (
                    <li
                      key={item.id}
                      className={cn(
                        'flex flex-col gap-3 px-5 py-3.5 transition-colors hover:bg-surface-hover sm:flex-row sm:items-start sm:justify-between',
                        item.completed && 'opacity-60',
                      )}
                    >
                      <div className="flex min-w-0 flex-1 items-start gap-3">
                        <button
                          type="button"
                          onClick={() => {
                            toggleAttentionComplete(item.id)
                            toast({
                              title: item.completed ? 'Task reopened' : 'Task marked complete',
                              description: item.title,
                              variant: item.completed ? 'info' : 'success',
                            })
                          }}
                          aria-label={item.completed ? 'Reopen task' : 'Mark complete'}
                          className={cn(
                            'mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors cursor-pointer',
                            item.completed
                              ? 'border-success bg-success text-white'
                              : 'border-border-strong bg-surface hover:border-brand',
                          )}
                        >
                          {item.completed && <Check className="h-3 w-3" />}
                        </button>

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <ModuleBadge module={item.module} />
                            <span
                              className={cn(
                                'inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-medium',
                                item.waitingOn === 'client'
                                  ? 'border-warning-border bg-warning-soft text-warning'
                                  : 'border-info-border bg-info-soft text-info',
                              )}
                            >
                              {item.waitingOn === 'client' ? 'Waiting on client' : 'Waiting on us'}
                            </span>
                            <StatusTag status={item.priority} size="sm" showDot={false} />
                            {item.snoozedUntil && !item.completed && (
                              <span className="inline-flex items-center gap-1 rounded-full border border-border bg-surface-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
                                <Clock className="h-2.5 w-2.5" />
                                Snoozed: {item.snoozedUntil}
                              </span>
                            )}
                          </div>

                          <p
                            className={cn(
                              'mt-1.5 text-[14px] font-semibold leading-5 text-foreground',
                              item.completed && 'line-through',
                            )}
                          >
                            {item.title}
                          </p>
                          <p className="mt-0.5 text-[13px] leading-5 text-muted-foreground">
                            {item.description}
                          </p>
                          <div className="mt-1.5 flex flex-wrap items-center gap-3 text-[12px] text-subtle-foreground">
                            <span>{item.relatedPerson}</span>
                            <span
                              className={cn(
                                'inline-flex items-center gap-1 font-medium',
                                (item.isOverdue || due.isOverdue) && !item.completed && 'text-danger',
                              )}
                            >
                              {(item.isOverdue || due.isOverdue) && !item.completed && (
                                <AlertCircle className="h-3 w-3" />
                              )}
                              {due.label}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-1.5 pl-8 sm:pl-0">
                        {!item.completed && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              snoozeAttentionItem(item.id)
                              toast({
                                title: 'Snoozed until tomorrow',
                                description: item.title,
                                variant: 'info',
                              })
                            }}
                          >
                            <RotateCcw className="h-3 w-3" />
                            Snooze
                          </Button>
                        )}
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => navigate(item.relatedRoute)}
                        >
                          {item.actionLabel}
                        </Button>
                      </div>
                    </li>
                  )
                })}
              </ul>
            )}
          </CardContent>
        </Card>

        {/* Right column: Upcoming Deadlines + Recent Activity */}
        <div className="flex flex-col gap-5 xl:col-span-4">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle>Upcoming Deadlines</CardTitle>
                {canAccessModule(activeRole, 'projects') && (
                  <button
                    type="button"
                    onClick={() => navigate('/projects')}
                    className="text-[12px] font-medium text-brand hover:underline cursor-pointer"
                  >
                    View all
                  </button>
                )}
              </div>
              <CardDescription>Nearest active project milestones</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3.5">
              {upcomingDeadlines.map((project) => {
                const client = clients.find((c) => c.id === project.clientId)
                return (
                  <button
                    key={project.id}
                    type="button"
                    onClick={() => navigate(`/projects?project=${project.id}`)}
                    className="block w-full rounded-[var(--radius-md)] border border-border bg-background/50 p-3 text-left transition-colors hover:border-border-strong hover:bg-surface-hover cursor-pointer"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate text-[13px] font-semibold text-foreground">
                          {project.name}
                        </p>
                        <p className="mt-0.5 truncate text-[12px] text-muted-foreground">
                          {client?.name} · {project.nextMilestone}
                        </p>
                      </div>
                      <StatusTag status={project.status} size="sm" />
                    </div>
                    <div className="mt-2.5 flex items-center gap-2.5">
                      <Progress
                        value={project.progress}
                        indicatorClassName={project.status === 'Overdue' ? 'bg-danger' : 'bg-brand'}
                      />
                      <span className="tabular-nums shrink-0 text-[11px] font-medium text-muted-foreground">
                        {project.progress}%
                      </span>
                    </div>
                    <p className="mt-1.5 text-[11px] text-subtle-foreground">
                      Deadline: {formatDateNoYear(project.deadline)}
                    </p>
                  </button>
                )
              })}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle>Recent Activity</CardTitle>
              <CardDescription>Latest updates across your modules</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3">
                {recentActivity.map((event) => (
                  <li key={event.id} className="flex items-start gap-2.5 text-[13px]">
                    <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-brand" />
                    <div className="min-w-0 flex-1">
                      <p className="font-medium leading-4 text-foreground">{event.title}</p>
                      <p className="mt-0.5 line-clamp-1 text-[12px] text-muted-foreground">
                        {event.description}
                      </p>
                      <p className="mt-0.5 text-[11px] text-subtle-foreground">
                        {event.actorName} · {event.timestampLabel}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Business Overview Charts */}
      {(canAccessModule(activeRole, 'finance') ||
        canAccessModule(activeRole, 'sales') ||
        canAccessModule(activeRole, 'hiring')) && (
        <section aria-label="Business overview" className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {canAccessModule(activeRole, 'finance') && (
            <Card
              className={
                canAccessModule(activeRole, 'sales') || canAccessModule(activeRole, 'hiring')
                  ? 'lg:col-span-6'
                  : 'lg:col-span-12'
              }
            >
            <CardHeader className="pb-2">
              <CardTitle>Revenue Overview</CardTitle>
              <CardDescription>Collected revenue vs. invoiced amount (H2 2026)</CardDescription>
            </CardHeader>
            <CardContent className="h-[240px] pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={REVENUE_HISTORY} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                  <defs>
                    <linearGradient id="nexoraRevenue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="var(--color-brand)" stopOpacity={0.22} />
                      <stop offset="95%" stopColor="var(--color-brand)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
                  <XAxis dataKey="month" tick={{ fontSize: 12, fill: 'var(--color-text-secondary)' }} axisLine={false} tickLine={false} />
                  <YAxis tickFormatter={(v) => `$${v / 1000}k`} tick={{ fontSize: 12, fill: 'var(--color-text-secondary)' }} axisLine={false} tickLine={false} />
                  <RechartsTooltip
                    contentStyle={{
                      backgroundColor: 'var(--color-surface)',
                      border: '1px solid var(--color-border)',
                      borderRadius: '8px',
                      fontSize: '12px',
                      color: 'var(--color-text)',
                    }}
                    formatter={(val) => [formatCurrency(Number(val)), '']}
                  />
                  <Area
                    type="monotone"
                    dataKey="invoiced"
                    name="Invoiced"
                    stroke="var(--color-text-tertiary)"
                    strokeWidth={1.5}
                    strokeDasharray="4 3"
                    fill="none"
                  />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    name="Collected"
                    stroke="var(--color-brand)"
                    strokeWidth={2}
                    fill="url(#nexoraRevenue)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        )}

        {canAccessModule(activeRole, 'sales') && (
          <Card className="lg:col-span-3">
            <CardHeader className="pb-2">
              <CardTitle>Sales Pipeline</CardTitle>
              <CardDescription>Open value by stage ($k)</CardDescription>
            </CardHeader>
            <CardContent className="h-[240px] pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={salesByStage} margin={{ top: 8, right: 4, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
                  <XAxis
                    dataKey="stage"
                    tickFormatter={(s: string) => s.slice(0, 4)}
                    tick={{ fontSize: 11, fill: 'var(--color-text-secondary)' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis tick={{ fontSize: 11, fill: 'var(--color-text-secondary)' }} axisLine={false} tickLine={false} />
                  <RechartsTooltip
                    contentStyle={{
                      backgroundColor: 'var(--color-surface)',
                      border: '1px solid var(--color-border)',
                      borderRadius: '8px',
                      fontSize: '12px',
                      color: 'var(--color-text)',
                    }}
                    formatter={(v) => [`$${v}k`, 'Pipeline']}
                  />
                  <Bar dataKey="value" fill="var(--color-brand)" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        )}

        {canAccessModule(activeRole, 'hiring') && (
          <Card
            className={
              canAccessModule(activeRole, 'finance') || canAccessModule(activeRole, 'sales')
                ? 'lg:col-span-3'
                : 'lg:col-span-12'
            }
          >
            <CardHeader className="pb-2">
              <CardTitle>Hiring Progress</CardTitle>
              <CardDescription>{candidates.length} active & hired candidates</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 pt-2">
              {hiringSummary.map((row) => (
                <div key={row.stage} className="space-y-1">
                  <div className="flex items-center justify-between text-[12px]">
                    <span className="font-medium text-foreground">{row.stage}</span>
                    <span className="tabular-nums text-muted-foreground">{row.count}</span>
                  </div>
                  <Progress
                    value={candidates.length ? (row.count / Math.max(3, candidates.length)) * 100 : 0}
                    className="h-1.5"
                    indicatorClassName={row.stage === 'Offer' || row.stage === 'Hired' ? 'bg-success' : 'bg-brand'}
                  />
                </div>
              ))}
            </CardContent>
          </Card>
        )}
      </section>
      )}
    </div>
  )
}
