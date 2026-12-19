import { cn, getInitials } from '@/lib/utils'

interface UserAvatarProps {
  name: string
  color?: string
  size?: 'xs' | 'sm' | 'md' | 'lg'
  rounded?: 'full' | 'md'
  className?: string
}

const SIZE_MAP = {
  xs: 'h-6 w-6 text-[10px]',
  sm: 'h-7 w-7 text-[11px]',
  md: 'h-8 w-8 text-[12px]',
  lg: 'h-10 w-10 text-[13px]',
}

export function UserAvatar({
  name,
  color = '#4F46E5',
  size = 'md',
  rounded = 'full',
  className,
}: UserAvatarProps) {
  return (
    <span
      title={name}
      aria-label={name}
      style={{ backgroundColor: color }}
      className={cn(
        'inline-flex shrink-0 items-center justify-center font-semibold text-white select-none',
        SIZE_MAP[size],
        rounded === 'full' ? 'rounded-full' : 'rounded-[var(--radius-md)]',
        className,
      )}
    >
      {getInitials(name)}
    </span>
  )
}
