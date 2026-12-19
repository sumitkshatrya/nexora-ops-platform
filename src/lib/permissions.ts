import type { ModuleKey, RoleKey } from '@/types'

export interface RoleMeta {
  key: RoleKey
  label: string
  shortLabel: string
  description: string
  userName: string
  userEmail: string
  userTitle: string
  avatarColor: string
  allowedModules: ModuleKey[]
  badgeTone: 'brand' | 'info' | 'success' | 'warning'
}

export const ROLE_CONFIG: Record<RoleKey, RoleMeta> = {
  ADMIN: {
    key: 'ADMIN',
    label: 'Workspace Admin',
    shortLabel: 'Admin',
    description: 'Full access across Projects, Clients, Finance, Hiring, Sales, and Design System.',
    userName: 'Alex Morgan',
    userEmail: 'alex.morgan@nexora.io',
    userTitle: 'Workspace Admin',
    avatarColor: '#4F46E5',
    allowedModules: [
      'dashboard',
      'projects',
      'clients',
      'finance',
      'hiring',
      'sales',
      'design-system',
      'settings',
    ],
    badgeTone: 'brand',
  },
  EDITOR: {
    key: 'EDITOR',
    label: 'Editor',
    shortLabel: 'Editor',
    description: 'Focused delivery view with access only to Projects, Clients, and Design System.',
    userName: 'David Miller',
    userEmail: 'david.miller@nexora.io',
    userTitle: 'Project Manager',
    avatarColor: '#0EA5E9',
    allowedModules: ['dashboard', 'projects', 'clients', 'design-system', 'settings'],
    badgeTone: 'info',
  },
  FINANCE: {
    key: 'FINANCE',
    label: 'Finance Manager',
    shortLabel: 'Finance',
    description: 'Billing and account view with access to Projects, Clients, Finance, and Design System.',
    userName: 'Emily Carter',
    userEmail: 'emily.carter@nexora.io',
    userTitle: 'Finance Manager',
    avatarColor: '#16A34A',
    allowedModules: ['dashboard', 'projects', 'clients', 'finance', 'design-system', 'settings'],
    badgeTone: 'success',
  },
  RECRUITER: {
    key: 'RECRUITER',
    label: 'Recruiter',
    shortLabel: 'Recruiter',
    description: 'Talent operations view with access to Projects, Hiring, and Design System.',
    userName: 'James Wilson',
    userEmail: 'james.wilson@nexora.io',
    userTitle: 'Talent Lead',
    avatarColor: '#D97706',
    allowedModules: ['dashboard', 'projects', 'hiring', 'design-system', 'settings'],
    badgeTone: 'warning',
  },
}

export const ROLE_ORDER: RoleKey[] = ['ADMIN', 'EDITOR', 'FINANCE', 'RECRUITER']

export function canAccessModule(role: RoleKey, module: ModuleKey): boolean {
  return ROLE_CONFIG[role].allowedModules.includes(module)
}

export function getModuleLabel(module: ModuleKey): string {
  switch (module) {
    case 'dashboard':
      return 'Overview'
    case 'projects':
      return 'Projects'
    case 'clients':
      return 'Clients'
    case 'finance':
      return 'Finance'
    case 'hiring':
      return 'Hiring'
    case 'sales':
      return 'Sales'
    case 'design-system':
      return 'Design System'
    case 'settings':
      return 'Settings'
  }
}
