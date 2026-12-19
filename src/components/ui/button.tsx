import * as React from 'react'
import { Slot } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'
import { Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'

const buttonVariants = cva(
  'inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-[var(--radius-md)] text-[13px] font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 focus-visible:ring-offset-1 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50 cursor-pointer select-none',
  {
    variants: {
      variant: {
        primary:
          'bg-brand text-white shadow-[var(--shadow-xs)] hover:bg-brand-hover active:scale-[0.99]',
        secondary:
          'bg-surface-muted text-foreground border border-border hover:bg-background-subtle',
        outline:
          'border border-border bg-surface text-foreground shadow-[var(--shadow-xs)] hover:bg-surface-hover hover:border-border-strong',
        ghost:
          'bg-transparent text-muted-foreground hover:bg-surface-muted hover:text-foreground',
        destructive:
          'bg-danger text-white shadow-[var(--shadow-xs)] hover:opacity-90 active:scale-[0.99]',
        soft:
          'bg-brand-soft text-brand border border-brand-border/60 hover:bg-brand/15',
      },
      size: {
        sm: 'h-8 px-2.5 text-[12px] rounded-[var(--radius-sm)]',
        md: 'h-9 px-3.5 text-[13px]',
        lg: 'h-10 px-5 text-[14px]',
        icon: 'h-9 w-9 p-0',
        'icon-sm': 'h-8 w-8 p-0',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
    },
  },
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
  loading?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, loading = false, disabled, children, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button'
    return (
      <Comp
        ref={ref}
        disabled={disabled || loading}
        aria-busy={loading || undefined}
        className={cn(buttonVariants({ variant, size }), className)}
        {...props}
      >
        {asChild ? (
          children
        ) : (
          <>
            {loading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            {children}
          </>
        )}
      </Comp>
    )
  },
)
Button.displayName = 'Button'

export { Button, buttonVariants }
