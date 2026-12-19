import * as React from 'react'
import { cn } from '@/lib/utils'

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  error?: string
  leadingIcon?: React.ReactNode
  trailingIcon?: React.ReactNode
  containerClassName?: string
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, containerClassName, type = 'text', error, leadingIcon, trailingIcon, disabled, ...props }, ref) => {
    return (
      <div className={cn('w-full', containerClassName)}>
        <div className="relative flex items-center">
          {leadingIcon && (
            <span className="pointer-events-none absolute left-3 flex items-center text-subtle-foreground">
              {leadingIcon}
            </span>
          )}
          <input
            type={type}
            ref={ref}
            disabled={disabled}
            aria-invalid={Boolean(error) || undefined}
            className={cn(
              'flex h-9 w-full rounded-[var(--radius-md)] border border-border bg-surface px-3 py-1.5 text-[13px] text-foreground shadow-[var(--shadow-xs)] transition-colors duration-150 placeholder:text-subtle-foreground hover:border-border-strong focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20 disabled:cursor-not-allowed disabled:bg-surface-muted disabled:text-subtle-foreground disabled:opacity-75',
              leadingIcon && 'pl-9',
              trailingIcon && 'pr-9',
              error && 'border-danger focus:border-danger focus:ring-danger/20',
              className,
            )}
            {...props}
          />
          {trailingIcon && (
            <span className="absolute right-3 flex items-center text-subtle-foreground">
              {trailingIcon}
            </span>
          )}
        </div>
        {error && <p className="mt-1.5 text-[12px] font-medium text-danger">{error}</p>}
      </div>
    )
  },
)
Input.displayName = 'Input'

export { Input }
