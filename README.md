# NEXORA — Unified Business Operations Platform

NEXORA brings five core operational workflows—**Projects, Clients, Finance, Hiring, and Sales**—into a single, cohesive B2B SaaS platform built with a shared design system, role-based access control, an actionable daily overview, and a signature **Client Meeting Preparation** screen.

> Built as a take-home frontend engineering assignment focused on product thinking, information architecture, reusable component craft, and real interactive workflows.

---

## Problem Statement

Growing agencies and service-driven B2B teams frequently juggle five disconnected tools for delivery, client communications, invoicing, recruiting, and sales. That fragmentation creates three costly gaps:

1. **No unified daily focus** — leaders and operators lose time hunting across tabs to see what needs action today.
2. **Poor call readiness** — preparing for a client meeting means piecing together emails, project boards, overdue invoices, hiring status, and expansion deals manually.
3. **One-size-fits-all clutter** — team members who only work in a subset of modules (for example, an `EDITOR` who only needs Projects and Clients) are overwhelmed by irrelevant menus.

NEXORA solves all three inside one consistent, role-aware workspace.

---

## Key Features

### 1. Daily Overview (`/dashboard`)
- Live-computed KPI cards across **Active Projects, Active Clients, Outstanding Invoices, Open Positions, and Pipeline Value**.
- **Needs Your Attention** unified action feed spanning all five modules with filters (`All`, `Waiting on us`, `Waiting on client`, `Overdue`), snoozing, completion toggles, and contextual links.
- **Business Overview** featuring Recharts revenue visualization, sales pipeline breakdown, hiring stage progress, upcoming project deadlines, and recent workspace activity.

### 2. Signature Screen: Client Meeting Preparation (`/clients/:clientId/meeting-prep`)
Designed for the scenario: *"We have a call with a client in 10 minutes."*
- **Client Header**: Company identity, primary contact details, owner, health status, next meeting, contract value, and quick actions (`Email`, `Add Note`, `Copy Summary`, `Create Task`).
- **Client's Last Message (Above the Fold)**: Prominently displayed directly beneath the header with full quote, sender, communication channel, subject, and timestamp—never buried inside a timeline.
- **Two Differentiated Action Panels**:
  - **Waiting on Client** (subtle amber treatment) — approvals, payments, and signatures owned by the client.
  - **Waiting on Us** (subtle blue treatment) — internal deliverables, revisions, and responses owed by the team.
- **Five-Module Consolidation**: Projects (with milestone progress bars), Finance (contract summary + invoice table), Sales (upsells, renewals, pipeline probability), Hiring (linked positions & candidates, with a polished empty state when none apply), and a unified Activity Timeline.
- **Meeting Prep Summary**: Objective, discussion topics, outstanding decisions, potential risks, recommended next steps, auto-saved live call scratchpad, structured note entry, and one-click clipboard copy.

### 3. Role-Based Navigation & Route Guards
Switch seamlessly between four demo roles using the **profile menu (bottom-left)**, **top-right role menu**, or **Settings → Role-Based Access Matrix**:

| Role | Demo User | Accessible Modules |
| --- | --- | --- |
| **ADMIN** | Alex Morgan | Projects, Clients, Finance, Hiring, Sales, Design System |
| **EDITOR** | David Miller | **Projects, Clients**, Design System |
| **FINANCE** | Emily Carter | Projects, Clients, Finance, Design System |
| **RECRUITER** | James Wilson | Projects, Hiring, Design System |

Unauthorized direct routes (e.g., visiting `/finance` or `/sales` as `EDITOR`) render a structured **Access Denied** screen with context and quick recovery—navigation is never merely hidden visually.

### 4. All Five Business Modules
- **Projects (`/projects`)** — Sortable table, status/search filters, interactive **Project Detail Drawer** with status updates and clickable milestone checklists.
- **Clients (`/clients`, `/clients/:clientId`)** — Directory with relationship health, lifetime value, last interaction, Add Client modal, and prominent **Prepare for call** triggers.
- **Finance (`/finance`)** — Revenue vs. invoiced Recharts bar chart, invoice table, status reconciliation (`Mark paid`), and **Create Invoice** modal validated with React Hook Form + Zod.
- **Hiring (`/hiring`)** — Open positions grid linked to client projects, filterable candidate table, inline stage updates, and interview feedback completion.
- **Sales (`/sales`)** — Pipeline KPIs, stage funnel chart, inline deal stage transitions, and New Opportunity creation.

### 5. Dedicated Design System Page (`/design-system`)
Living documentation powered by the **exact reusable components** used across the app:
- **Color Tokens** (with CSS custom property names and click-to-copy hex swatches)
- **Typography Scale** (Display through Caption with sizes, weights, and line heights)
- **Spacing Scale** (4px to 64px base grid)
- **8 Core Reusable Components**: Button, Input, Table Row, Status Tag, Card (KPI, Info, Interactive), Tabs, Empty State, and Alert.

