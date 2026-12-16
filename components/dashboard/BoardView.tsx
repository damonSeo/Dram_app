'use client'
import clsx from 'clsx'
import { motion } from 'framer-motion'
import { Calendar, SquareCheck } from 'lucide-react'
import { dueInfo, fmtDay } from '@/lib/dashboard/format'
import type { Project, Status } from '@/lib/dashboard/types'
import { FadeIn, ScopeTag } from './parts'
import { AvatarStack, PriorityBadge, ProgressBar, STATUS_META } from './ui'

const COLUMNS: Status[] = ['todo', 'in_progress', 'in_review', 'done']

function BoardCard({ p, today }: { p: Project; today: string }) {
  const due = dueInfo(p.due, today, p.status === 'done')
  return (
    <motion.div
      layout
      layoutId={`p-${p.id}`}
      whileHover={{ y: -5 }}
      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
      style={{ borderRadius: 16 }}
      className="border border-white/10 bg-white/[0.06] p-4 shadow-[0_10px_30px_-14px_rgba(0,0,0,0.7)] backdrop-blur-xl"
    >
      <FadeIn>
        <div className="flex items-start justify-between gap-2">
          <h3 className="min-w-0 text-[15px] font-semibold leading-snug">{p.name}</h3>
          <PriorityBadge priority={p.priority} />
        </div>
        <div className="mt-1.5">
          <ScopeTag scope={p.scope} />
        </div>
        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-dsh-mute">{p.description}</p>

        <div className="mt-4 flex items-center gap-3">
          <ProgressBar value={p.progress} status={p.status} />
          <span className="w-9 shrink-0 text-right text-xs tabular-nums text-dsh-mute">{p.progress}%</span>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-dsh-mute">
          <span className="inline-flex items-center gap-1.5">
            <SquareCheck size={14} aria-hidden />
            <span className="sr-only">태스크</span>
            {p.tasksDone}/{p.tasksTotal}
          </span>
          <span className={clsx('inline-flex items-center gap-1.5', due.late && 'text-dsh-rose')}>
            <Calendar size={14} aria-hidden />
            <span className="sr-only">마감일</span>
            {fmtDay(p.due)}
            <span className="opacity-80">· {due.text}</span>
          </span>
          <span className="ml-auto">
            <AvatarStack team={p.team} />
          </span>
        </div>
      </FadeIn>
    </motion.div>
  )
}

export function BoardView({ projects, today }: { projects: Project[]; today: string }) {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
      {COLUMNS.map(status => {
        const items = projects.filter(p => p.status === status)
        const meta = STATUS_META[status]
        return (
          <section key={status} aria-label={meta.label} className="min-w-0 rounded-2xl border border-white/[0.07] bg-black/20 p-3">
            <div className="flex items-center gap-2 px-1 pb-3 pt-1">
              <span className={clsx('h-2.5 w-2.5 rounded-full', meta.dot)} aria-hidden />
              <h2 className="text-sm font-medium">{meta.label}</h2>
              <span className="ml-auto grid h-6 min-w-6 place-items-center rounded-full bg-white/10 px-2 text-xs text-dsh-mute">
                {items.length}
              </span>
            </div>
            <div className="flex min-h-16 flex-col gap-3">
              {items.map(p => (
                <BoardCard key={p.id} p={p} today={today} />
              ))}
              {items.length === 0 && (
                <p className="grid min-h-16 place-items-center rounded-xl border border-dashed border-white/10 px-3 text-center text-xs text-dsh-mute">
                  해당하는 프로젝트가 없어요
                </p>
              )}
            </div>
          </section>
        )
      })}
    </div>
  )
}
