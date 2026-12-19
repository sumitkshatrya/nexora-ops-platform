import { useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  FileText,
  FolderKanban,
  Mail,
  MessageSquareText,
  Phone,
  Plus,
  Receipt,
  Sparkles,
  Trash2,
  UserCheck,
  Users,
  Briefcase,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Textarea } from '@/components/ui/textarea'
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
import { StatusTag } from '@/components/shared/StatusTag'
import { ModuleBadge } from '@/components/shared/ModuleBadge'
import { UserAvatar } from '@/components/shared/UserAvatar'
import { EmptyState } from '@/components/shared/EmptyState'
import { ConfirmDialog } from '@/components/shared/ConfirmDialog'
import { QuickCreateModal } from '@/components/layout/QuickCreateModal'
import { getTeamMember } from '@/data/mock/team'
import { canAccessModule } from '@/lib/permissions'
import { formatCurrency, formatDueLabel, formatShortDate } from '@/lib/format'
import { cn } from '@/lib/utils'
import { useNexoraStore } from '@/store/useNexoraStore'
import { useToast } from '@/app/providers/ToastProvider'
import type { MeetingNote } from '@/types'

export function MeetingPrepPage() {
  const { clientId } = useParams<{ clientId: string }>()
  const navigate = useNavigate()
  const { toast } = useToast()

  const activeRole = useNexoraStore((s) => s.activeRole)
  const clients = useNexoraStore((s) => s.clients)
  const projects = useNexoraStore((s) => s.projects)
  const invoices = useNexoraStore((s) => s.invoices)
  const deals = useNexoraStore((s) => s.deals)
  const positions = useNexoraStore((s) => s.positions)
  const candidates = useNexoraStore((s) => s.candidates)
  const attentionItems = useNexoraStore((s) => s.attentionItems)
  const activities = useNexoraStore((s) => s.activities)
  const meetingNotes = useNexoraStore((s) => s.meetingNotes)
  const meetingBriefs = useNexoraStore((s) => s.meetingBriefs)
  const toggleAttentionComplete = useNexoraStore((s) => s.toggleAttentionComplete)
  const addMeetingNote = useNexoraStore((s) => s.addMeetingNote)
  const deleteMeetingNote = useNexoraStore((s) => s.deleteMeetingNote)
  const updateMeetingScratchpad = useNexoraStore((s) => s.updateMeetingScratchpad)
  const addActivity = useNexoraStore((s) => s.addActivity)

  const [noteOpen, setNoteOpen] = useState(false)
  const [noteContent, setNoteContent] = useState('')
  const [noteError, setNoteError] = useState('')
  const [noteCategory, setNoteCategory] = useState<MeetingNote['category']>('Note')
  const [noteToDelete, setNoteToDelete] = useState<string | null>(null)
  const [taskModalOpen, setTaskModalOpen] = useState(false)
  const [emailOpen, setEmailOpen] = useState(false)
  const [emailSubject, setEmailSubject] = useState('')
  const [emailBody, setEmailBody] = useState('')
  const [emailError, setEmailError] = useState('')

  const client = useMemo(
    () => clients.find((c) => c.id === clientId),
    [clients, clientId],
  )

  const accountManager = client ? getTeamMember(client.accountManagerId) : undefined

  const clientProjects = useMemo(
    () => (client ? projects.filter((p) => p.clientId === client.id) : []),
    [projects, client],
  )

  const clientInvoices = useMemo(
    () => (client ? invoices.filter((i) => i.clientId === client.id) : []),
    [invoices, client],
  )

  const clientDeals = useMemo(
    () => (client ? deals.filter((d) => d.clientId === client.id) : []),
    [deals, client],
  )

  const clientPositions = useMemo(
    () => (client ? positions.filter((p) => p.clientId === client.id) : []),
    [positions, client],
  )

  const clientCandidates = useMemo(() => {
    const posIds = new Set(clientPositions.map((p) => p.id))
    return candidates.filter((c) => posIds.has(c.positionId))
  }, [candidates, clientPositions])

  const clientAttention = useMemo(
    () => (client ? attentionItems.filter((a) => a.clientId === client.id) : []),
    [attentionItems, client],
  )

  const waitingOnClient = clientAttention.filter((a) => a.waitingOn === 'client')
  const waitingOnUs = clientAttention.filter((a) => a.waitingOn === 'us')

  const clientActivities = useMemo(
    () => (client ? activities.filter((a) => a.clientId === client.id) : []),
    [activities, client],
  )

  const notes = useMemo(
    () => (client ? meetingNotes.filter((n) => n.clientId === client.id) : []),
    [meetingNotes, client],
  )

  const financeTotals = useMemo(() => {
    const invoiced = clientInvoices.reduce((s, i) => s + i.amount, 0)
    const paid = clientInvoices.filter((i) => i.status === 'Paid').reduce((s, i) => s + i.amount, 0)
    const outstanding = clientInvoices
      .filter((i) => i.status === 'Pending' || i.status === 'Overdue')
      .reduce((s, i) => s + i.amount, 0)
    const overdue = clientInvoices
      .filter((i) => i.status === 'Overdue')
      .reduce((s, i) => s + i.amount, 0)
    return { invoiced, paid, outstanding, overdue }
  }, [clientInvoices])

  if (!client) {
    return (
      <div className="mx-auto max-w-xl py-12">
        <EmptyState
          icon={MessageSquareText}
          title="Client not found"
          description="The requested client record does not exist or may have been removed."
          actionLabel="Back to Clients"
          onAction={() => navigate('/clients')}
        />
      </div>
    )
  }

  const brief = meetingBriefs[client.id] ?? {
    clientId: client.id,
    objective: `Review active delivery milestones, open requests, and renewal alignment with ${client.name}.`,
    discussionTopics: [
      `Address ${client.primaryContact}'s latest message via ${client.lastMessage.channel}.`,
      'Confirm delivery dates and outstanding client approvals.',
      'Align on commercial priorities and upcoming invoice timing.',
    ],
    outstandingDecisions: ['Confirm priority scope adjustments for the next sprint.'],
    risks: ['Monitor open overdue items across project and billing tracks.'],
    nextSteps: ['Send meeting recap email and assign follow-up owners.'],
    scratchpad: '',
  }

  const handleCopySummary = async () => {
    const summaryText = [
      `NEXORA MEETING BRIEF — ${client.name}`,
      `Contact: ${client.primaryContact} (${client.contactTitle}) · ${client.email}`,
      `Account Health: ${client.health} | Contract Value: ${formatCurrency(client.contractValue)}`,
      ``,
      `CLIENT'S LAST MESSAGE (${client.lastMessage.channel} · ${client.lastMessage.receivedLabel}):`,
      `"${client.lastMessage.content}" — ${client.lastMessage.fromName}`,
      ``,
      `WAITING ON CLIENT (${waitingOnClient.filter((x) => !x.completed).length} open):`,
      ...waitingOnClient.filter((x) => !x.completed).map((i) => `- ${i.title} (${i.module})`),
      ``,
      `WAITING ON US (${waitingOnUs.filter((x) => !x.completed).length} open):`,
      ...waitingOnUs.filter((x) => !x.completed).map((i) => `- ${i.title} (${i.module})`),
      ``,
      `FINANCE SNAPSHOT:`,
      `Invoiced: ${formatCurrency(financeTotals.invoiced)} | Paid: ${formatCurrency(financeTotals.paid)} | Outstanding: ${formatCurrency(financeTotals.outstanding)} | Overdue: ${formatCurrency(financeTotals.overdue)}`,
      ``,
      `MEETING OBJECTIVE:`,
      brief.objective,
    ].join('\n')

    try {
      await navigator.clipboard.writeText(summaryText)
      toast({
        title: 'Meeting summary copied',
        description: `Brief for ${client.name} copied to clipboard.`,
        variant: 'success',
      })
    } catch {
      toast({
        title: 'Summary ready',
        description: 'Clipboard permission unavailable in this browser context.',
        variant: 'info',
      })
    }
  }

  const handleAddNote = () => {
    if (noteContent.trim().length < 3) {
      setNoteError('Please enter at least 3 characters for your meeting note.')
      return
    }
    setNoteError('')
    addMeetingNote(client.id, noteContent.trim(), noteCategory, 'Alex Morgan')
    setNoteContent('')
    setNoteOpen(false)
    toast({ title: 'Meeting note saved', variant: 'success' })
  }

  const handleSendEmail = () => {
    if (!emailSubject.trim()) {
      setEmailError('Subject line is required before sending.')
      return
    }
    setEmailError('')
    addActivity({
      clientId: client.id,
      module: 'clients',
      type: 'email',
      title: `Email sent to ${client.primaryContact}`,
      description: `${emailSubject.trim()} — ${emailBody.trim().slice(0, 110)}`,
      actorName: 'Alex Morgan',
      meta: 'Email',
    })
    setEmailSubject('')
    setEmailBody('')
    setEmailOpen(false)
    toast({
      title: 'Email logged & queued',
      description: `Sent to ${client.email}.`,
      variant: 'success',
    })
  }

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Compact back link */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => navigate('/clients')}
          className="inline-flex items-center gap-1.5 text-[12px] font-medium text-muted-foreground transition-colors hover:text-foreground cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Clients
        </button>
        <div className="flex items-center gap-2 text-[12px] text-muted-foreground">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-warning-border bg-warning-soft px-2.5 py-0.5 font-medium text-warning">
            <Clock className="h-3 w-3" />
            Next call: {client.nextMeetingTitle}
          </span>
        </div>
      </div>

      {/* TOP SECTION: CLIENT HEADER (Compact so Last Message sits clearly above the fold) */}
      <Card className="p-4 lg:p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="flex min-w-0 items-start gap-3.5">
            <UserAvatar
              name={client.name}
              color={client.logoColor}
              size="lg"
              rounded="md"
              className="h-12 w-12 text-[15px]"
            />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-[22px] font-semibold leading-7 tracking-[-0.02em] text-foreground">
                  {client.name}
                </h1>
                <StatusTag status={client.status} size="sm" />
                <StatusTag status={client.health} size="sm" />
              </div>
              <p className="mt-0.5 text-[13px] text-muted-foreground">
                {client.industry} · Client since {formatShortDate(client.clientSince)} · Owner:{' '}
                <span className="font-medium text-foreground">{accountManager?.name ?? 'Unassigned'}</span>
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[12px] text-muted-foreground">
                <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
                  <UserCheck className="h-3.5 w-3.5 text-subtle-foreground" />
                  {client.primaryContact} · {client.contactTitle}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Mail className="h-3.5 w-3.5 text-subtle-foreground" />
                  {client.email}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Phone className="h-3.5 w-3.5 text-subtle-foreground" />
                  {client.phone}
                </span>
                <span className="tabular-nums font-semibold text-foreground">
                  TCV: {formatCurrency(client.contractValue)}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setEmailSubject(`Re: ${client.nextMeetingTitle}`)
                setEmailBody(`Hi ${client.primaryContact.split(' ')[0]},\n\nLooking forward to our call shortly...`)
                setEmailOpen(true)
              }}
            >
              <Mail className="h-3.5 w-3.5" />
              Email
            </Button>
            <Button variant="outline" size="sm" onClick={() => setNoteOpen(true)}>
              <FileText className="h-3.5 w-3.5" />
              Add Note
            </Button>
            <Button variant="outline" size="sm" onClick={handleCopySummary}>
              <Copy className="h-3.5 w-3.5" />
              Copy Summary
            </Button>
            <Button variant="primary" size="sm" onClick={() => setTaskModalOpen(true)}>
              <Plus className="h-3.5 w-3.5" />
              Create Task
            </Button>
          </div>
        </div>
      </Card>

      {/* SIGNATURE ELEMENT: CLIENT'S LAST MESSAGE — IMMEDIATELY BELOW HEADER, ABOVE THE FOLD */}
      <section
        aria-label="Client's last message"
        className="rounded-[var(--radius-lg)] border border-brand-border border-l-4 border-l-brand bg-brand-soft/60 p-4 shadow-[var(--shadow-xs)] lg:p-5"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.07em] text-brand">
                <MessageSquareText className="h-3.5 w-3.5" />
                Client’s Last Message
              </span>
              <span className="rounded-full border border-brand-border bg-surface px-2 py-0.5 text-[11px] font-medium text-foreground">
                Via {client.lastMessage.channel}
              </span>
              <span className="text-[12px] font-medium text-muted-foreground">
                Received: {client.lastMessage.receivedLabel}
              </span>
            </div>

            <blockquote className="mt-2.5 text-[16px] font-medium leading-6 tracking-[-0.01em] text-foreground lg:text-[17px]">
              “{client.lastMessage.content}”
            </blockquote>

            <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] text-muted-foreground">
              <span>
                From: <strong className="font-semibold text-foreground">{client.lastMessage.fromName}</strong> ({client.lastMessage.fromRole})
              </span>
              {client.lastMessage.subject && (
                <span>
                  Subject: <span className="text-foreground">{client.lastMessage.subject}</span>
                </span>
              )}
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              className="bg-surface"
              onClick={() => {
                setEmailSubject(`Re: ${client.lastMessage.subject ?? client.nextMeetingTitle}`)
                setEmailBody(`Hi ${client.lastMessage.fromName.split(' ')[0]},\n\nThank you for the feedback on the latest designs...`)
                setEmailOpen(true)
              }}
            >
              Reply via email
            </Button>
          </div>
        </div>
      </section>

      {/* SECTION: WHAT NEEDS ATTENTION — CLEARLY DIFFERENTIATED TWO PANELS */}
      <section aria-label="What needs attention" className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* PANEL 1: WAITING ON CLIENT (Amber) */}
        <div className="rounded-[var(--radius-lg)] border border-warning-border bg-warning-soft/50 p-4">
          <div className="mb-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-[var(--radius-sm)] bg-warning/15 text-warning">
                <Clock className="h-4 w-4" />
              </span>
              <div>
                <h2 className="text-[14px] font-semibold leading-5 text-foreground">
                  Waiting on Client
                </h2>
                <p className="text-[11px] text-muted-foreground">
                  Approvals, signatures, and payments owned by {client.name}
                </p>
              </div>
            </div>
            <span className="tabular-nums rounded-full border border-warning-border bg-surface px-2.5 py-0.5 text-[11px] font-semibold text-warning">
              {waitingOnClient.filter((i) => !i.completed).length} pending
            </span>
          </div>

          {waitingOnClient.length === 0 ? (
            <EmptyState
              compact
              icon={CheckCircle2}
              title="Nothing waiting on client"
              description="All client-side approvals and payments are currently clear."
            />
          ) : (
            <ul className="space-y-2.5">
              {waitingOnClient.map((item) => {
                const due = formatDueLabel(item.dueDate)
                return (
                  <li
                    key={item.id}
                    className={cn(
                      'rounded-[var(--radius-md)] border border-warning-border/80 bg-surface p-3 transition-opacity',
                      item.completed && 'opacity-60',
                    )}
                  >
                    <div className="flex items-start gap-2.5">
                      <button
                        type="button"
                        onClick={() => {
                          toggleAttentionComplete(item.id)
                          toast({
                            title: item.completed ? 'Item reopened' : 'Client item resolved',
                            variant: 'success',
                          })
                        }}
                        aria-label="Toggle completion"
                        className={cn(
                          'mt-0.5 flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full border cursor-pointer',
                          item.completed
                            ? 'border-success bg-success text-white'
                            : 'border-warning bg-warning-soft hover:bg-warning/20',
                        )}
                      >
                        {item.completed && <Check className="h-3 w-3" />}
                      </button>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <ModuleBadge module={item.module} showIcon={false} />
                          <span
                            className={cn(
                              'text-[11px] font-medium',
                              (item.isOverdue || due.isOverdue) && !item.completed
                                ? 'text-danger'
                                : 'text-subtle-foreground',
                            )}
                          >
                            {due.label}
                          </span>
                        </div>
                        <p className={cn('mt-1 text-[13px] font-semibold text-foreground', item.completed && 'line-through')}>
                          {item.title}
                        </p>
                        <p className="mt-0.5 text-[12px] leading-4 text-muted-foreground">
                          {item.description}
                        </p>
                        <div className="mt-2 flex items-center justify-between gap-2">
                          <span className="text-[11px] text-subtle-foreground">
                            Contact: {item.relatedPerson}
                          </span>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-7 px-2 text-[11px]"
                            onClick={() => navigate(item.relatedRoute)}
                          >
                            {item.actionLabel}
                            <ArrowRight className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </div>

        {/* PANEL 2: WAITING ON US (Blue) */}
        <div className="rounded-[var(--radius-lg)] border border-info-border bg-info-soft/50 p-4">
          <div className="mb-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-[var(--radius-sm)] bg-info/15 text-info">
                <AlertTriangle className="h-4 w-4" />
              </span>
              <div>
                <h2 className="text-[14px] font-semibold leading-5 text-foreground">
                  Waiting on Us
                </h2>
                <p className="text-[11px] text-muted-foreground">
                  Internal deliverables and responses our team owes next
                </p>
              </div>
            </div>
            <span className="tabular-nums rounded-full border border-info-border bg-surface px-2.5 py-0.5 text-[11px] font-semibold text-info">
              {waitingOnUs.filter((i) => !i.completed).length} action items
            </span>
          </div>

          {waitingOnUs.length === 0 ? (
            <EmptyState
              compact
              icon={CheckCircle2}
              title="Nothing waiting on our team"
              description="All internal tasks for this client are completed."
            />
          ) : (
            <ul className="space-y-2.5">
              {waitingOnUs.map((item) => {
                const due = formatDueLabel(item.dueDate)
                const owner = getTeamMember(item.ownerId)
                return (
                  <li
                    key={item.id}
                    className={cn(
                      'rounded-[var(--radius-md)] border border-info-border/80 bg-surface p-3 transition-opacity',
                      item.completed && 'opacity-60',
                    )}
                  >
                    <div className="flex items-start gap-2.5">
                      <button
                        type="button"
                        onClick={() => {
                          toggleAttentionComplete(item.id)
                          toast({
                            title: item.completed ? 'Task reopened' : 'Internal task completed',
                            variant: 'success',
                          })
                        }}
                        aria-label="Toggle completion"
                        className={cn(
                          'mt-0.5 flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full border cursor-pointer',
                          item.completed
                            ? 'border-success bg-success text-white'
                            : 'border-info bg-info-soft hover:bg-info/20',
                        )}
                      >
                        {item.completed && <Check className="h-3 w-3" />}
                      </button>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <ModuleBadge module={item.module} showIcon={false} />
                          <span
                            className={cn(
                              'text-[11px] font-medium',
                              (item.isOverdue || due.isOverdue) && !item.completed
                                ? 'text-danger'
                                : 'text-subtle-foreground',
                            )}
                          >
                            {due.label}
                          </span>
                        </div>
                        <p className={cn('mt-1 text-[13px] font-semibold text-foreground', item.completed && 'line-through')}>
                          {item.title}
                        </p>
                        <p className="mt-0.5 text-[12px] leading-4 text-muted-foreground">
                          {item.description}
                        </p>
                        <div className="mt-2 flex items-center justify-between gap-2">
                          <span className="text-[11px] text-subtle-foreground">
                            Owner: {owner?.name ?? 'Team'}
                          </span>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-7 px-2 text-[11px]"
                            onClick={() => navigate(item.relatedRoute)}
                          >
                            {item.actionLabel}
                            <ArrowRight className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      </section>

      {/* FIVE-MODULE CONSOLIDATION GRID */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        {/* Left main column: Projects, Finance, Sales, Hiring */}
        <div className="space-y-5 xl:col-span-8">
          {/* PROJECTS */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between border-b border-border pb-3">
              <div className="flex items-center gap-2">
                <FolderKanban className="h-4 w-4 text-brand" />
                <div>
                  <CardTitle>Projects</CardTitle>
                  <CardDescription>{clientProjects.length} active or completed engagements</CardDescription>
                </div>
              </div>
              <Button variant="ghost" size="sm" onClick={() => navigate('/projects')}>
                Open Projects
              </Button>
            </CardHeader>
            <CardContent className="p-0">
              {clientProjects.length === 0 ? (
                <div className="p-5">
                  <EmptyState
                    compact
                    icon={FolderKanban}
                    title="No linked projects"
                    description="Create a project to track deliverables and milestones for this client."
                  />
                </div>
              ) : (
                <div className="divide-y divide-border">
                  {clientProjects.map((project) => {
                    const pm = getTeamMember(project.managerId)
                    return (
                      <div key={project.id} className="p-4 transition-colors hover:bg-surface-hover">
                        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-[11px] font-semibold text-subtle-foreground">
                                {project.code}
                              </span>
                              <p className="text-[14px] font-semibold text-foreground">
                                {project.name}
                              </p>
                              <StatusTag status={project.status} size="sm" />
                            </div>
                            <p className="mt-1 text-[12px] text-muted-foreground">
                              PM: {pm?.name} · Next milestone: <span className="font-medium text-foreground">{project.nextMilestone}</span>
                            </p>
                          </div>
                          <div className="text-left sm:text-right shrink-0">
                            <p className="tabular-nums text-[13px] font-semibold text-foreground">
                              {formatCurrency(project.budget)}
                            </p>
                            <p className="text-[11px] text-subtle-foreground">
                              Due {formatShortDate(project.deadline)}
                            </p>
                          </div>
                        </div>
                        <div className="mt-3 flex items-center gap-3">
                          <Progress
                            value={project.progress}
                            indicatorClassName={project.status === 'Overdue' ? 'bg-danger' : 'bg-brand'}
                          />
                          <span className="tabular-nums shrink-0 text-[12px] font-medium text-foreground">
                            {project.progress}%
                          </span>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </CardContent>
          </Card>

          {/* FINANCE */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between border-b border-border pb-3">
              <div className="flex items-center gap-2">
                <Receipt className="h-4 w-4 text-success" />
                <div>
                  <CardTitle>Finance</CardTitle>
                  <CardDescription>Contract billing summary and invoice history</CardDescription>
                </div>
              </div>
              {canAccessModule(activeRole, 'finance') ? (
                <Button variant="ghost" size="sm" onClick={() => navigate('/finance')}>
                  Open Finance
                </Button>
              ) : (
                <span className="text-[11px] font-medium text-subtle-foreground">Summary view</span>
              )}
            </CardHeader>
            <CardContent className="space-y-4 pt-4">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
                {[
                  { label: 'Contract Value', value: client.contractValue, tone: 'text-foreground' },
                  { label: 'Total Invoiced', value: financeTotals.invoiced, tone: 'text-foreground' },
                  { label: 'Paid', value: financeTotals.paid, tone: 'text-success' },
                  { label: 'Outstanding', value: financeTotals.outstanding, tone: 'text-warning' },
                  { label: 'Overdue', value: financeTotals.overdue, tone: financeTotals.overdue > 0 ? 'text-danger' : 'text-foreground' },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-[var(--radius-md)] border border-border bg-background/60 p-3"
                  >
                    <p className="text-[11px] font-medium text-subtle-foreground">{stat.label}</p>
                    <p className={cn('mt-1 tabular-nums text-[15px] font-semibold', stat.tone)}>
                      {formatCurrency(stat.value, true)}
                    </p>
                  </div>
                ))}
              </div>

              <div className="overflow-x-auto rounded-[var(--radius-md)] border border-border">
                <table className="w-full text-left text-[13px]">
                  <thead className="border-b border-border bg-surface-muted/60 text-[11px] font-semibold uppercase tracking-[0.04em] text-muted-foreground">
                    <tr>
                      <th className="px-3.5 py-2">Invoice</th>
                      <th className="px-3.5 py-2">Description</th>
                      <th className="px-3.5 py-2">Due Date</th>
                      <th className="px-3.5 py-2 text-right">Amount</th>
                      <th className="px-3.5 py-2">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {clientInvoices.map((inv) => (
                      <tr key={inv.id} className="hover:bg-surface-hover">
                        <td className="whitespace-nowrap px-3.5 py-2.5 font-medium text-foreground">
                          {inv.number}
                        </td>
                        <td className="px-3.5 py-2.5 text-muted-foreground">{inv.description}</td>
                        <td className="whitespace-nowrap px-3.5 py-2.5 text-muted-foreground">
                          {formatShortDate(inv.dueDate)}
                        </td>
                        <td className="whitespace-nowrap px-3.5 py-2.5 text-right tabular-nums font-medium text-foreground">
                          {formatCurrency(inv.amount)}
                        </td>
                        <td className="px-3.5 py-2.5">
                          <StatusTag status={inv.status} size="sm" />
                        </td>
                      </tr>
                    ))}
                    {clientInvoices.length === 0 && (
                      <tr>
                        <td colSpan={5} className="px-4 py-6 text-center text-muted-foreground">
                          No invoices issued yet for this client.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>

          {/* SALES */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between border-b border-border pb-3">
              <div className="flex items-center gap-2">
                <Briefcase className="h-4 w-4 text-info" />
                <div>
                  <CardTitle>Sales & Expansion</CardTitle>
                  <CardDescription>
                    Renewal date: {formatShortDate(client.renewalDate)} · Active & historical opportunities
                  </CardDescription>
                </div>
              </div>
              {canAccessModule(activeRole, 'sales') ? (
                <Button variant="ghost" size="sm" onClick={() => navigate('/sales')}>
                  Open Sales
                </Button>
              ) : (
                <span className="text-[11px] font-medium text-subtle-foreground">Summary view</span>
              )}
            </CardHeader>
            <CardContent className="p-0">
              {clientDeals.length === 0 ? (
                <div className="p-5">
                  <EmptyState
                    compact
                    icon={Briefcase}
                    title="No active sales opportunities"
                    description="Create an upsell or renewal opportunity when scope expands."
                  />
                </div>
              ) : (
                <ul className="divide-y divide-border">
                  {clientDeals.map((deal) => {
                    const owner = getTeamMember(deal.ownerId)
                    return (
                      <li key={deal.id} className="flex flex-col gap-2 p-4 hover:bg-surface-hover sm:flex-row sm:items-center sm:justify-between">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="text-[14px] font-semibold text-foreground">{deal.title}</p>
                            <StatusTag status={deal.stage} size="sm" />
                          </div>
                          <p className="mt-0.5 text-[12px] text-muted-foreground">
                            {deal.type} · Owner: {owner?.name} · Expected close {formatShortDate(deal.expectedClose)}
                          </p>
                        </div>
                        <div className="text-left sm:text-right">
                          <p className="tabular-nums text-[14px] font-semibold text-foreground">
                            {formatCurrency(deal.value)}
                          </p>
                          <p className="text-[11px] text-subtle-foreground">
                            {deal.probability}% probability
                          </p>
                        </div>
                      </li>
                    )
                  })}
                </ul>
              )}
            </CardContent>
          </Card>

          {/* HIRING */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between border-b border-border pb-3">
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-warning" />
                <div>
                  <CardTitle>Hiring Linked to Account</CardTitle>
                  <CardDescription>Open roles and staffing progress tied to {client.name} projects</CardDescription>
                </div>
              </div>
              {canAccessModule(activeRole, 'hiring') ? (
                <Button variant="ghost" size="sm" onClick={() => navigate('/hiring')}>
                  Open Hiring
                </Button>
              ) : (
                <span className="text-[11px] font-medium text-subtle-foreground">Summary view</span>
              )}
            </CardHeader>
            <CardContent className="pt-4">
              {clientPositions.length === 0 ? (
                <EmptyState
                  compact
                  icon={Users}
                  title="No hiring activity linked to this client"
                  description={`There are currently no open roles or candidate pipelines tied directly to ${client.name}.`}
                />
              ) : (
                <div className="space-y-3">
                  {clientPositions.map((pos) => {
                    const posCandidates = clientCandidates.filter((c) => c.positionId === pos.id)
                    return (
                      <div
                        key={pos.id}
                        className="rounded-[var(--radius-md)] border border-border bg-background/50 p-3.5"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div>
                            <div className="flex items-center gap-2">
                              <p className="text-[13px] font-semibold text-foreground">{pos.title}</p>
                              <StatusTag status={pos.status} size="sm" />
                            </div>
                            <p className="mt-0.5 text-[12px] text-muted-foreground">
                              {pos.location} · {pos.openings} opening(s) · {pos.applicantsCount} total applicants
                            </p>
                          </div>
                          <span className="text-[12px] font-medium text-foreground">{pos.salaryRange}</span>
                        </div>
                        {posCandidates.length > 0 && (
                          <div className="mt-3 flex flex-wrap gap-2">
                            {posCandidates.map((cand) => (
                              <span
                                key={cand.id}
                                className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-2.5 py-1 text-[11px] font-medium text-foreground"
                              >
                                {cand.name}
                                <span className="text-subtle-foreground">· {cand.stage}</span>
                                {cand.needsFeedback && (
                                  <span className="h-1.5 w-1.5 rounded-full bg-warning" title="Needs feedback" />
                                )}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right column: Meeting Prep Brief + Editable Notes + Activity Timeline */}
        <div className="space-y-5 xl:col-span-4">
          <Card className="border-brand-border/70">
            <CardHeader className="border-b border-border pb-3">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-brand" />
                <CardTitle>Meeting Prep Summary</CardTitle>
              </div>
              <CardDescription>
                <span className="inline-flex items-center gap-1">
                  <Calendar className="h-3 w-3" />
                  {client.nextMeetingTitle}
                </span>
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 pt-4 text-[13px]">
              <div>
                <h3 className="text-[11px] font-semibold uppercase tracking-[0.06em] text-subtle-foreground">
                  Meeting Objective
                </h3>
                <p className="mt-1 leading-5 text-foreground">{brief.objective}</p>
              </div>

              <div>
                <h3 className="text-[11px] font-semibold uppercase tracking-[0.06em] text-subtle-foreground">
                  Discussion Topics
                </h3>
                <ul className="mt-1.5 space-y-1.5 text-muted-foreground">
                  {brief.discussionTopics.map((topic, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand" />
                      <span>{topic}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="text-[11px] font-semibold uppercase tracking-[0.06em] text-subtle-foreground">
                  Outstanding Decisions
                </h3>
                <ul className="mt-1.5 space-y-1.5 text-muted-foreground">
                  {brief.outstandingDecisions.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-warning" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="text-[11px] font-semibold uppercase tracking-[0.06em] text-subtle-foreground">
                  Potential Risks
                </h3>
                <ul className="mt-1.5 space-y-1.5 text-muted-foreground">
                  {brief.risks.map((risk, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-danger" />
                      <span>{risk}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="text-[11px] font-semibold uppercase tracking-[0.06em] text-subtle-foreground">
                  Recommended Next Steps
                </h3>
                <ul className="mt-1.5 space-y-1.5 text-muted-foreground">
                  {brief.nextSteps.map((step, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-success" />
                      <span>{step}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="border-t border-border pt-3">
                <div className="mb-1.5 flex items-center justify-between">
                  <label
                    htmlFor="meeting-scratchpad"
                    className="text-[11px] font-semibold uppercase tracking-[0.06em] text-subtle-foreground"
                  >
                    Live Call Notes (Auto-saved)
                  </label>
                </div>
                <Textarea
                  id="meeting-scratchpad"
                  value={brief.scratchpad}
                  onChange={(e) => updateMeetingScratchpad(client.id, e.target.value)}
                  placeholder="Jot down live notes, decisions, or quotes during the call..."
                  className="min-h-[110px]"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <Button variant="outline" size="sm" onClick={() => setTaskModalOpen(true)}>
                  <Plus className="h-3.5 w-3.5" />
                  Follow-up
                </Button>
                <Button variant="soft" size="sm" onClick={handleCopySummary}>
                  <Copy className="h-3.5 w-3.5" />
                  Copy brief
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Saved meeting notes */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-3">
              <CardTitle>Saved Notes</CardTitle>
              <Button variant="ghost" size="sm" onClick={() => setNoteOpen(true)}>
                <Plus className="h-3.5 w-3.5" />
                Add
              </Button>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {notes.length === 0 ? (
                <p className="text-[12px] text-muted-foreground">No saved notes yet for this meeting.</p>
              ) : (
                notes.map((n) => (
                  <div
                    key={n.id}
                    className="rounded-[var(--radius-md)] border border-border bg-background/60 p-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded bg-surface-muted px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.04em] text-muted-foreground">
                        {n.category}
                      </span>
                      <button
                        type="button"
                        onClick={() => setNoteToDelete(n.id)}
                        aria-label="Delete note"
                        className="text-subtle-foreground hover:text-danger cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <p className="mt-1.5 text-[13px] leading-5 text-foreground">{n.content}</p>
                    <p className="mt-1 text-[11px] text-subtle-foreground">{n.authorName}</p>
                  </div>
                ))
              )}
            </CardContent>
          </Card>

          {/* ACTIVITY TIMELINE */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle>Unified Activity Timeline</CardTitle>
              <CardDescription>Emails, meetings, projects, invoices & sales</CardDescription>
            </CardHeader>
            <CardContent>
              {clientActivities.length === 0 ? (
                <p className="text-[12px] text-muted-foreground">No recent activity logged yet.</p>
              ) : (
                <ol className="relative space-y-4 border-l border-border pl-4">
                  {clientActivities.map((act) => (
                    <li key={act.id} className="relative">
                      <span className="absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full border-2 border-surface bg-brand" />
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-[12px] font-semibold text-foreground">{act.title}</span>
                        {act.meta && (
                          <span className="rounded bg-surface-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
                            {act.meta}
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-[12px] leading-4 text-muted-foreground">
                        {act.description}
                      </p>
                      <p className="mt-0.5 text-[11px] text-subtle-foreground">
                        {act.actorName} · {act.timestampLabel}
                      </p>
                    </li>
                  ))}
                </ol>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Add Note Modal */}
      <Dialog open={noteOpen} onOpenChange={setNoteOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Add Meeting Note</DialogTitle>
            <DialogDescription>Saved notes appear in the client timeline and persist locally.</DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div>
              <label className="mb-1 block text-[12px] font-medium text-foreground">Category</label>
              <Select
                value={noteCategory}
                onValueChange={(v) => setNoteCategory(v as MeetingNote['category'])}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Note">Note</SelectItem>
                  <SelectItem value="Decision">Decision</SelectItem>
                  <SelectItem value="Follow-up">Follow-up</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label htmlFor="meeting-note-text" className="mb-1 block text-[12px] font-medium text-foreground">
                Note
              </label>
              <Textarea
                id="meeting-note-text"
                value={noteContent}
                onChange={(e) => {
                  setNoteContent(e.target.value)
                  if (noteError) setNoteError('')
                }}
                error={noteError || undefined}
                placeholder="Write a concise meeting note, decision, or action item..."
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setNoteOpen(false)}>Cancel</Button>
            <Button variant="primary" onClick={handleAddNote}>Save note</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Email Modal */}
      <Dialog open={emailOpen} onOpenChange={setEmailOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Email {client.primaryContact}</DialogTitle>
            <DialogDescription>To: {client.email} · Logs automatically to the timeline.</DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div>
              <label htmlFor="email-subject" className="mb-1 block text-[12px] font-medium text-foreground">
                Subject
              </label>
              <Input
                id="email-subject"
                value={emailSubject}
                error={emailError || undefined}
                onChange={(e) => {
                  setEmailSubject(e.target.value)
                  if (emailError) setEmailError('')
                }}
              />
            </div>
            <div>
              <label htmlFor="email-body" className="mb-1 block text-[12px] font-medium text-foreground">
                Message
              </label>
              <Textarea
                id="email-body"
                value={emailBody}
                onChange={(e) => setEmailBody(e.target.value)}
                className="min-h-[140px]"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEmailOpen(false)}>Cancel</Button>
            <Button variant="primary" onClick={handleSendEmail}>Send & log email</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(noteToDelete)}
        onOpenChange={(open) => {
          if (!open) setNoteToDelete(null)
        }}
        title="Delete meeting note?"
        description="This note will be permanently removed from this meeting preparation brief."
        confirmLabel="Delete note"
        destructive
        onConfirm={() => {
          if (noteToDelete) {
            deleteMeetingNote(noteToDelete)
            setNoteToDelete(null)
            toast({ title: 'Note removed', variant: 'info' })
          }
        }}
      />

      <QuickCreateModal
        open={taskModalOpen}
        onOpenChange={setTaskModalOpen}
        defaultClientId={client.id}
      />
    </div>
  )
}
