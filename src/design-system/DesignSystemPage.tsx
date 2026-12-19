import { useState } from 'react'
import {
  Building2,
  Copy,
  FolderKanban,
  Inbox,
  Mail,
  Search,
  Sparkles,
  TrendingUp,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { AlertBanner } from '@/components/shared/AlertBanner'
import { EmptyState } from '@/components/shared/EmptyState'
import { KpiCard } from '@/components/shared/KpiCard'
import { PageHeader } from '@/components/shared/PageHeader'
import { StatusTag } from '@/components/shared/StatusTag'
import { UserAvatar } from '@/components/shared/UserAvatar'
import { COLOR_TOKENS, SPACING_TOKENS, TYPOGRAPHY_TOKENS } from '@/design-system/tokens/tokens'
import { cn } from '@/lib/utils'
import { useToast } from '@/app/providers/ToastProvider'

export function DesignSystemPage() {
  const { toast } = useToast()
  const [selectedRow, setSelectedRow] = useState<string>('row-2')
  const [btnLoading, setBtnLoading] = useState(false)

  const copyHex = async (hex: string, name: string) => {
    try {
      await navigator.clipboard.writeText(hex)
    } catch {
      // ignore
    }
    toast({ title: `Copied ${hex}`, description: `${name} token hex value copied.`, variant: 'info' })
  }

  const demoRows = [
    { id: 'row-1', state: 'Default', name: 'Sarah Johnson', company: 'Acme Corporation', color: '#4F46E5', status: 'Active', value: '$285,000' },
    { id: 'row-2', state: 'Selected', name: 'Marcus Chen', company: 'Bright Labs', color: '#0EA5E9', status: 'In Progress', value: '$164,000' },
    { id: 'row-3', state: 'Hover preview', name: 'Priya Nair', company: 'Vertex Digital', color: '#16A34A', status: 'Overdue', value: '$138,000' },
  ]

  return (
    <div className="space-y-8 animate-fade-in">
      <PageHeader
        title="Design System"
        description="Living documentation of the semantic tokens, typography, spacing scale, and eight core reusable components powering every NEXORA module."
        badge={
          <span className="inline-flex items-center gap-1 rounded-full border border-brand-border bg-brand-soft px-2.5 py-0.5 text-[11px] font-semibold text-brand">
            <Sparkles className="h-3 w-3" /> v1.0 Live Components
          </span>
        }
      />

      {/* SECTION A — COLORS */}
      <section aria-labelledby="ds-colors" className="space-y-4">
        <div>
          <h2 id="ds-colors" className="text-[18px] font-semibold tracking-[-0.015em] text-foreground">
            Colors
          </h2>
          <p className="text-[13px] text-muted-foreground">
            Semantic CSS custom properties ensure consistent light and dark mode contrast across components. Click any swatch to copy its hex value.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {COLOR_TOKENS.map((token) => (
            <button
              key={token.name}
              type="button"
              onClick={() => copyHex(token.hex, token.name)}
              className="group overflow-hidden rounded-[var(--radius-lg)] border border-border bg-surface text-left transition-all hover:border-border-strong hover:shadow-[var(--shadow-sm)] cursor-pointer"
            >
              <div
                className="flex h-16 items-end justify-end border-b border-border p-2"
                style={{ backgroundColor: token.hex }}
              >
                <span className="inline-flex items-center gap-1 rounded bg-black/25 px-1.5 py-0.5 text-[10px] font-medium text-white opacity-0 backdrop-blur transition-opacity group-hover:opacity-100">
                  <Copy className="h-2.5 w-2.5" /> Copy
                </span>
              </div>
              <div className="p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[13px] font-semibold text-foreground">{token.name}</span>
                  <span className="font-mono text-[11px] text-muted-foreground">{token.hex}</span>
                </div>
                <p className="mt-0.5 font-mono text-[10px] text-brand">{token.cssVar}</p>
                <p className="mt-1 text-[11px] leading-4 text-subtle-foreground">{token.usage}</p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* SECTION B — TYPOGRAPHY */}
      <section aria-labelledby="ds-typography" className="space-y-4">
        <div>
          <h2 id="ds-typography" className="text-[18px] font-semibold tracking-[-0.015em] text-foreground">
            Typography
          </h2>
          <p className="text-[13px] text-muted-foreground">
            Inter sans-serif scale engineered for crisp information density and tabular numeric alignment.
          </p>
        </div>

        <Card className="divide-y divide-border overflow-hidden p-0">
          {TYPOGRAPHY_TOKENS.map((t) => (
            <div
              key={t.label}
              className="flex flex-col gap-2 px-5 py-4 lg:flex-row lg:items-center lg:justify-between"
            >
              <div className="flex shrink-0 items-center gap-4 lg:w-64">
                <span className="w-24 text-[12px] font-semibold text-foreground">{t.label}</span>
                <span className="font-mono text-[11px] text-subtle-foreground">
                  {t.size} / {t.lineHeight} · w{t.weight}
                </span>
              </div>
              <p className={cn('min-w-0 flex-1 truncate text-foreground', t.className)}>
                {t.sample}
              </p>
            </div>
          ))}
        </Card>
      </section>

      {/* SECTION C — SPACING */}
      <section aria-labelledby="ds-spacing" className="space-y-4">
        <div>
          <h2 id="ds-spacing" className="text-[18px] font-semibold tracking-[-0.015em] text-foreground">
            Spacing Scale
          </h2>
          <p className="text-[13px] text-muted-foreground">
            4px base grid used consistently for gaps, card padding, and page rhythm.
          </p>
        </div>

        <Card className="divide-y divide-border p-0">
          {SPACING_TOKENS.map((sp) => (
            <div key={sp.name} className="flex flex-wrap items-center gap-4 px-5 py-3">
              <span className="w-20 font-mono text-[12px] font-medium text-foreground">{sp.name}</span>
              <span className="w-24 tabular-nums text-[12px] text-muted-foreground">
                {sp.px}px ({sp.rem})
              </span>
              <div className="flex min-w-[120px] flex-1 items-center">
                <div
                  className="h-3 rounded-sm bg-brand/80"
                  style={{ width: `${sp.px * 3}px`, maxWidth: '100%' }}
                />
              </div>
              <span className="text-[12px] text-subtle-foreground">{sp.usage}</span>
            </div>
          ))}
        </Card>
      </section>

      {/* SECTION D — CORE COMPONENTS (8 reusable primitives) */}
      <section aria-labelledby="ds-components" className="space-y-5">
        <div>
          <h2 id="ds-components" className="text-[18px] font-semibold tracking-[-0.015em] text-foreground">
            Core Components
          </h2>
          <p className="text-[13px] text-muted-foreground">
            Every component rendered below is imported from the shared library and used directly across Home, Clients, Meeting Prep, Projects, Finance, Hiring, and Sales.
          </p>
        </div>

        {/* 1. Button */}
        <Card>
          <CardHeader>
            <CardTitle>1. Button</CardTitle>
            <CardDescription>Primary, Secondary, Outline, Ghost, Destructive, Loading, and Disabled states.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap items-center gap-2.5">
            <Button variant="primary">Primary</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="outline">Outline</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="destructive">Destructive</Button>
            <Button variant="soft">Soft Brand</Button>
            <Button
              variant="primary"
              loading={btnLoading}
              onClick={() => {
                setBtnLoading(true)
                window.setTimeout(() => setBtnLoading(false), 1200)
              }}
            >
              {btnLoading ? 'Saving...' : 'Click to Load'}
            </Button>
            <Button variant="primary" loading>Loading</Button>
            <Button variant="outline" disabled>Disabled</Button>
          </CardContent>
        </Card>

        {/* 2. Input */}
        <Card>
          <CardHeader>
            <CardTitle>2. Input</CardTitle>
            <CardDescription>Default, focused ring, validation error, disabled, and icon-adorned fields.</CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="mb-1 block text-[12px] font-medium text-foreground">Default</label>
              <Input placeholder="Enter client name..." />
            </div>
            <div>
              <label className="mb-1 block text-[12px] font-medium text-foreground">Focused preview</label>
              <Input
                defaultValue="Acme Corporation"
                className="border-brand ring-2 ring-brand/20"
              />
            </div>
            <div>
              <label className="mb-1 block text-[12px] font-medium text-foreground">Error state</label>
              <Input
                defaultValue="invalid-email@"
                error="Please enter a valid work email address."
              />
            </div>
            <div>
              <label className="mb-1 block text-[12px] font-medium text-foreground">Disabled</label>
              <Input disabled defaultValue="Read-only workspace ID" />
            </div>
            <div>
              <label className="mb-1 block text-[12px] font-medium text-foreground">Leading icon</label>
              <Input leadingIcon={<Search className="h-4 w-4" />} placeholder="Search records..." />
            </div>
            <div>
              <label className="mb-1 block text-[12px] font-medium text-foreground">Both icons</label>
              <Input
                leadingIcon={<Mail className="h-4 w-4" />}
                trailingIcon={<span className="text-[10px] font-semibold text-success">Verified</span>}
                defaultValue="sarah.johnson@acmecorp.com"
                readOnly
              />
            </div>
          </CardContent>
        </Card>

        {/* 3. Table Row */}
        <Card>
          <CardHeader>
            <CardTitle>3. Table Row</CardTitle>
            <CardDescription>Click a row to toggle the selected state. Supports hover, avatars, status tags, and tabular values.</CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto border-t border-border">
              <table className="w-full text-left text-[13px]">
                <thead className="border-b border-border bg-surface-muted/60 text-[11px] font-semibold uppercase tracking-[0.04em] text-muted-foreground">
                  <tr>
                    <th className="px-5 py-2.5">Contact</th>
                    <th className="px-5 py-2.5">Row State</th>
                    <th className="px-5 py-2.5">Status</th>
                    <th className="px-5 py-2.5 text-right">Account Value</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {demoRows.map((row) => {
                    const isSelected = selectedRow === row.id
                    return (
                      <tr
                        key={row.id}
                        onClick={() => setSelectedRow(row.id)}
                        className={cn(
                          'cursor-pointer transition-colors',
                          isSelected ? 'bg-brand-soft/60' : 'hover:bg-surface-hover',
                        )}
                      >
                        <td className="px-5 py-3">
                          <div className="flex items-center gap-2.5">
                            <UserAvatar name={row.name} color={row.color} size="sm" />
                            <div>
                              <p className="font-semibold text-foreground">{row.name}</p>
                              <p className="text-[12px] text-muted-foreground">{row.company}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-3 text-muted-foreground">
                          {isSelected ? 'Selected' : row.id === 'row-3' ? 'Hover to preview' : 'Default'}
                        </td>
                        <td className="px-5 py-3">
                          <StatusTag status={row.status} size="sm" />
                        </td>
                        <td className="px-5 py-3 text-right tabular-nums font-semibold text-foreground">
                          {row.value}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {/* 4. Status Tag */}
        <Card>
          <CardHeader>
            <CardTitle>4. Status Tag</CardTitle>
            <CardDescription>Consistent semantic pills across projects, clients, invoices, deals, and candidates.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap items-center gap-2.5">
            <StatusTag status="Active" />
            <StatusTag status="Pending" />
            <StatusTag status="Completed" />
            <StatusTag status="Overdue" />
            <StatusTag status="Cancelled" />
            <StatusTag status="In Progress" />
          </CardContent>
        </Card>

        {/* 5. Card */}
        <Card>
          <CardHeader>
            <CardTitle>5. Card</CardTitle>
            <CardDescription>KPI metric card, information card, and clickable interactive card.</CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <KpiCard
              label="KPI Card Example"
              value="$285k"
              delta="+18.4%"
              deltaTone="positive"
              helper="vs last quarter"
              icon={TrendingUp}
              iconTone="brand"
            />
            <Card className="p-4">
              <div className="flex items-center gap-2 text-foreground">
                <Building2 className="h-4 w-4 text-info" />
                <h4 className="text-[14px] font-semibold">Information Card</h4>
              </div>
              <p className="mt-1.5 text-[13px] leading-5 text-muted-foreground">
                Used for summaries, client briefs, and contextual side panels with subtle borders and balanced whitespace.
              </p>
            </Card>
            <Card
              interactive
              className="p-4"
              onClick={() => toast({ title: 'Interactive card clicked', variant: 'info' })}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-foreground">
                  <FolderKanban className="h-4 w-4 text-success" />
                  <h4 className="text-[14px] font-semibold">Interactive Card</h4>
                </div>
                <StatusTag status="Active" size="sm" />
              </div>
              <p className="mt-1.5 text-[13px] leading-5 text-muted-foreground">
                Subtle border and shadow elevation on hover. Click to test feedback.
              </p>
            </Card>
          </CardContent>
        </Card>

        {/* 6. Tabs */}
        <Card>
          <CardHeader>
            <CardTitle>6. Tabs</CardTitle>
            <CardDescription>Pill and underline variants with default, active, and disabled states.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <Tabs defaultValue="overview">
              <TabsList>
                <TabsTrigger value="overview">Overview (Active)</TabsTrigger>
                <TabsTrigger value="activity">Activity</TabsTrigger>
                <TabsTrigger value="disabled" disabled>
                  Archived (Disabled)
                </TabsTrigger>
              </TabsList>
              <TabsContent value="overview">
                <p className="text-[13px] text-muted-foreground">
                  Pill tabs work cleanly inside modals, drawers, and compact filter headers.
                </p>
              </TabsContent>
              <TabsContent value="activity">
                <p className="text-[13px] text-muted-foreground">
                  Timeline updates appear here when switching to the Activity tab.
                </p>
              </TabsContent>
            </Tabs>

            <Tabs defaultValue="projects">
              <TabsList variant="underline">
                <TabsTrigger value="projects" variant="underline">Projects</TabsTrigger>
                <TabsTrigger value="finance" variant="underline">Finance</TabsTrigger>
                <TabsTrigger value="locked" variant="underline" disabled>
                  Restricted
                </TabsTrigger>
              </TabsList>
              <TabsContent value="projects">
                <p className="text-[13px] text-muted-foreground">
                  Underline tabs are ideal for full-width section switching.
                </p>
              </TabsContent>
              <TabsContent value="finance">
                <p className="text-[13px] text-muted-foreground">
                  Invoice and revenue summaries render below the active underline rule.
                </p>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>

        {/* 7. Empty State */}
        <Card>
          <CardHeader>
            <CardTitle>7. Empty State</CardTitle>
            <CardDescription>Polished guidance when a view or filter has no records yet.</CardDescription>
          </CardHeader>
          <CardContent>
            <EmptyState
              icon={Inbox}
              title="No hiring records linked"
              description="There are currently no open positions or active candidates tied to this client account. Create a requisition to start building a pipeline."
              actionLabel="Create requisition"
              onAction={() => toast({ title: 'Action triggered from Empty State', variant: 'info' })}
            />
          </CardContent>
        </Card>

        {/* 8. Alert */}
        <Card>
          <CardHeader>
            <CardTitle>8. Alert</CardTitle>
            <CardDescription>Success, Warning, Error, and Information contextual banners.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <AlertBanner
              variant="success"
              title="Invoice payment reconciled"
              description="INV-2026-102 ($58,000) from Acme Corporation has been marked paid."
            />
            <AlertBanner
              variant="warning"
              title="Waiting on client approval"
              description="Design sign-off for the homepage pricing block is pending from Sarah Johnson."
            />
            <AlertBanner
              variant="error"
              title="Milestone overdue"
              description="Mobile Application Development checkout revision passed its Dec 16 deadline."
            />
            <AlertBanner
              variant="info"
              title="Meeting preparation ready"
              description="All five business modules have been consolidated into Acme Corporation’s call brief."
            />
          </CardContent>
        </Card>
      </section>
    </div>
  )
}
