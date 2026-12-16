'use client'
import clsx from 'clsx'
import { AnimatePresence, motion } from 'framer-motion'
import { useState } from 'react'
import { dueInfo, fmtDay, fmtFull } from '@/lib/dashboard/format'
import type { Project } from '@/lib/dashboard/types'
import { FadeIn, ScopeTag } from './parts'
import { AvatarStack, PriorityBadge, ProgressBar, STATUS_META } from './ui'

const COLS = 'md:grid-cols-[minmax(0,2.4fr)_5.5rem_minmax(0,1.4fr)_6.5rem_8.5rem]'

function Row({ p, today }: { p: Project; today: string }) {
  const [tip, setTip] = useState(false)
  const due = dueInfo(p.due, today, p.status === 'done')
  const meta = STATUS_META[p.status]

  return (
    <motion.div
      layout
      layoutId={`p-${p.id}`}
      role="row"
      tabIndex={0}
      onPointerEnter={e => e.pointerType === 'mouse' && setTip(true)}
      onPointerLeave={() => setTip(false)}
      onFocus={() => setTip(true)}
      onBlur={() => setTip(false)}
      whileHover={{ y: -2 }}
      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
      style={{ borderRadius: 14 }}
      className="relative border border-white/10 bg-white/[0.05] backdrop-blur-xl"
    >
      <FadeIn className={clsx('grid grid-cols-1 items-center gap-x-4 gap-y-3 p-4', COLS)}>
        <div role="cell" className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <p className="truncate text-[15px] font-semibold">{p.name}</p>
            <ScopeTag scope={p.scope} />
          </div>
          <p className="mt-1 flex items-center gap-1.5 text-xs text-dsh-mute">
            <span className={clsx('h-2 w-2 rounded-full', meta.dot)} aria-hidden />
            {meta.label} · 태스크 {p.tasksDone}/{p.tasksTotal}
          </p>
        </div>

        <div role="cell">
          <PriorityBadge priority={p.priority} />
        </div>

        <div role="cell" className="flex items-center gap-3">
          <ProgressBar value={p.progress} status={p.status} />
          <span className="w-9 shrink-0 text-right text-xs tabular-nums text-dsh-mute">{p.progress}%</span>
        </div>

        <div role="cell">
          <AvatarStack team={p.team} />
        </div>

        <div role="cell" className={clsx('text-sm', due.late ? 'text-dsh-rose' : 'text-dsh-mute')}>
          <p className="text-dsh-ink">{fmtDay(p.due)}</p>
          <p className="text-xs">{due.text}</p>
        </div>
      </FadeIn>

      <AnimatePresence>
        {tip && (
          <motion.div
            role="tooltip"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            transition={{ duration: 0.14 }}
            className="pointer-events-none absolute left-6 top-full z-30 mt-1 hidden w-72 rounded-xl border border-white/12 bg-[#15112a]/95 p-3 text-xs shadow-2xl backdrop-blur-xl md:block"
          >
            <p className="font-medium text-dsh-ink">{p.name}</p>
            <p className="mt-1 leading-relaxed text-dsh-mute">{p.description}</p>
            <p className="mt-2 text-dsh-mute">
              {fmtFull(p.start)} – {fmtFull(p.due)}
            </p>
            <p className="mt-1 text-dsh-mute">담당: {p.team.map(m => m.name).join(', ')}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

export function ListView({ projects, today }: { projects: Project[]; today: string }) {
  return (
    <div role="table" aria-label="프로젝트 목록" className="flex flex-col gap-2">
      <div role="row" className={clsx('hidden gap-x-4 px-4 pb-1 text-xs text-dsh-mute md:grid', COLS)}>
        <span role="columnheader">Project</span>
        <span role="columnheader">Priority</span>
        <span role="columnheader">Progress</span>
        <span role="columnheader">Team</span>
        <span role="columnheader">Due date</span>
      </div>
      {projects.map(p => (
        <Row key={p.id} p={p} today={today} />
      ))}
    </div>
  )
}
