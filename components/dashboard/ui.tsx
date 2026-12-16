'use client'
import clsx from 'clsx'
import { motion, type HTMLMotionProps } from 'framer-motion'
import type { Member, Priority, Status } from '@/lib/dashboard/types'

/** 반투명 배경 + 얇은 흰 테두리 + backdrop-blur 의 글래스 카드. hover 시 5px 떠오른다. */
export function GlassCard({
  className,
  hover = true,
  children,
  ...rest
}: HTMLMotionProps<'div'> & { hover?: boolean }) {
  return (
    <motion.div
      whileHover={hover ? { y: -5 } : undefined}
      transition={{ type: 'spring', stiffness: 380, damping: 28 }}
      className={clsx(
        'rounded-2xl border border-white/10 bg-white/[0.05] shadow-[0_10px_40px_-14px_rgba(0,0,0,0.7)] backdrop-blur-xl',
        className,
      )}
      {...rest}
    >
      {children}
    </motion.div>
  )
}

export function Avatar({ m, size = 28 }: { m: Pick<Member, 'name' | 'hue'>; size?: number }) {
  return (
    <span
      title={m.name}
      className="inline-grid shrink-0 place-items-center rounded-full border border-white/15 text-[11px] font-semibold text-dsh-ink"
      style={{ width: size, height: size, background: `hsl(${m.hue} 70% 60% / 0.3)` }}
    >
      <span aria-hidden>{m.name.slice(0, 1)}</span>
      <span className="sr-only">{m.name}</span>
    </span>
  )
}

export function AvatarStack({ team, max = 3 }: { team: Member[]; max?: number }) {
  const shown = team.slice(0, max)
  const rest = team.length - shown.length
  return (
    <span className="inline-flex items-center">
      {shown.map((m, i) => (
        <span key={m.id} className={clsx(i > 0 && '-ml-2')}>
          <Avatar m={m} size={26} />
        </span>
      ))}
      {rest > 0 && (
        <span className="-ml-2 inline-grid h-[26px] min-w-[26px] place-items-center rounded-full border border-white/15 bg-white/10 px-1 text-[11px] text-dsh-mute">
          +{rest}
        </span>
      )}
    </span>
  )
}

const PRIORITY: Record<Priority, { label: string; cls: string }> = {
  high: { label: 'High', cls: 'border-dsh-rose/35 bg-dsh-rose/15 text-dsh-rose' },
  medium: { label: 'Medium', cls: 'border-dsh-amber/35 bg-dsh-amber/15 text-dsh-amber' },
  low: { label: 'Low', cls: 'border-dsh-mint/35 bg-dsh-mint/15 text-dsh-mint' },
}

export function PriorityBadge({ priority }: { priority: Priority }) {
  const p = PRIORITY[priority]
  return (
    <span className={clsx('inline-flex h-6 items-center rounded-full border px-2.5 text-xs font-medium', p.cls)}>
      {p.label}
    </span>
  )
}

export const STATUS_META: Record<Status, { label: string; dot: string; bar: string }> = {
  todo: { label: 'To do', dot: 'bg-dsh-mute', bar: 'bg-dsh-mute/70' },
  in_progress: { label: 'In progress', dot: 'bg-dsh-soft', bar: 'bg-dsh-accent' },
  in_review: { label: 'In review', dot: 'bg-dsh-amber', bar: 'bg-dsh-amber/80' },
  done: { label: 'Done', dot: 'bg-dsh-mint', bar: 'bg-dsh-mint/80' },
}

export function ProgressBar({ value, status, className }: { value: number; status: Status; className?: string }) {
  return (
    <div
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={value}
      className={clsx('h-1.5 w-full overflow-hidden rounded-full bg-white/10', className)}
    >
      <motion.div
        className={clsx('h-full rounded-full', STATUS_META[status].bar)}
        initial={{ width: 0 }}
        animate={{ width: `${value}%` }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      />
    </div>
  )
}
