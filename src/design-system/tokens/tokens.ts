export interface ColorToken {
  name: string
  cssVar: string
  hex: string
  usage: string
  group: 'Brand' | 'Neutral' | 'Semantic'
}

export const COLOR_TOKENS: ColorToken[] = [
  { name: 'Brand Primary', cssVar: '--color-brand', hex: '#4F46E5', usage: 'Primary CTAs, active nav, focus rings', group: 'Brand' },
  { name: 'Brand Hover', cssVar: '--color-brand-hover', hex: '#4338CA', usage: 'Interactive hover states', group: 'Brand' },
  { name: 'Brand Soft', cssVar: '--color-brand-soft', hex: '#EEF2FF', usage: 'Active pills, selected rows, highlights', group: 'Brand' },
  { name: 'Background', cssVar: '--color-bg', hex: '#F8FAFC', usage: 'Application canvas background', group: 'Neutral' },
  { name: 'Surface', cssVar: '--color-surface', hex: '#FFFFFF', usage: 'Cards, tables, modals, drawers, sidebar', group: 'Neutral' },
  { name: 'Text Primary', cssVar: '--color-text', hex: '#172033', usage: 'Headings, table values, primary copy', group: 'Neutral' },
  { name: 'Text Secondary', cssVar: '--color-text-secondary', hex: '#667085', usage: 'Descriptions, labels, metadata', group: 'Neutral' },
  { name: 'Border', cssVar: '--color-border', hex: '#E5E7EB', usage: 'Card borders, table dividers, inputs', group: 'Neutral' },
  { name: 'Success', cssVar: '--color-success', hex: '#16A34A', usage: 'Completed, paid, healthy states', group: 'Semantic' },
  { name: 'Warning', cssVar: '--color-warning', hex: '#D97706', usage: 'Pending, waiting on client, at-risk cues', group: 'Semantic' },
  { name: 'Danger', cssVar: '--color-danger', hex: '#DC2626', usage: 'Overdue, cancelled, destructive actions', group: 'Semantic' },
  { name: 'Information', cssVar: '--color-info', hex: '#2563EB', usage: 'In progress, waiting on us, info banners', group: 'Semantic' },
]

export interface TypeToken {
  label: string
  className: string
  size: string
  weight: string
  lineHeight: string
  sample: string
}

export const TYPOGRAPHY_TOKENS: TypeToken[] = [
  { label: 'Display', className: 'text-[32px] font-bold leading-[38px] tracking-[-0.025em]', size: '32px', weight: '700', lineHeight: '38px', sample: 'Unified Operations' },
  { label: 'Heading 1', className: 'text-[24px] font-semibold leading-[32px] tracking-[-0.02em]', size: '24px', weight: '600', lineHeight: '32px', sample: 'Good morning, Alex.' },
  { label: 'Heading 2', className: 'text-[18px] font-semibold leading-[26px] tracking-[-0.015em]', size: '18px', weight: '600', lineHeight: '26px', sample: 'Needs Your Attention' },
  { label: 'Heading 3', className: 'text-[15px] font-semibold leading-[22px] tracking-[-0.01em]', size: '15px', weight: '600', lineHeight: '22px', sample: 'Client Meeting Preparation' },
  { label: 'Body Large', className: 'text-[15px] font-normal leading-[24px]', size: '15px', weight: '400', lineHeight: '24px', sample: 'Review open tasks across Projects, Clients, Finance, Hiring, and Sales.' },
  { label: 'Body', className: 'text-[14px] font-normal leading-[21px]', size: '14px', weight: '400', lineHeight: '21px', sample: 'Acme Corporation requested a mobile checkout revision before launch.' },
  { label: 'Small', className: 'text-[13px] font-normal leading-[18px]', size: '13px', weight: '400', lineHeight: '18px', sample: 'Last updated Today at 10:42 AM via Email.' },
  { label: 'Caption', className: 'text-[11px] font-medium leading-[14px] uppercase tracking-[0.06em]', size: '11px', weight: '500', lineHeight: '14px', sample: 'WAITING ON CLIENT · HIGH PRIORITY' },
]

export const SPACING_TOKENS = [
  { name: 'space-1', px: 4, rem: '0.25rem', usage: 'Tight icon-text gap' },
  { name: 'space-2', px: 8, rem: '0.5rem', usage: 'Inline controls, badge padding' },
  { name: 'space-3', px: 12, rem: '0.75rem', usage: 'Compact list items, button padding' },
  { name: 'space-4', px: 16, rem: '1rem', usage: 'Standard card & grid spacing' },
  { name: 'space-6', px: 24, rem: '1.5rem', usage: 'Panel padding, section gutters' },
  { name: 'space-8', px: 32, rem: '2rem', usage: 'Major vertical page breaks' },
  { name: 'space-12', px: 48, rem: '3rem', usage: 'Empty state padding' },
  { name: 'space-16', px: 64, rem: '4rem', usage: 'Top-level layout separation' },
]
