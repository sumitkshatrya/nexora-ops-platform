import { Navigate, createBrowserRouter } from 'react-router-dom'
import { AppShell } from '@/components/layout/AppShell'
import { RouteGuard } from '@/components/shared/RouteGuard'
import { DashboardPage } from '@/features/dashboard/DashboardPage'
import { ProjectsPage } from '@/features/projects/ProjectsPage'
import { ClientsPage } from '@/features/clients/ClientsPage'
import { ClientDetailPage } from '@/features/clients/ClientDetailPage'
import { MeetingPrepPage } from '@/features/meeting-prep/MeetingPrepPage'
import { FinancePage } from '@/features/finance/FinancePage'
import { HiringPage } from '@/features/hiring/HiringPage'
import { SalesPage } from '@/features/sales/SalesPage'
import { SettingsPage } from '@/features/settings/SettingsPage'
import { DesignSystemPage } from '@/design-system/DesignSystemPage'

export const router = createBrowserRouter([
  {
    path: '/',
    element: <AppShell />,
    children: [
      { index: true, element: <Navigate to="/dashboard" replace /> },
      {
        path: 'dashboard',
        element: (
          <RouteGuard module="dashboard">
            <DashboardPage />
          </RouteGuard>
        ),
      },
      {
        path: 'projects',
        element: (
          <RouteGuard module="projects">
            <ProjectsPage />
          </RouteGuard>
        ),
      },
      {
        path: 'clients',
        element: (
          <RouteGuard module="clients">
            <ClientsPage />
          </RouteGuard>
        ),
      },
      {
        path: 'clients/:clientId',
        element: (
          <RouteGuard module="clients">
            <ClientDetailPage />
          </RouteGuard>
        ),
      },
      {
        path: 'clients/:clientId/meeting-prep',
        element: (
          <RouteGuard module="clients">
            <MeetingPrepPage />
          </RouteGuard>
        ),
      },
      {
        path: 'finance',
        element: (
          <RouteGuard module="finance">
            <FinancePage />
          </RouteGuard>
        ),
      },
      {
        path: 'hiring',
        element: (
          <RouteGuard module="hiring">
            <HiringPage />
          </RouteGuard>
        ),
      },
      {
        path: 'sales',
        element: (
          <RouteGuard module="sales">
            <SalesPage />
          </RouteGuard>
        ),
      },
      {
        path: 'design-system',
        element: (
          <RouteGuard module="design-system">
            <DesignSystemPage />
          </RouteGuard>
        ),
      },
      {
        path: 'settings',
        element: (
          <RouteGuard module="settings">
            <SettingsPage />
          </RouteGuard>
        ),
      },
      { path: '*', element: <Navigate to="/dashboard" replace /> },
    ],
  },
])
