import type { TeamMember, WorkspaceOption } from '@/types'

export const WORKSPACES: WorkspaceOption[] = [
  { id: 'ws-nexora-core', name: 'Nexora Digital', plan: 'Enterprise', memberCount: 34 },
  { id: 'ws-nexora-eu', name: 'Nexora EMEA', plan: 'Business', memberCount: 16 },
  { id: 'ws-nexora-labs', name: 'Nexora Labs', plan: 'Pro', memberCount: 9 },
]

export const TEAM_MEMBERS: TeamMember[] = [
  {
    id: 'tm-alex',
    name: 'Alex Morgan',
    title: 'Workspace Admin',
    email: 'alex.morgan@nexora.io',
    role: 'ADMIN',
    department: 'Operations',
    avatarColor: '#4F46E5',
  },
  {
    id: 'tm-maya',
    name: 'Maya Patel',
    title: 'Account Manager',
    email: 'maya.patel@nexora.io',
    role: 'EDITOR',
    department: 'Client Success',
    avatarColor: '#7C3AED',
  },
  {
    id: 'tm-david',
    name: 'David Miller',
    title: 'Project Manager',
    email: 'david.miller@nexora.io',
    role: 'EDITOR',
    department: 'Delivery',
    avatarColor: '#0EA5E9',
  },
  {
    id: 'tm-emily',
    name: 'Emily Carter',
    title: 'Finance Manager',
    email: 'emily.carter@nexora.io',
    role: 'FINANCE',
    department: 'Finance',
    avatarColor: '#16A34A',
  },
  {
    id: 'tm-james',
    name: 'James Wilson',
    title: 'Talent Lead',
    email: 'james.wilson@nexora.io',
    role: 'RECRUITER',
    department: 'People & Hiring',
    avatarColor: '#D97706',
  },
  {
    id: 'tm-chloe',
    name: 'Chloe Park',
    title: 'Senior Product Designer',
    email: 'chloe.park@nexora.io',
    role: 'EDITOR',
    department: 'Design',
    avatarColor: '#EC4899',
  },
  {
    id: 'tm-daniel',
    name: 'Daniel Brooks',
    title: 'Enterprise Account Executive',
    email: 'daniel.brooks@nexora.io',
    role: 'ADMIN',
    department: 'Sales',
    avatarColor: '#2563EB',
  },
]

export function getTeamMember(id: string): TeamMember | undefined {
  return TEAM_MEMBERS.find((member) => member.id === id)
}
