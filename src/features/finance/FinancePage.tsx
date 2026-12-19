import { useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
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
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  DollarSign,
  Plus,
  Search,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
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
import { StatusTag } from '@/components/shared/StatusTag'
import { REVENUE_HISTORY } from '@/data/seed'
import { formatCurrency, formatShortDate } from '@/lib/format'
import { cn } from '@/lib/utils'
import { useNexoraStore } from '@/store/useNexoraStore'
import { useToast } from '@/app/providers/ToastProvider'
import type { InvoiceRecord, InvoiceStatus } from '@/types'

const invoiceSchema = z.object({
  clientId: z.string().min(1, 'Select a client'),
  projectId: z.string().min(1, 'Select a project'),
  description: z.string().min(4, 'Add a clear line item description'),
  amount: z.number().min(100, 'Amount must be at least $100'),
  dueDate: z.string().min(1, 'Select due date'),
  paymentMethod: z.string().min(1),
})

type InvoiceForm = z.infer<typeof invoiceSchema>

export function FinancePage() {
  const { toast } = useToast()
  const invoices = useNexoraStore((s) => s.invoices)
  const clients = useNexoraStore((s) => s.clients)
  const projects = useNexoraStore((s) => s.projects)
  const addInvoice = useNexoraStore((s) => s.addInvoice)
  const updateInvoiceStatus = useNexoraStore((s) => s.updateInvoiceStatus)

  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | InvoiceStatus>('all')
  const [createOpen, setCreateOpen] = useState(false)

  const form = useForm<InvoiceForm>({
    resolver: zodResolver(invoiceSchema),
    defaultValues: {
      clientId: clients[0]?.id ?? 'cli-acme',
      projectId: projects[0]?.id ?? 'prj-acme-web',
      description: '',
      amount: 18500,
      dueDate: '2027-01-18',
      paymentMethod: 'ACH Transfer',
    },
  })

  const totals = useMemo(() => {
    const paid = invoices.filter((i) => i.status === 'Paid').reduce((s, i) => s + i.amount, 0)
    const pending = invoices.filter((i) => i.status === 'Pending').reduce((s, i) => s + i.amount, 0)
    const overdue = invoices.filter((i) => i.status === 'Overdue').reduce((s, i) => s + i.amount, 0)
    const total = invoices.reduce((s, i) => s + i.amount, 0)
    return { paid, pending, overdue, total }
  }, [invoices])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return invoices.filter((inv) => {
      if (statusFilter !== 'all' && inv.status !== statusFilter) return false
      if (!q) return true
      const clientName = clients.find((c) => c.id === inv.clientId)?.name.toLowerCase() ?? ''
      return (
        inv.number.toLowerCase().includes(q) ||
        inv.description.toLowerCase().includes(q) ||
        clientName.includes(q)
      )
    })
  }, [invoices, clients, query, statusFilter])

  const columns = useMemo<ColumnDef<InvoiceRecord, unknown>[]>(
    () => [
      {
        accessorKey: 'number',
        header: 'Invoice',
        cell: ({ row }) => (
          <div>
            <p className="font-semibold text-foreground">{row.original.number}</p>
            <p className="text-[12px] text-muted-foreground">{row.original.description}</p>
          </div>
        ),
      },
      {
        id: 'client',
        header: 'Client & Project',
        cell: ({ row }) => {
          const client = clients.find((c) => c.id === row.original.clientId)
          const project = projects.find((p) => p.id === row.original.projectId)
          return (
            <div className="whitespace-nowrap">
              <p className="font-medium text-foreground">{client?.name}</p>
              <p className="text-[11px] text-subtle-foreground">{project?.code ?? '—'}</p>
            </div>
          )
        },
      },
      {
        accessorKey: 'dueDate',
        header: 'Due Date',
        cell: ({ row }) => (
          <span
            className={cn(
              'whitespace-nowrap',
              row.original.status === 'Overdue' ? 'font-medium text-danger' : 'text-muted-foreground',
            )}
          >
            {formatShortDate(row.original.dueDate)}
          </span>
        ),
      },
      {
        accessorKey: 'amount',
        header: 'Amount',
        cell: ({ row }) => (
          <span className="tabular-nums font-semibold text-foreground">
            {formatCurrency(row.original.amount)}
          </span>
        ),
      },
      {
        accessorKey: 'status',
        header: 'Status',
        cell: ({ row }) => <StatusTag status={row.original.status} size="sm" />,
      },
      {
        id: 'actions',
        header: '',
        enableSorting: false,
        cell: ({ row }) => (
          <div className="flex justify-end">
            {row.original.status !== 'Paid' ? (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  updateInvoiceStatus(row.original.id, 'Paid')
                  toast({
                    title: `${row.original.number} marked Paid`,
                    description: `${formatCurrency(row.original.amount)} recorded.`,
                    variant: 'success',
                  })
                }}
              >
                Mark paid
              </Button>
            ) : (
              <span className="text-[12px] text-subtle-foreground">Reconciled</span>
            )}
          </div>
        ),
      },
    ],
    [clients, projects, updateInvoiceStatus, toast],
  )

  const watchedClientId = form.watch('clientId')
  const clientScopedProjects = useMemo(
    () => projects.filter((p) => p.clientId === watchedClientId),
    [projects, watchedClientId],
  )

  const handleCreate = (values: InvoiceForm) => {
    const inv = addInvoice({
      ...values,
      issueDate: new Date().toISOString().slice(0, 10),
      status: 'Pending',
    })
    toast({
      title: `Invoice ${inv.number} created`,
      description: `${formatCurrency(inv.amount)} issued to client.`,
      variant: 'success',
    })
    form.reset()
    setCreateOpen(false)
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Finance"
        description="Monitor revenue, track outstanding and overdue balances, and issue client invoices."
        actions={
          <Button variant="primary" onClick={() => setCreateOpen(true)}>
            <Plus className="h-4 w-4" />
            Create invoice
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard label="Total Invoiced" value={formatCurrency(totals.total, true)} icon={DollarSign} iconTone="brand" />
        <KpiCard label="Paid Invoices" value={formatCurrency(totals.paid, true)} icon={CheckCircle2} iconTone="success" />
        <KpiCard label="Outstanding" value={formatCurrency(totals.pending, true)} icon={Clock} iconTone="warning" />
        <KpiCard
          label="Overdue"
          value={formatCurrency(totals.overdue, true)}
          delta={`${invoices.filter((i) => i.status === 'Overdue').length} invoices`}
          deltaTone="negative"
          icon={AlertCircle}
          iconTone="danger"
        />
      </div>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle>Monthly Revenue vs Invoiced</CardTitle>
          <CardDescription>Cash collection velocity across H2 2026</CardDescription>
        </CardHeader>
        <CardContent className="h-[220px] pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={REVENUE_HISTORY} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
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
                formatter={(v) => formatCurrency(Number(v))}
              />
              <Bar dataKey="invoiced" name="Invoiced" fill="var(--color-border-strong)" radius={[5, 5, 0, 0]} />
              <Bar dataKey="revenue" name="Collected" fill="var(--color-brand)" radius={[5, 5, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Input
          leadingIcon={<Search className="h-4 w-4" />}
          placeholder="Search invoice number, client, or description..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          containerClassName="sm:max-w-xs"
        />
        <div className="flex flex-wrap items-center gap-1.5">
          {(['all', 'Paid', 'Pending', 'Overdue'] as const).map((st) => (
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
              {st === 'all' ? 'All invoices' : st}
            </button>
          ))}
        </div>
      </div>

      <DataTable data={filtered} columns={columns} getRowId={(r) => r.id} />

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Create Invoice</DialogTitle>
            <DialogDescription>Issue a new invoice linked directly to a client and project.</DialogDescription>
          </DialogHeader>
          <form onSubmit={form.handleSubmit(handleCreate)} className="space-y-3.5">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-[12px] font-medium text-foreground">Client</label>
                <Select
                  value={watchedClientId}
                  onValueChange={(v) => {
                    form.setValue('clientId', v)
                    const firstMatch = projects.find((p) => p.clientId === v)
                    if (firstMatch) form.setValue('projectId', firstMatch.id)
                  }}
                >
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {clients.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="mb-1 block text-[12px] font-medium text-foreground">Project</label>
                <Select value={form.watch('projectId')} onValueChange={(v) => form.setValue('projectId', v)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {clientScopedProjects.map((p) => (
                      <SelectItem key={p.id} value={p.id}>
                        {p.code} · {p.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div>
              <label className="mb-1 block text-[12px] font-medium text-foreground">Description</label>
              <Input
                placeholder="e.g. Q1 Delivery Milestone 2"
                error={form.formState.errors.description?.message}
                {...form.register('description')}
              />
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-[12px] font-medium text-foreground">Amount (USD)</label>
                <Input
                  type="number"
                  error={form.formState.errors.amount?.message}
                  {...form.register('amount', { valueAsNumber: true })}
                />
              </div>
              <div>
                <label className="mb-1 block text-[12px] font-medium text-foreground">Due Date</label>
                <Input type="date" {...form.register('dueDate')} />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setCreateOpen(false)}>Cancel</Button>
              <Button type="submit" variant="primary">Issue invoice</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
