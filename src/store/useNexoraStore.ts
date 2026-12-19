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
  addProject: (project: Omit<ProjectRecord, 'id' | 'milestones' | 'spent'> & { spent?: number }) => void
  updateProjectStatus: (id: string, status: ProjectStatus) => void
  updateProjectProgress: (id: string, progress: number) => void
  toggleProjectMilestone: (projectId: string, milestoneId: string) => void

  // Client actions
  addClient: (client: Omit<ClientRecord, 'id' | 'lastMessage' | 'lastInteraction'>) => void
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
  addCandidate: (candidate: Omit<CandidateRecord, 'id'>) => void

  // Sales actions
  updateDealStage: (id: string, stage: DealStage) => void
  addDeal: (deal: Omit<DealRecord, 'id' | 'lastTouch'>) => void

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

      addProject: (project) =>
        set((state) => {
          const newProject: ProjectRecord = {
            ...project,
            id: generateId('prj'),
            spent: project.spent ?? 0,
            milestones: [
              { id: generateId('ms'), title: 'Kickoff & alignment', dueDate: project.startDate, completed: true },
              { id: generateId('ms'), title: project.nextMilestone, dueDate: project.deadline, completed: false },
            ],
          }
          return {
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
          }
        }),

      updateProjectStatus: (id, status) =>
        set((state) => ({
          projects: state.projects.map((p) =>
            p.id === id ? { ...p, status, progress: status === 'Completed' ? 100 : p.progress } : p,
          ),
        })),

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
        const nextNum = 110 + get().invoices.length
        const newInvoice: InvoiceRecord = {
          ...invoice,
          id: generateId('inv'),
          number: `INV-2026-${nextNum}`,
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
        set((state) => ({
          invoices: state.invoices.map((inv) =>
            inv.id === id
              ? {
                  ...inv,
                  status,
                  paidDate: status === 'Paid' ? new Date().toISOString().slice(0, 10) : inv.paidDate,
                }
              : inv,
          ),
        })),

      updateCandidateStage: (id, stage) =>
        set((state) => ({
          candidates: state.candidates.map((c) => (c.id === id ? { ...c, stage } : c)),
        })),

      toggleCandidateFeedback: (id) =>
        set((state) => ({
          candidates: state.candidates.map((c) =>
            c.id === id ? { ...c, needsFeedback: !c.needsFeedback } : c,
          ),
        })),

      addCandidate: (candidate) =>
        set((state) => ({
          candidates: [{ ...candidate, id: generateId('cand') }, ...state.candidates],
        })),

      updateDealStage: (id, stage) =>
        set((state) => {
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
          }
        }),

      addDeal: (deal) =>
        set((state) => ({
          deals: [
            {
              ...deal,
              id: generateId('deal'),
              lastTouch: new Date().toISOString().slice(0, 10),
            },
            ...state.deals,
          ],
        })),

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
      name: 'nexora-workspace-state-v1',
      version: 1,
    },
  ),
)
