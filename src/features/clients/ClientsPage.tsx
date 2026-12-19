import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import type { ColumnDef } from '@tanstack/react-table'
import { CalendarClock, Search, Plus, Building2, TrendingUp, AlertTriangle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { DataTable } from '@/components/data-display/DataTable'
import { KpiCard } from '@/components/shared/KpiCard'
import { PageHeader } from '@/components/shared/PageHeader'
import { StatusTag } from '@/components/shared/StatusTag'
import { UserAvatar } from '@/components/shared/UserAvatar'
import { getTeamMember } from '@/data/mock/team'
import { formatCurrency, formatRelativeDate } from '@/lib/format'
import { cn } from '@/lib/utils'
import { useNexoraStore } from '@/store/useNexoraStore'
import { useToast } from '@/app/providers/ToastProvider'
import type { ClientRecord } from '@/types'

export function ClientsPage() {
  const navigate = useNavigate()
  const { toast } = useToast()
  const clients = useNexoraStore((s) => s.clients)
  const addClient = useNexoraStore((s) => s.addClient)

  const [query, setQuery] = useState('')
  const [healthFilter, setHealthFilter] = useState<'all' | 'Healthy' | 'Needs Attention' | 'At Risk'>('all')
  const [addOpen, setAddOpen] = useState(false)
  const [newName, setNewName] = useState('')
  const [newIndustry, setNewIndustry] = useState('')
  const [newContact, setNewContact] = useState('')
  const [newEmail, setNewEmail] = useState('')
  const [newValue, setNewValue] = useState('75000')
  const [clientError, setClientError] = useState('')

  const filteredClients = useMemo(() => {
    const q = query.trim().toLowerCase()
    return clients.filter((c) => {
      if (healthFilter !== 'all' && c.health !== healthFilter) return false
      if (!q) return true
      return (
        c.name.toLowerCase().includes(q) ||
        c.primaryContact.toLowerCase().includes(q) ||
        c.industry.toLowerCase().includes(q)
      )
    })
  }, [clients, query, healthFilter])

  const totalLtv = useMemo(() => clients.reduce((s, c) => s + c.contractValue, 0), [clients])
  const healthyCount = useMemo(() => clients.filter((c) => c.health === 'Healthy').length, [clients])
  const attentionCount = useMemo(
    () => clients.filter((c) => c.health !== 'Healthy').length,
    [clients],
  )

  const columns = useMemo<ColumnDef<ClientRecord, unknown>[]>(
    () => [
      {
        accessorKey: 'name',
        header: 'Company',
        cell: ({ row }) => {
          const client = row.original
          return (
            <div className="flex items-center gap-3 min-w-[200px]">
              <UserAvatar name={client.name} color={client.logoColor} size="md" rounded="md" />
              <div className="min-w-0">
                <p className="truncate font-semibold text-foreground">{client.name}</p>
                <p className="truncate text-[12px] text-muted-foreground">{client.industry}</p>
              </div>
            </div>
          )
        },
      },
      {
        accessorKey: 'primaryContact',
        header: 'Primary Contact',
        cell: ({ row }) => (
          <div>
            <p className="font-medium text-foreground">{row.original.primaryContact}</p>
            <p className="text-[12px] text-muted-foreground">{row.original.contactTitle}</p>
          </div>
        ),
      },
      {
        id: 'owner',
        header: 'Account Owner',
        cell: ({ row }) => {
          const owner = getTeamMember(row.original.accountManagerId)
          return (
            <div className="flex items-center gap-2 whitespace-nowrap">
              <UserAvatar name={owner?.name ?? 'Team'} color={owner?.avatarColor} size="xs" />
              <span className="text-foreground">{owner?.name ?? 'Unassigned'}</span>
            </div>
          )
        },
      },
      {
        accessorKey: 'health',
        header: 'Account Health',
        cell: ({ row }) => <StatusTag status={row.original.health} size="sm" />,
      },
      {
        accessorKey: 'contractValue',
        header: 'Lifetime Value',
        cell: ({ row }) => (
          <span className="tabular-nums font-semibold text-foreground">
            {formatCurrency(row.original.contractValue)}
          </span>
        ),
      },
      {
        accessorKey: 'lastInteraction',
        header: 'Last Interaction',
        cell: ({ row }) => (
          <div className="whitespace-nowrap">
            <p className="text-foreground">{formatRelativeDate(row.original.lastInteraction)}</p>
            <p className="text-[11px] text-subtle-foreground">
              Via {row.original.lastInteractionChannel}
            </p>
          </div>
        ),
      },
      {
        id: 'actions',
        header: '',
        enableSorting: false,
        cell: ({ row }) => (
          <div className="flex items-center justify-end gap-2">
            <Button
              variant="soft"
              size="sm"
              onClick={(e) => {
                e.stopPropagation()
                navigate(`/clients/${row.original.id}/meeting-prep`)
              }}
            >
              <CalendarClock className="h-3.5 w-3.5" />
              Prepare for call
            </Button>
          </div>
        ),
      },
    ],
    [navigate],
  )

  const handleAddClient = () => {
    if (!newName.trim() || !newContact.trim() || !newEmail.includes('@')) {
      setClientError('Company name, primary contact, and a valid email address are required.')
      return
    }
    setClientError('')
    const colors = ['#4F46E5', '#0EA5E9', '#16A34A', '#D97706', '#EC4899', '#7C3AED']
    addClient({
      name: newName.trim(),
      shortCode: newName.trim().slice(0, 2).toUpperCase(),
      industry: newIndustry.trim() || 'Technology Services',
      website: 'https://example.com',
      location: 'Remote, US',
      logoColor: colors[clients.length % colors.length],
      primaryContact: newContact.trim(),
      contactTitle: 'Executive Sponsor',
      email: newEmail.trim(),
      phone: '+1 (555) 010-0199',
      accountManagerId: 'tm-maya',
      clientSince: new Date().toISOString().slice(0, 10),
      status: 'Active',
      health: 'Healthy',
      contractValue: Number(newValue) || 75000,
      renewalDate: '2027-12-19',
      lastInteractionChannel: 'Email',
      nextMeeting: '2026-12-28T15:00:00Z',
      nextMeetingTitle: 'Onboarding Kickoff Call',
      tags: ['New'],
      summaryNote: 'Newly onboarded client account.',
    })
    toast({
      title: 'Client added',
      description: `${newName.trim()} is ready in your directory.`,
      variant: 'success',
    })
    setNewName('')
    setNewIndustry('')
    setNewContact('')
    setNewEmail('')
    setNewValue('75000')
    setAddOpen(false)
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Clients"
        description="Manage accounts, monitor relationship health, and jump straight into call preparation."
        actions={
          <Button variant="primary" onClick={() => setAddOpen(true)}>
            <Plus className="h-4 w-4" />
            Add client
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <KpiCard label="Total Clients" value={clients.length} icon={Building2} iconTone="brand" />
        <KpiCard
          label="Total Lifetime Value"
          value={formatCurrency(totalLtv, true)}
          delta="+14.2%"
          deltaTone="positive"
          helper="YoY expansion"
          icon={TrendingUp}
          iconTone="success"
        />
        <KpiCard
          label="Health Check"
          value={`${healthyCount} healthy`}
          delta={`${attentionCount} need attention`}
          deltaTone={attentionCount > 0 ? 'negative' : 'positive'}
          icon={AlertTriangle}
          iconTone="warning"
        />
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Input
          leadingIcon={<Search className="h-4 w-4" />}
          placeholder="Search company, contact, or industry..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          containerClassName="sm:max-w-xs"
        />
        <div className="flex flex-wrap items-center gap-1.5">
          {(['all', 'Healthy', 'Needs Attention', 'At Risk'] as const).map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setHealthFilter(status)}
              className={cn(
                'rounded-full border px-3 py-1 text-[12px] font-medium transition-colors cursor-pointer',
                healthFilter === status
                  ? 'border-brand bg-brand text-white'
                  : 'border-border bg-surface text-muted-foreground hover:border-border-strong hover:text-foreground',
              )}
            >
              {status === 'all' ? 'All health' : status}
            </button>
          ))}
        </div>
      </div>

      <DataTable
        data={filteredClients}
        columns={columns}
        getRowId={(r) => r.id}
        onRowClick={(client) => navigate(`/clients/${client.id}`)}
      />

      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Add Client Account</DialogTitle>
            <DialogDescription>Create a new client profile connected to your workspace.</DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div>
              <label className="mb-1 block text-[12px] font-medium text-foreground">Company Name</label>
              <Input value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="e.g. Horizon Cloud" />
            </div>
            <div>
              <label className="mb-1 block text-[12px] font-medium text-foreground">Industry</label>
              <Input value={newIndustry} onChange={(e) => setNewIndustry(e.target.value)} placeholder="e.g. SaaS Infrastructure" />
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-[12px] font-medium text-foreground">Primary Contact</label>
                <Input value={newContact} onChange={(e) => setNewContact(e.target.value)} placeholder="Jane Doe" />
              </div>
              <div>
                <label className="mb-1 block text-[12px] font-medium text-foreground">Contract Value ($)</label>
                <Input type="number" value={newValue} onChange={(e) => setNewValue(e.target.value)} />
              </div>
            </div>
            <div>
              <label htmlFor="new-client-email" className="mb-1 block text-[12px] font-medium text-foreground">Email</label>
              <Input
                id="new-client-email"
                type="email"
                value={newEmail}
                error={clientError || undefined}
                onChange={(e) => { setNewEmail(e.target.value); if (clientError) setClientError('') }}
                placeholder="jane@horizoncloud.com"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAddOpen(false)}>Cancel</Button>
            <Button variant="primary" onClick={handleAddClient}>Create client</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
