import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { createSeedState } from '@/data/seed'
import { generateId } from '@/lib/utils'
import type {
  ActivityEvent,
  AppNotification,
  AttentionItem,
  CandidateRecord,
  CandidateStage,
  ClientRecord,
  DealRecord,
  DealStage,
  InvoiceRecord,
  InvoiceStatus,
  JobPosition,
  MeetingNote,
  MeetingPrepBrief,
  ProjectRecord,
  ProjectStatus,
  RoleKey,
} from '@/types'

interface NexoraState {
  activeWorkspaceId: string
  activeRole: RoleKey
  clients: ClientRecord[]
  projects: ProjectRecord[]
  invoices: InvoiceRecord[]
  positions: JobPosition[]
  candidates: CandidateRecord[]
  deals: DealRecord[]
  attentionItems: AttentionItem[]
  activities: ActivityEvent[]
  meetingNotes: MeetingNote[]
  meetingBriefs: Record<string, MeetingPrepBrief>
  notifications: AppNotification[]

  // Workspace & role actions
  setActiveWorkspace: (workspaceId: string) => void
  setActiveRole: (role: RoleKey) => void

  // Attention actions
  toggleAttentionComplete: (id: string) => void
  snoozeAttentionItem: (id: string, label?: string) => void
  addAttentionItem: (item: Omit<AttentionItem, 'id' | 'completed' | 'isOverdue'>) => void

  // Project actions
  addProject: (
    project: Omit<ProjectRecord, 'id' | 'code' | 'milestones' | 'spent'> & {
      code?: string
      spent?: number
    },
  ) => ProjectRecord
  updateProjectStatus: (id: string, status: ProjectStatus) => void
  updateProjectProgress: (id: string, progress: number) => void
  toggleProjectMilestone: (projectId: string, milestoneId: string) => void
  deleteProject: (id: string) => void

  // Client actions
  addClient: (client: Omit<ClientRecord, 'id' | 'lastMessage' | 'lastInteraction'>) => void
  updateClient: (id: string, patch: Partial<Pick<ClientRecord, 'health' | 'status' | 'summaryNote' | 'primaryContact' | 'email' | 'phone'>>) => void
  addActivity: (event: Omit<ActivityEvent, 'id' | 'timestamp' | 'timestampLabel'>) => void

  // Meeting prep actions
  addMeetingNote: (clientId: string, content: string, category: MeetingNote['category'], authorName: string) => void
  deleteMeetingNote: (noteId: string) => void
  updateMeetingScratchpad: (clientId: string, scratchpad: string) => void

  // Finance actions
  addInvoice: (invoice: Omit<InvoiceRecord, 'id' | 'number'>) => InvoiceRecord
  updateInvoiceStatus: (id: string, status: InvoiceStatus) => void

  // Hiring actions
  updateCandidateStage: (id: string, stage: CandidateStage) => void
  toggleCandidateFeedback: (id: string) => void
  addCandidate: (candidate: Omit<CandidateRecord, 'id'>) => CandidateRecord

  // Sales actions
  updateDealStage: (id: string, stage: DealStage) => void
  addDeal: (deal: Omit<DealRecord, 'id' | 'lastTouch'>) => DealRecord

  // Notification actions
  markNotificationRead: (id: string) => void
  markAllNotificationsRead: () => void

  // Reset demo data
  resetDemoData: () => void
}

const seed = createSeedState()

