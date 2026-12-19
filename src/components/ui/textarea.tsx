import * as React from 'react'
import { cn } from '@/lib/utils'

const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement> & { error?: string }
>(({ className, error, ...props }, ref) => (
  <div className="w-full">
    <textarea
      ref={ref}
      aria-invalid={Boolean(error) || undefined}
      className={cn(
        'flex min-h-[84px] w-full rounded-[var(--radius-md)] border border-border bg-surface px-3 py-2 text-[13px] leading-5 text-foreground shadow-[var(--shadow-xs)] transition-colors placeholder:text-subtle-foreground hover:border-border-strong focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20 disabled:cursor-not-allowed disabled:bg-surface-muted disabled:opacity-75',
        error && 'border-danger focus:border-danger focus:ring-danger/20',
        className,
      )}
      {...props}
    />
    {error && <p className="mt-1.5 text-[12px] font-medium text-danger">{error}</p>}
  </div>
))
Textarea.displayName = 'Textarea'

export { Textarea }
