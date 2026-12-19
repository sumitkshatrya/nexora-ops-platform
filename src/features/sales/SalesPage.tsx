import { useMemo, useState } from 'react'
import type { ColumnDef } from '@tanstack/react-table'
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { Briefcase, CheckCircle2, Plus, Search, TrendingUp, XCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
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
import { UserAvatar } from '@/components/shared/UserAvatar'
import { getTeamMember } from '@/data/mock/team'
import { formatCurrency, formatShortDate } from '@/lib/format'
import { useNexoraStore } from '@/store/useNexoraStore'
import { useToast } from '@/app/providers/ToastProvider'
import type { DealRecord, DealStage } from '@/types'

const DEAL_STAGES: DealStage[] = ['Discovery', 'Qualification', 'Proposal', 'Negotiation', 'Won', 'Lost']

export function SalesPage() {
  const { toast } = useToast()
  const deals = useNexoraStore((s) => s.deals)
  const clients = useNexoraStore((s) => s.clients)
  const updateDealStage = useNexoraStore((s) => s.updateDealStage)
  const addDeal = useNexoraStore((s) => s.addDeal)

  const [query, setQuery] = useState('')
  const [addOpen, setAddOpen] = useState(false)
  const [title, setTitle] = useState('')
  const [clientId, setClientId] = useState(clients[0]?.id ?? 'cli-acme')
  const [value, setValue] = useState('55000')
  const [stage, setStage] = useState<DealStage>('Discovery')
  const [dealError, setDealError] = useState('')

  const metrics = useMemo(() => {
    const open = deals.filter((d) => d.stage !== 'Won' && d.stage !== 'Lost')
    const pipeline = open.reduce((s, d) => s + d.value, 0)
    const won = deals.filter((d) => d.stage === 'Won').reduce((s, d) => s + d.value, 0)
    const lost = deals.filter((d) => d.stage === 'Lost').reduce((s, d) => s + d.value, 0)
    return { pipeline, won, lost, openCount: open.length }
  }, [deals])

  const funnelData = useMemo(
    () =>
      (['Discovery', 'Qualification', 'Proposal', 'Negotiation', 'Won'] as const).map((st) => ({
        stage: st,
        value: Math.round(deals.filter((d) => d.stage === st).reduce((s, d) => s + d.value, 0) / 1000),
      })),
    [deals],
  )

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return deals.filter((d) => {
      if (!q) return true
      const cName = clients.find((c) => c.id === d.clientId)?.name.toLowerCase() ?? ''
      return d.title.toLowerCase().includes(q) || cName.includes(q)
    })
  }, [deals, clients, query])

  const columns = useMemo<ColumnDef<DealRecord, unknown>[]>(
    () => [
      {
        accessorKey: 'title',
        header: 'Opportunity',
        cell: ({ row }) => {
          const client = clients.find((c) => c.id === row.original.clientId)
          return (
            <div className="min-w-[230px]">
              <p className="font-semibold text-foreground">{row.original.title}</p>
              <p className="text-[12px] text-muted-foreground">
                {client?.name} · {row.original.type}
              </p>
            </div>
          )
        },
      },
      {
        accessorKey: 'stage',
        header: 'Stage',
        cell: ({ row }) => (
          <Select
            value={row.original.stage}
            onValueChange={(v) => {
              updateDealStage(row.original.id, v as DealStage)
              toast({
                title: 'Deal stage updated',
                description: `${row.original.title} → ${v}`,
                variant: 'success',
              })
            }}
          >
            <SelectTrigger className="h-8 w-[132px] text-[12px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {DEAL_STAGES.map((st) => (
                <SelectItem key={st} value={st}>
                  {st}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        ),
      },
      {
        accessorKey: 'value',
        header: 'Value',
        cell: ({ row }) => (
          <div className="whitespace-nowrap">
            <p className="tabular-nums font-semibold text-foreground">
              {formatCurrency(row.original.value)}
            </p>
            <p className="text-[11px] text-subtle-foreground">{row.original.probability}% win prob.</p>
          </div>
        ),
      },
      {
        id: 'owner',
        header: 'Owner',
        cell: ({ row }) => {
          const owner = getTeamMember(row.original.ownerId)
          return (
            <div className="flex items-center gap-2 whitespace-nowrap">
              <UserAvatar name={owner?.name ?? 'Sales'} color={owner?.avatarColor} size="xs" />
              <span>{owner?.name}</span>
            </div>
          )
        },
      },
      {
        accessorKey: 'expectedClose',
        header: 'Expected Close',
        cell: ({ row }) => (
          <span className="whitespace-nowrap text-muted-foreground">
            {formatShortDate(row.original.expectedClose)}
          </span>
        ),
      },
    ],
    [clients, updateDealStage, toast],
  )

  const handleAdd = () => {
    if (title.trim().length < 3) {
      setDealError('Please enter an opportunity title (at least 3 characters).')
      return
    }
    setDealError('')
    addDeal({
      title: title.trim(),
      clientId,
      ownerId: 'tm-daniel',
      value: Number(value) || 55000,
      stage,
      probability: stage === 'Won' ? 100 : stage === 'Proposal' ? 65 : 35,
      type: 'Expansion',
      expectedClose: '2027-02-28',
      notes: 'Created from Sales pipeline view.',
    })
    toast({ title: 'Opportunity added', description: title.trim(), variant: 'success' })
    setTitle('')
    setAddOpen(false)
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Sales"
        description="Track active opportunities, expansion renewals, and weighted revenue forecast."
        actions={
          <Button variant="primary" onClick={() => setAddOpen(true)}>
            <Plus className="h-4 w-4" />
            New opportunity
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard label="Pipeline Value" value={formatCurrency(metrics.pipeline, true)} delta="+18.4%" deltaTone="positive" icon={TrendingUp} iconTone="brand" />
        <KpiCard label="Active Deals" value={metrics.openCount} icon={Briefcase} iconTone="info" />
        <KpiCard label="Won Deals" value={formatCurrency(metrics.won, true)} icon={CheckCircle2} iconTone="success" />
        <KpiCard label="Lost Deals" value={formatCurrency(metrics.lost, true)} icon={XCircle} iconTone="danger" />
      </div>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle>Pipeline Funnel by Stage</CardTitle>
          <CardDescription>Total deal value in thousands ($k)</CardDescription>
        </CardHeader>
        <CardContent className="h-[220px] pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={funnelData} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
              <XAxis dataKey="stage" tick={{ fontSize: 12, fill: 'var(--color-text-secondary)' }} axisLine={false} tickLine={false} />
              <YAxis tickFormatter={(v) => `$${v}k`} tick={{ fontSize: 12, fill: 'var(--color-text-secondary)' }} axisLine={false} tickLine={false} />
              <RechartsTooltip
                contentStyle={{
                  backgroundColor: 'var(--color-surface)',
                  border: '1px solid var(--color-border)',
                  borderRadius: '8px',
                  fontSize: '12px',
                  color: 'var(--color-text)',
                }}
                formatter={(v) => [`$${v}k`, 'Value']}
              />
              <Bar dataKey="value" fill="var(--color-brand)" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Input
        leadingIcon={<Search className="h-4 w-4" />}
        placeholder="Search opportunity or client..."
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        containerClassName="sm:max-w-xs"
      />

      <DataTable data={filtered} columns={columns} getRowId={(r) => r.id} />

      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>New Opportunity</DialogTitle>
            <DialogDescription>Add an upsell, renewal, or expansion deal to the pipeline.</DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div>
              <label htmlFor="deal-title" className="mb-1 block text-[12px] font-medium text-foreground">Opportunity Title</label>
              <Input
                id="deal-title"
                value={title}
                error={dealError || undefined}
                onChange={(e) => { setTitle(e.target.value); if (dealError) setDealError('') }}
                placeholder="e.g. Q2 Analytics Add-on"
              />
            </div>
            <div>
              <label className="mb-1 block text-[12px] font-medium text-foreground">Client</label>
              <Select value={clientId} onValueChange={setClientId}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {clients.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-[12px] font-medium text-foreground">Value ($)</label>
                <Input type="number" value={value} onChange={(e) => setValue(e.target.value)} />
              </div>
              <div>
                <label className="mb-1 block text-[12px] font-medium text-foreground">Stage</label>
                <Select value={stage} onValueChange={(v) => setStage(v as DealStage)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {DEAL_STAGES.map((st) => <SelectItem key={st} value={st}>{st}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAddOpen(false)}>Cancel</Button>
            <Button variant="primary" onClick={handleAdd}>Create deal</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