export const useNexoraStore = create<NexoraState>()(
  persist(
    (set, get) => ({
      ...seed,

      setActiveWorkspace: (activeWorkspaceId) => set({ activeWorkspaceId }),
      setActiveRole: (activeRole) => set({ activeRole }),

      toggleAttentionComplete: (id) =>
        set((state) => ({
          attentionItems: state.attentionItems.map((item) =>
            item.id === id ? { ...item, completed: !item.completed, snoozedUntil: undefined } : item,
          ),
        })),

      snoozeAttentionItem: (id, label = 'Tomorrow, 9:00 AM') =>
        set((state) => ({
          attentionItems: state.attentionItems.map((item) =>
            item.id === id ? { ...item, snoozedUntil: label } : item,
          ),
        })),

      addAttentionItem: (item) =>
        set((state) => ({
          attentionItems: [
            {
              ...item,
              id: generateId('att'),
              completed: false,
              isOverdue: false,
            },
            ...state.attentionItems,
          ],
          activities: item.clientId
            ? [
                {
                  id: generateId('act'),
                  clientId: item.clientId,
                  module: item.module,
                  type: 'note',
                  title: `Task created: ${item.title}`,
                  description: item.description,
                  actorName: 'Alex Morgan',
                  timestamp: new Date().toISOString(),
                  timestampLabel: 'Just now',
                  meta: item.waitingOn === 'client' ? 'Waiting on client' : 'Waiting on us',
                },
                ...state.activities,
              ]
            : state.activities,
        })),

      addProject: (project) => {
        const nextNum = 101 + get().projects.length
        const code = project.code ?? `NX-${nextNum}`
        const newProject: ProjectRecord = {
          ...project,
          id: generateId('prj'),
          code,
          spent: project.spent ?? 0,
          progress: 50,
          milestones: [
            { id: generateId('ms'), title: 'Kickoff & alignment', dueDate: project.startDate, completed: true },
            { id: generateId('ms'), title: project.nextMilestone, dueDate: project.deadline, completed: false },
          ],
        }
        set((state) => ({
          projects: [newProject, ...state.projects],
          activities: [
            {
              id: generateId('act'),
              clientId: newProject.clientId,
              module: 'projects',
              type: 'project',
              title: `New project launched: ${newProject.name}`,
              description: `Assigned code ${newProject.code} with deadline ${newProject.deadline}.`,
              actorName: 'Alex Morgan',
              timestamp: new Date().toISOString(),
              timestampLabel: 'Just now',
              meta: newProject.code,
            },
            ...state.activities,
          ],
        }))
        return newProject
      },

      updateProjectStatus: (id, status) =>
        set((state) => {
          const target = state.projects.find((p) => p.id === id)
          return {
            projects: state.projects.map((p) =>
              p.id === id
                ? {
                    ...p,
                    status,
                    progress: status === 'Completed' ? 100 : p.progress,
                    milestones:
                      status === 'Completed'
                        ? p.milestones.map((m) => ({ ...m, completed: true }))
                        : p.milestones,
                    nextMilestone:
                      status === 'Completed' ? 'All milestones delivered' : p.nextMilestone,
                  }
                : p,
            ),
            attentionItems:
              status === 'Completed'
                ? state.attentionItems.map((a) =>
                    a.relatedEntityId === id ? { ...a, completed: true } : a,
                  )
                : state.attentionItems,
            activities: target
              ? [
                  {
                    id: generateId('act'),
                    clientId: target.clientId,
                    module: 'projects',
                    type: 'project',
                    title: `${target.name} status changed to ${status}`,
                    description: `Updated project status for ${target.code}.`,
                    actorName: 'David Miller',
                    timestamp: new Date().toISOString(),
                    timestampLabel: 'Just now',
                    meta: target.code,
                  },
                  ...state.activities,
                ]
              : state.activities,
          }
        }),

      updateProjectProgress: (id, progress) =>
        set((state) => ({
          projects: state.projects.map((p) =>
            p.id === id
              ? {
                  ...p,
                  progress: Math.max(0, Math.min(100, progress)),
                  status: progress >= 100 ? 'Completed' : p.status,
                }
              : p,
          ),
        })),

      toggleProjectMilestone: (projectId, milestoneId) =>
        set((state) => ({
          projects: state.projects.map((p) => {
            if (p.id !== projectId) return p
            const milestones = p.milestones.map((m) =>
              m.id === milestoneId ? { ...m, completed: !m.completed } : m,
            )
            const done = milestones.filter((m) => m.completed).length
            const progress = milestones.length ? Math.round((done / milestones.length) * 100) : p.progress
            const nextPending = milestones.find((m) => !m.completed)?.title ?? 'All milestones delivered'
            return {
              ...p,
              milestones,
              progress,
              nextMilestone: nextPending,
              status: progress === 100 ? 'Completed' : p.status === 'Completed' ? 'In Progress' : p.status,
            }
          }),
        })),

      deleteProject: (id) =>
        set((state) => ({
          projects: state.projects.filter((p) => p.id !== id),
          attentionItems: state.attentionItems.filter((a) => a.relatedEntityId !== id),
        })),

      addClient: (client) =>
        set((state) => {
          const newClient: ClientRecord = {
            ...client,
            id: generateId('cli'),
            lastInteraction: new Date().toISOString(),
            lastMessage: {
              id: generateId('msg'),
              content: 'Welcome aboard! Looking forward to our kickoff call to review goals and milestones.',
              fromName: client.primaryContact,
              fromRole: client.contactTitle,
              channel: 'Email',
              receivedLabel: 'Just now',
              timestamp: new Date().toISOString(),
              subject: `Kickoff with ${client.name}`,
            },
          }
          return { clients: [newClient, ...state.clients] }
        }),

      updateClient: (id, patch) =>
        set((state) => ({
          clients: state.clients.map((c) => (c.id === id ? { ...c, ...patch } : c)),
        })),

      addActivity: (event) =>
        set((state) => ({
          activities: [
            {
              ...event,
              id: generateId('act'),
              timestamp: new Date().toISOString(),
              timestampLabel: 'Just now',
            },
            ...state.activities,
          ],
        })),

      addMeetingNote: (clientId, content, category, authorName) =>
        set((state) => ({
          meetingNotes: [
            {
              id: generateId('mn'),
              clientId,
              authorName,
              content,
              category,
              createdAt: new Date().toISOString(),
            },
            ...state.meetingNotes,
          ],
          activities: [
            {
              id: generateId('act'),
              clientId,
              module: 'clients',
              type: 'note',
              title: `Meeting ${category.toLowerCase()} added`,
              description: content,
              actorName: authorName,
              timestamp: new Date().toISOString(),
              timestampLabel: 'Just now',
              meta: category,
            },
            ...state.activities,
          ],
        })),

      deleteMeetingNote: (noteId) =>
        set((state) => ({
          meetingNotes: state.meetingNotes.filter((n) => n.id !== noteId),
        })),

      updateMeetingScratchpad: (clientId, scratchpad) =>
        set((state) => {
          const existing = state.meetingBriefs[clientId] ?? {
            clientId,
            objective: 'Align on active milestones, open items, and upcoming priorities.',
            discussionTopics: ['Review recent client message and pending approvals.'],
            outstandingDecisions: ['Confirm next delivery milestone dates.'],
            risks: ['Monitor schedule dependencies and billing status.'],
            nextSteps: ['Share meeting recap and follow-up tasks.'],
            scratchpad: '',
          }
          return {
            meetingBriefs: {
              ...state.meetingBriefs,
              [clientId]: { ...existing, scratchpad },
            },
          }
        }),

      addInvoice: (invoice) => {
        const maxNum = get().invoices.reduce((max, inv) => {
          const parsed = Number(inv.number.split('-').pop())
          return Number.isFinite(parsed) ? Math.max(max, parsed) : max
        }, 109)
        const newInvoice: InvoiceRecord = {
          ...invoice,
          id: generateId('inv'),
          number: `INV-2026-${maxNum + 1}`,
        }
        set((state) => ({
          invoices: [newInvoice, ...state.invoices],
          activities: [
            {
              id: generateId('act'),
              clientId: newInvoice.clientId,
              module: 'finance',
              type: 'invoice',
              title: `Invoice ${newInvoice.number} created`,
              description: `${newInvoice.description} · $${newInvoice.amount.toLocaleString()}`,
              actorName: 'Emily Carter',
              timestamp: new Date().toISOString(),
              timestampLabel: 'Just now',
              meta: newInvoice.status,
            },
            ...state.activities,
          ],
        }))
        return newInvoice
      },

      updateInvoiceStatus: (id, status) =>
        set((state) => {
          const inv = state.invoices.find((i) => i.id === id)
          return {
            invoices: state.invoices.map((item) =>
              item.id === id
                ? {
                    ...item,
                    status,
                    paidDate:
                      status === 'Paid' ? new Date().toISOString().slice(0, 10) : item.paidDate,
                  }
                : item,
            ),
            // Keep overdue attention feed synchronized with Finance status
            attentionItems:
              status === 'Paid' || status === 'Cancelled'
                ? state.attentionItems.map((att) =>
                    att.relatedEntityId === id ? { ...att, completed: true } : att,
                  )
                : state.attentionItems,
            activities: inv
              ? [
                  {
                    id: generateId('act'),
                    clientId: inv.clientId,
                    module: 'finance',
                    type: 'invoice',
                    title: `Invoice ${inv.number} marked ${status}`,
                    description: `${inv.description} · $${inv.amount.toLocaleString()}`,
                    actorName: 'Emily Carter',
                    timestamp: new Date().toISOString(),
                    timestampLabel: 'Just now',
                    meta: status,
                  },
                  ...state.activities,
                ]
              : state.activities,
          }
        }),

      updateCandidateStage: (id, stage) =>
        set((state) => {
          const cand = state.candidates.find((c) => c.id === id)
          const pos = cand ? state.positions.find((p) => p.id === cand.positionId) : undefined
          return {
            candidates: state.candidates.map((c) => (c.id === id ? { ...c, stage } : c)),
            activities: cand
              ? [
                  {
                    id: generateId('act'),
                    clientId: pos?.clientId,
                    module: 'hiring',
                    type: 'hiring',
                    title: `${cand.name} moved to ${stage}`,
                    description: `${pos?.title ?? 'Open position'} candidate pipeline updated.`,
                    actorName: 'James Wilson',
                    timestamp: new Date().toISOString(),
                    timestampLabel: 'Just now',
                    meta: stage,
                  },
                  ...state.activities,
                ]
              : state.activities,
          }
        }),

      toggleCandidateFeedback: (id) =>
        set((state) => {
          const candidates = state.candidates.map((c) =>
            c.id === id ? { ...c, needsFeedback: !c.needsFeedback } : c,
          )
          const remaining = candidates.filter((c) => c.needsFeedback).length
          return {
            candidates,
            attentionItems:
              remaining === 0
                ? state.attentionItems.map((att) =>
                    att.id === 'att-8' ? { ...att, completed: true } : att,
                  )
                : state.attentionItems,
          }
        }),

      addCandidate: (candidate) => {
        const created: CandidateRecord = { ...candidate, id: generateId('cand') }
        set((state) => ({
          candidates: [created, ...state.candidates],
          positions: state.positions.map((p) =>
            p.id === candidate.positionId ? { ...p, applicantsCount: p.applicantsCount + 1 } : p,
          ),
        }))
        return created
      },

      updateDealStage: (id, stage) =>
        set((state) => {
          const deal = state.deals.find((d) => d.id === id)
          const probMap: Record<DealStage, number> = {
            Discovery: 25,
            Qualification: 45,
            Proposal: 65,
            Negotiation: 80,
            Won: 100,
            Lost: 0,
          }
          return {
            deals: state.deals.map((d) =>
              d.id === id
                ? {
                    ...d,
                    stage,
                    probability: probMap[stage],
                    lastTouch: new Date().toISOString().slice(0, 10),
                  }
                : d,
            ),
            attentionItems:
              stage === 'Won' || stage === 'Lost'
                ? state.attentionItems.map((att) =>
                    att.relatedEntityId === id ? { ...att, completed: true } : att,
                  )
                : state.attentionItems,
            activities: deal
              ? [
                  {
                    id: generateId('act'),
                    clientId: deal.clientId,
                    module: 'sales',
                    type: 'sales',
                    title: `Deal moved to ${stage}: ${deal.title}`,
                    description: `Pipeline probability updated to ${probMap[stage]}%.`,
                    actorName: 'Daniel Brooks',
                    timestamp: new Date().toISOString(),
                    timestampLabel: 'Just now',
                    meta: stage,
                  },
                  ...state.activities,
                ]
              : state.activities,
          }
        }),

      addDeal: (deal) => {
        const created: DealRecord = {
          ...deal,
          id: generateId('deal'),
          lastTouch: new Date().toISOString().slice(0, 10),
        }
        set((state) => ({
          deals: [created, ...state.deals],
          activities: [
            {
              id: generateId('act'),
              clientId: created.clientId,
              module: 'sales',
              type: 'sales',
              title: `New opportunity created: ${created.title}`,
              description: `${created.type} · $${created.value.toLocaleString()}`,
              actorName: 'Daniel Brooks',
              timestamp: new Date().toISOString(),
              timestampLabel: 'Just now',
              meta: created.stage,
            },
            ...state.activities,
          ],
        }))
        return created
      },

      markNotificationRead: (id) =>
        set((state) => ({
          notifications: state.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
        })),

      markAllNotificationsRead: () =>
        set((state) => ({
          notifications: state.notifications.map((n) => ({ ...n, read: true })),
        })),

      resetDemoData: () => set({ ...createSeedState() }),
    }),
    {
      name: 'nexora-workspace-state-v2',
      version: 2,
    },
  ),
)
