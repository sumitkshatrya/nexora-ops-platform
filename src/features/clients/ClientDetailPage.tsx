import { useMemo } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  CalendarClock,
  FolderKanban,
  Mail,
  MapPin,
  Phone,
  Receipt,
  Briefcase,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { StatusTag } from '@/components/shared/StatusTag'
import { UserAvatar } from '@/components/shared/UserAvatar'
import { EmptyState } from '@/components/shared/EmptyState'
import { getTeamMember } from '@/data/mock/team'
import { formatCurrency, formatShortDate } from '@/lib/format'
import { useNexoraStore } from '@/store/useNexoraStore'

export function ClientDetailPage() {
  const { clientId } = useParams<{ clientId: string }>()
  const navigate = useNavigate()
  const clients = useNexoraStore((s) => s.clients)
  const projects = useNexoraStore((s) => s.projects)
  const invoices = useNexoraStore((s) => s.invoices)
  const deals = useNexoraStore((s) => s.deals)

  const client = useMemo(
    () => clients.find((c) => c.id === clientId),
    [clients, clientId],
  )
  if (!client) {
    return (
      <div className="mx-auto max-w-xl py-12">
        <EmptyState
          icon={Briefcase}
          title="Client not found"
          description="This client profile does not exist in your current workspace."
          actionLabel="Back to Clients"
          onAction={() => navigate('/clients')}
        />
      </div>
    )
  }
  const owner = getTeamMember(client.accountManagerId)
  const clientProjects = projects.filter((p) => p.clientId === client.id)
  const clientInvoices = invoices.filter((i) => i.clientId === client.id)
  const clientDeals = deals.filter((d) => d.clientId === client.id)

  return (
    <div className="space-y-6 animate-fade-in">
      <button
        type="button"
        onClick={() => navigate('/clients')}
        className="inline-flex items-center gap-1.5 text-[12px] font-medium text-muted-foreground hover:text-foreground cursor-pointer"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Clients
      </button>

      <Card className="p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="flex items-start gap-4">
            <UserAvatar
              name={client.name}
              color={client.logoColor}
              size="lg"
              rounded="md"
              className="h-14 w-14 text-[18px]"
            />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-[24px] font-semibold tracking-[-0.02em] text-foreground">
                  {client.name}
                </h1>
                <StatusTag status={client.status} size="sm" />
                <StatusTag status={client.health} size="sm" />
              </div>
              <p className="mt-1 text-[13px] text-muted-foreground">{client.summaryNote}</p>
              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[12px] text-muted-foreground">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5" /> {client.location}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Mail className="h-3.5 w-3.5" /> {client.email}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Phone className="h-3.5 w-3.5" /> {client.phone}
                </span>
              </div>
            </div>
          </div>

          <Button
            variant="primary"
            onClick={() => navigate(`/clients/${client.id}/meeting-prep`)}
            className="shrink-0"
          >
            <CalendarClock className="h-4 w-4" />
            Prepare for call
          </Button>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3 border-t border-border pt-5 sm:grid-cols-4">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.04em] text-subtle-foreground">
              Contract Value
            </p>
            <p className="mt-1 tabular-nums text-[18px] font-semibold text-foreground">
              {formatCurrency(client.contractValue)}
            </p>
          </div>
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.04em] text-subtle-foreground">
              Account Owner
            </p>
            <p className="mt-1 text-[14px] font-semibold text-foreground">{owner?.name ?? 'Team'}</p>
          </div>
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.04em] text-subtle-foreground">
              Client Since
            </p>
            <p className="mt-1 text-[14px] font-semibold text-foreground">
              {formatShortDate(client.clientSince)}
            </p>
          </div>
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.04em] text-subtle-foreground">
              Renewal Date
            </p>
            <p className="mt-1 text-[14px] font-semibold text-foreground">
              {formatShortDate(client.renewalDate)}
            </p>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <FolderKanban className="h-4 w-4 text-brand" />
              <CardTitle>Projects ({clientProjects.length})</CardTitle>
            </div>
            <CardDescription>Active and completed deliveries</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {clientProjects.map((p) => (
              <div key={p.id} className="rounded-[var(--radius-md)] border border-border p-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="truncate text-[13px] font-semibold text-foreground">{p.name}</p>
                  <StatusTag status={p.status} size="sm" />
                </div>
                <div className="mt-2 flex items-center gap-2">
                  <Progress value={p.progress} />
                  <span className="tabular-nums text-[11px] text-muted-foreground">{p.progress}%</span>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <Receipt className="h-4 w-4 text-success" />
              <CardTitle>Invoices ({clientInvoices.length})</CardTitle>
            </div>
            <CardDescription>Billing history and due status</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {clientInvoices.map((inv) => (
              <div key={inv.id} className="flex items-center justify-between rounded-[var(--radius-md)] border border-border p-3">
                <div>
                  <p className="text-[13px] font-semibold text-foreground">{inv.number}</p>
                  <p className="text-[11px] text-subtle-foreground">Due {formatShortDate(inv.dueDate)}</p>
                </div>
                <div className="text-right">
                  <p className="tabular-nums text-[13px] font-semibold text-foreground">
                    {formatCurrency(inv.amount)}
                  </p>
                  <StatusTag status={inv.status} size="sm" showDot={false} />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <Briefcase className="h-4 w-4 text-info" />
              <CardTitle>Opportunities ({clientDeals.length})</CardTitle>
            </div>
            <CardDescription>Active upsells and renewals</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {clientDeals.map((d) => (
              <div key={d.id} className="rounded-[var(--radius-md)] border border-border p-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="truncate text-[13px] font-semibold text-foreground">{d.title}</p>
                  <StatusTag status={d.stage} size="sm" />
                </div>
                <p className="mt-1 tabular-nums text-[13px] font-semibold text-foreground">
                  {formatCurrency(d.value)}
                </p>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
