import { useMemo, useState } from 'react'
import type { ColumnDef } from '@tanstack/react-table'
import { Briefcase, Calendar, CheckCircle2, Search, UserPlus, Users } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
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

  const [query, setQuery] = useState('')
  const [selectedPosition, setSelectedPosition] = useState<string>('all')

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
            <UserAvatar name={row.original.name} color="#4F46E5" size="sm" />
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

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Hiring"
        description="Coordinate open roles linked to client projects and move candidates cleanly through stages."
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
    </div>
  )
}
