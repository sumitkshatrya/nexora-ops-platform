export type RoleKey = 'ADMIN' | 'EDITOR' | 'FINANCE' | 'RECRUITER'

export type ModuleKey =
  | 'dashboard'
  | 'projects'
  | 'clients'
  | 'finance'
  | 'hiring'
  | 'sales'
  | 'design-system'
  | 'settings'

export type Priority = 'Low' | 'Medium' | 'High' | 'Urgent'

export type WaitingSide = 'us' | 'client'

export type ProjectStatus = 'Active' | 'In Progress' | 'Pending' | 'Completed' | 'Overdue' | 'Cancelled'
export type ClientStatus = 'Active' | 'Pending' | 'In Progress' | 'At Risk' | 'Churned'
export type AccountHealth = 'Healthy' | 'Needs Attention' | 'At Risk'
export type InvoiceStatus = 'Paid' | 'Pending' | 'Overdue' | 'Draft' | 'Cancelled'
export type JobStatus = 'Active' | 'Pending' | 'Completed' | 'Cancelled'
export type CandidateStage = 'Applied' | 'Screening' | 'Interview' | 'Offer' | 'Hired' | 'Rejected'
export type DealStage = 'Discovery' | 'Qualification' | 'Proposal' | 'Negotiation' | 'Won' | 'Lost'

export interface TeamMember {
  id: string
  name: string
  title: string
  email: string
  role: RoleKey
  department: string
  avatarColor: string
}

export interface ClientLastMessage {
  id: string
  content: string
  fromName: string
  fromRole: string
  channel: 'Email' | 'Slack' | 'Call Summary' | 'Portal'
  receivedLabel: string
  timestamp: string
  subject?: string
}

export interface ClientRecord {
  id: string
  name: string
  shortCode: string
  industry: string
  website: string
  location: string
  logoColor: string
  primaryContact: string
  contactTitle: string
  email: string
  phone: string
  accountManagerId: string
  clientSince: string
  status: 'Active' | 'Pending' | 'Completed' | 'Overdue' | 'Cancelled'
  health: AccountHealth
  contractValue: number
  renewalDate: string
  lastInteraction: string
  lastInteractionChannel: 'Email' | 'Meeting' | 'Slack' | 'Call'
  nextMeeting: string
  nextMeetingTitle: string
  lastMessage: ClientLastMessage
  tags: string[]
  summaryNote: string
}

export interface ProjectMilestone {
  id: string
  title: string
  dueDate: string
  completed: boolean
}

export interface ProjectRecord {
  id: string
  name: string
  code: string
  clientId: string
  managerId: string
  description: string
  status: ProjectStatus
  priority: Priority
  progress: number
  budget: number
  spent: number
  startDate: string
  deadline: string
  nextMilestone: string
  teamIds: string[]
  milestones: ProjectMilestone[]
  tags: string[]
}

export interface InvoiceRecord {
  id: string
  number: string
  clientId: string
  projectId: string
  description: string
  amount: number
  issueDate: string
  dueDate: string
  paidDate?: string
  status: InvoiceStatus
  paymentMethod: string
}

export interface JobPosition {
  id: string
  title: string
  department: string
  location: string
  type: 'Full-time' | 'Contract'
  status: JobStatus
  hiringManagerId: string
  clientId?: string
  projectId?: string
  openings: number
  applicantsCount: number
  priority: Priority
  salaryRange: string
  postedDate: string
}

export interface CandidateRecord {
  id: string
  name: string
  email: string
  positionId: string
  stage: CandidateStage
  rating: number
  source: string
  appliedDate: string
  nextStep: string
  interviewerId: string
  needsFeedback: boolean
  notes: string
}

export interface DealRecord {
  id: string
  title: string
  clientId: string
  ownerId: string
  value: number
  stage: DealStage
  probability: number
  type: 'New Business' | 'Upsell' | 'Renewal' | 'Expansion'
  expectedClose: string
  lastTouch: string
  notes: string
}

export interface AttentionItem {
  id: string
  module: Exclude<ModuleKey, 'dashboard' | 'design-system' | 'settings'>
  title: string
  description: string
  clientId?: string
  relatedEntityId?: string
  relatedRoute: string
  relatedPerson: string
  ownerId: string
  dueDate: string
  priority: Priority
  waitingOn: WaitingSide
  isOverdue: boolean
  completed: boolean
  snoozedUntil?: string
  actionLabel: string
}

export interface ActivityEvent {
  id: string
  clientId?: string
  module: Exclude<ModuleKey, 'dashboard' | 'design-system' | 'settings'>
  type: 'email' | 'meeting' | 'project' | 'invoice' | 'sales' | 'hiring' | 'note'
  title: string
  description: string
  actorName: string
  timestamp: string
  timestampLabel: string
  meta?: string
}

export interface MeetingNote {
  id: string
  clientId: string
  authorName: string
  content: string
  createdAt: string
  category: 'Note' | 'Decision' | 'Follow-up'
}

export interface MeetingPrepBrief {
  clientId: string
  objective: string
  discussionTopics: string[]
  outstandingDecisions: string[]
  risks: string[]
  nextSteps: string[]
  scratchpad: string
}

export interface AppNotification {
  id: string
  title: string
  description: string
  module: Exclude<ModuleKey, 'design-system' | 'settings'>
  route: string
  timestampLabel: string
  read: boolean
}

export interface WorkspaceOption {
  id: string
  name: string
  plan: string
  memberCount: number
}
