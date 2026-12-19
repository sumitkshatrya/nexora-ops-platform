import { useMemo, useState } from 'react'
import type { ColumnDef } from '@tanstack/react-table'
import { Briefcase, Calendar, CheckCircle2, Plus, Search, UserPlus, Users } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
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
import { StatusTag } from '@/components/shared/StatusTag'
import { UserAvatar } from '@/components/shared/UserAvatar'
import { formatShortDate } from '@/lib/format'
import { useNexoraStore } from '@/store/useNexoraStore'
import { useToast } from '@/app/providers/ToastProvider'
import type { CandidateRecord, CandidateStage } from '@/types'

const STAGES: CandidateStage[] = ['Applied', 'Screening', 'Interview', 'Offer', 'Hired', 'Rejected']

export function HiringPage() {
  const { toast } = useToast()
  const positions = useNexoraStore((s) => s.positions)
  const candidates = useNexoraStore((s) => s.candidates)
  const clients = useNexoraStore((s) => s.clients)
  const updateCandidateStage = useNexoraStore((s) => s.updateCandidateStage)
  const toggleCandidateFeedback = useNexoraStore((s) => s.toggleCandidateFeedback)
  const addCandidate = useNexoraStore((s) => s.addCandidate)

  const [query, setQuery] = useState('')
  const [selectedPosition, setSelectedPosition] = useState<string>('all')
  const [addOpen, setAddOpen] = useState(false)
  const [candName, setCandName] = useState('')
  const [candEmail, setCandEmail] = useState('')
  const [candPosId, setCandPosId] = useState(positions[0]?.id ?? 'pos-react')
  const [candSource, setCandSource] = useState('LinkedIn')
  const [candNextStep, setCandNextStep] = useState('Initial recruiter screen')
  const [candError, setCandError] = useState('')

  const stats = useMemo(
    () => ({
      openPositions: positions.filter((p) => p.status === 'Active' || p.status === 'Pending').length,
      totalCandidates: candidates.length,
      interviews: candidates.filter((c) => c.stage === 'Interview').length,
      offers: candidates.filter((c) => c.stage === 'Offer').length,
    }),
    [positions, candidates],
  )

  const filteredCandidates = useMemo(() => {
    const q = query.trim().toLowerCase()
    return candidates.filter((c) => {
      if (selectedPosition !== 'all' && c.positionId !== selectedPosition) return false
      if (!q) return true
      return c.name.toLowerCase().includes(q) || c.nextStep.toLowerCase().includes(q)
    })
  }, [candidates, selectedPosition, query])

  const columns = useMemo<ColumnDef<CandidateRecord, unknown>[]>(
    () => [
      {
        accessorKey: 'name',
        header: 'Candidate',
        cell: ({ row }) => (
          <div className="flex items-center gap-2.5 min-w-[180px]">
            <UserAvatar name={row.original.name} color="var(--color-brand)" size="sm" />
            <div>
              <p className="font-semibold text-foreground">{row.original.name}</p>
              <p className="text-[11px] text-subtle-foreground">{row.original.email}</p>
            </div>
          </div>
        ),
      },
      {
        id: 'position',
        header: 'Position',
        cell: ({ row }) => {
          const pos = positions.find((p) => p.id === row.original.positionId)
          return (
            <div>
              <p className="font-medium text-foreground">{pos?.title}</p>
              <p className="text-[11px] text-subtle-foreground">{row.original.source}</p>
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
              updateCandidateStage(row.original.id, v as CandidateStage)
              toast({
                title: 'Candidate stage updated',
                description: `${row.original.name} moved to ${v}.`,
                variant: 'success',
              })
            }}
          >
            <SelectTrigger className="h-8 w-[124px] text-[12px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {STAGES.map((st) => (
                <SelectItem key={st} value={st}>
                  {st}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        ),
      },
      {
        accessorKey: 'nextStep',
        header: 'Next Step',
        cell: ({ row }) => (
          <div className="max-w-[240px]">
            <p className="text-foreground">{row.original.nextStep}</p>
            <p className="text-[11px] text-subtle-foreground">
              Applied {formatShortDate(row.original.appliedDate)}
            </p>
          </div>
        ),
      },
      {
        id: 'feedback',
        header: 'Feedback',
        cell: ({ row }) =>
          row.original.needsFeedback ? (
            <Button
              variant="soft"
              size="sm"
              onClick={() => {
                toggleCandidateFeedback(row.original.id)
                toast({
                  title: 'Feedback submitted',
                  description: `Scorecard marked complete for ${row.original.name}.`,
                  variant: 'success',
                })
              }}
            >
              Submit feedback
            </Button>
          ) : (
            <span className="inline-flex items-center gap-1 text-[12px] text-success">
              <CheckCircle2 className="h-3.5 w-3.5" /> Complete
            </span>
          ),
      },
    ],
    [positions, updateCandidateStage, toggleCandidateFeedback, toast],
  )

  const handleAddCandidate = () => {
    if (!candName.trim() || !candEmail.trim() || !candEmail.includes('@')) {
      setCandError('Enter a candidate name and valid email address.')
      return
    }
    setCandError('')
    addCandidate({
      name: candName.trim(),
      email: candEmail.trim(),
      positionId: candPosId,
      stage: 'Applied',
      rating: 4.0,
      source: candSource,
      appliedDate: new Date().toISOString().slice(0, 10),
      nextStep: candNextStep.trim() || 'Initial recruiter screen',
      interviewerId: 'tm-james',
      needsFeedback: false,
      notes: 'Added via Hiring pipeline.',
    })
    toast({
      title: 'Candidate added',
      description: `${candName.trim()} added to pipeline.`,
      variant: 'success',
    })
    setCandName('')
    setCandEmail('')
    setAddOpen(false)
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Hiring"
        description="Coordinate open roles linked to client projects and move candidates cleanly through stages."
        actions={
          <Button variant="primary" onClick={() => setAddOpen(true)}>
            <Plus className="h-4 w-4" />
            Add candidate
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard label="Open Positions" value={stats.openPositions} icon={Briefcase} iconTone="brand" />
        <KpiCard label="Active Candidates" value={stats.totalCandidates} icon={Users} iconTone="info" />
        <KpiCard label="Interviews Scheduled" value={stats.interviews} icon={Calendar} iconTone="warning" />
        <KpiCard label="Offers Sent" value={stats.offers} icon={UserPlus} iconTone="success" />
      </div>

      {/* Positions grid */}
      <section className="grid grid-cols-1 gap-3.5 md:grid-cols-2 xl:grid-cols-3">
        {positions.map((pos) => {
          const client = clients.find((c) => c.id === pos.clientId)
          const active = selectedPosition === pos.id
          return (
            <Card
              key={pos.id}
              interactive
              onClick={() => setSelectedPosition(active ? 'all' : pos.id)}
              className={`p-4 ${active ? 'border-brand ring-1 ring-brand/30' : ''}`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-[14px] font-semibold text-foreground">{pos.title}</h3>
                  <p className="mt-0.5 text-[12px] text-muted-foreground">
                    {pos.department} · {pos.location}
                  </p>
                </div>
                <StatusTag status={pos.status} size="sm" />
              </div>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3 text-[12px]">
                <span className="text-muted-foreground">
                  {pos.applicantsCount} applicants · {pos.openings} opening(s)
                </span>
                <span className="font-medium text-foreground">
                  {client ? `For ${client.name}` : pos.salaryRange}
                </span>
              </div>
            </Card>
          )
        })}
      </section>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Input
          leadingIcon={<Search className="h-4 w-4" />}
          placeholder="Search candidates or next steps..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          containerClassName="sm:max-w-xs"
        />
        {selectedPosition !== 'all' && (
          <Button variant="ghost" size="sm" onClick={() => setSelectedPosition('all')}>
            Clear position filter
          </Button>
        )}
      </div>

      <DataTable data={filteredCandidates} columns={columns} getRowId={(r) => r.id} />

      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Add Candidate</DialogTitle>
            <DialogDescription>Add an applicant directly to an open role pipeline.</DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div>
              <label htmlFor="cand-name" className="mb-1 block text-[12px] font-medium text-foreground">Full Name</label>
              <Input id="cand-name" value={candName} onChange={(e) => { setCandName(e.target.value); setCandError('') }} placeholder="e.g. Jordan Lee" />
            </div>
            <div>
              <label htmlFor="cand-email" className="mb-1 block text-[12px] font-medium text-foreground">Email</label>
              <Input id="cand-email" type="email" value={candEmail} error={candError || undefined} onChange={(e) => { setCandEmail(e.target.value); setCandError('') }} placeholder="jordan@example.com" />
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-[12px] font-medium text-foreground">Position</label>
                <Select value={candPosId} onValueChange={setCandPosId}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {positions.map((p) => (
                      <SelectItem key={p.id} value={p.id}>{p.title}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label htmlFor="cand-source" className="mb-1 block text-[12px] font-medium text-foreground">Source</label>
                <Input id="cand-source" value={candSource} onChange={(e) => setCandSource(e.target.value)} />
              </div>
            </div>
            <div>
              <label htmlFor="cand-next" className="mb-1 block text-[12px] font-medium text-foreground">Next Step</label>
              <Input id="cand-next" value={candNextStep} onChange={(e) => setCandNextStep(e.target.value)} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAddOpen(false)}>Cancel</Button>
            <Button variant="primary" onClick={handleAddCandidate}>Add candidate</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