### 6. Additional Craft Details
- **Global Search (`⌘K` / `Ctrl+K`)** filtered to active role permissions.
- **Quick Create Modal** for tasks and new projects (React Hook Form + Zod).
- **Light & Dark Mode** using semantic CSS custom properties.
- **Persistent Demo State** via Zustand `persist` middleware in `localStorage` (with a safe reset confirmation in Settings).
- **Responsive Shell** with desktop fixed sidebar, mobile slide-over drawer, and horizontally scrollable tables.

---

## Tech Stack

- **Framework**: React 19, Vite, TypeScript (strict mode)
- **Styling**: Tailwind CSS v4 with semantic CSS custom properties
- **UI Primitives**: Radix UI (shadcn/ui architecture) + `class-variance-authority` + `lucide-react`
- **Routing**: React Router DOM v7
- **State & Persistence**: Zustand with `localStorage` persistence
- **Charts**: Recharts
- **Tables**: TanStack React Table v8
- **Forms & Validation**: React Hook Form + Zod
- **Utilities**: `date-fns`, `clsx`, `tailwind-merge`

---

## Architecture

```text
src/
├── app/
│   ├── App.tsx                 # Root composition
│   ├── router.tsx              # Protected route map
│   └── providers/              # ThemeProvider, ToastProvider
├── components/
│   ├── ui/                     # Reusable Radix/shadcn-style primitives
│   ├── shared/                 # StatusTag, AlertBanner, EmptyState, KpiCard, RouteGuard, AccessDenied
│   ├── data-display/           # TanStack DataTable wrapper
│   └── layout/                 # AppShell, Sidebar, TopHeader, GlobalSearchModal, QuickCreateModal
├── design-system/
│   ├── tokens/tokens.ts        # Color, typography, and spacing token definitions
│   └── DesignSystemPage.tsx    # Interactive design system documentation
├── features/
│   ├── dashboard/              # Home / Daily Overview
│   ├── clients/                # Directory & Client Profile
│   ├── meeting-prep/           # Signature Client Meeting Preparation screen
│   ├── projects/               # Projects & Detail Drawer
│   ├── finance/                # Revenue & Invoice Management
│   ├── hiring/                 # Positions & Candidate Pipeline
│   ├── sales/                  # Opportunities & Funnel
│   └── settings/               # Role Matrix, Theme, Data Reset
├── data/
│   ├── mock/                   # Interconnected domain datasets
│   └── seed.ts                 # Centralized seed factory
├── lib/                        # Permissions, formatters, cn/helpers
├── store/                      # Zustand persisted store
├── styles/globals.css          # Semantic tokens & Tailwind v4 theme
└── types/index.ts              # Shared domain TypeScript interfaces
```

---

## Local Development

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Type-check and build for production
npm run build

# Preview production build locally
npm run preview
```

### Demo Role Switching
No login credentials are required. Use the **Role Switcher** in:
1. Bottom-left user profile menu in the sidebar
2. Top-right role badge menu in the header
3. **Settings → Role-Based Access Matrix**

Recommended reviewer walkthrough:
1. Start as **Admin** on `/dashboard` to inspect cross-module KPIs and Needs Your Attention.
2. Click **Acme call in 10 min** (or open **Clients → Prepare for call** on Acme Corporation).
3. Switch to **Editor** to verify that only **Projects**, **Clients**, and **Design System** remain visible, and try navigating to `/finance` to verify the route-level **Access Denied** guard.
4. Visit `/design-system` to inspect live tokens and all 8 core components.

---

## Live Links

- **Live Demo (Netlify)**: https://nexora-ops-platform.netlify.app
- **GitHub Repository**: https://github.com/sumitkshatrya/nexora-ops-platform

---

## Deployment (Netlify)

This repository includes both `netlify.toml` and `public/_redirects` configured for SPA fallback routing (`/* -> /index.html 200`).

To deploy manually via Netlify CLI:
```bash
npm run build
npx netlify-cli deploy --prod --dir=dist
```

---

## AI Tools Disclosure

In the interest of full transparency, AI assistance (**Antigravity** powered by Gemini) was used during development for:
- Initial project architecture planning and TypeScript domain modeling.
- UI/UX layout exploration and semantic design token structuring.
- Component scaffolding and implementation assistance.
- Generating cohesive, interconnected sample data across the five modules.
- TypeScript/build verification, debugging, and documentation drafting.

All generated code, interactions, and styling were reviewed and refined to satisfy the assignment's architectural, accessibility, and product craftsmanship standards.
