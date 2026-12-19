import {
  INITIAL_ACTIVITIES,
  INITIAL_ATTENTION_ITEMS,
  INITIAL_MEETING_BRIEFS,
  INITIAL_MEETING_NOTES,
  INITIAL_NOTIFICATIONS,
} from '@/data/mock/attention'
import { INITIAL_CLIENTS } from '@/data/mock/clients'
import { INITIAL_INVOICES, REVENUE_HISTORY } from '@/data/mock/finance'
import { INITIAL_CANDIDATES, INITIAL_POSITIONS } from '@/data/mock/hiring'
import { INITIAL_PROJECTS } from '@/data/mock/projects'
import { INITIAL_DEALS } from '@/data/mock/sales'
import { TEAM_MEMBERS, WORKSPACES } from '@/data/mock/team'

export { TEAM_MEMBERS, WORKSPACES, REVENUE_HISTORY }

export function createSeedState() {
  return {
    activeWorkspaceId: WORKSPACES[0].id,
    activeRole: 'ADMIN' as const,
    clients: INITIAL_CLIENTS,
    projects: INITIAL_PROJECTS,
    invoices: INITIAL_INVOICES,
    positions: INITIAL_POSITIONS,
    candidates: INITIAL_CANDIDATES,
    deals: INITIAL_DEALS,
    attentionItems: INITIAL_ATTENTION_ITEMS,
    activities: INITIAL_ACTIVITIES,
    meetingNotes: INITIAL_MEETING_NOTES,
    meetingBriefs: INITIAL_MEETING_BRIEFS,
    notifications: INITIAL_NOTIFICATIONS,
  }
}
