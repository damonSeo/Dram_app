'use client'
import clsx from 'clsx'
import { LayoutGroup, motion } from 'framer-motion'
import { ChartGantt, Columns3, FolderOpen, List, type LucideIcon } from 'lucide-react'
import { useState } from 'react'
import type { Project } from '@/lib/dashboard/types'
import { BoardView } from './BoardView'
import { ListView } from './ListView'
import { TimelineView } from './TimelineView'

export type ViewId = 'board' | 'list' | 'timeline'

const VIEWS: { id: ViewId; label: string; icon: LucideIcon }[] = [
  { id: 'board', label: 'Board', icon: Columns3 },
  { id: 'list', label: 'List', icon: List },
  { id: 'timeline', label: 'Timeline', icon: ChartGantt },
]

type Props = {
  projects: Project[]
  total: number
  today: string
  filtered: boolean
  onReset: () => void
}

export function Projects({ projects, total, today, filtered, onReset }: Props) {
  const [view, setView] = useState<ViewId>('board')

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-dsh-mute">
          {filtered ? `${total}개 중 ${projects.length}개를 보고 있어요` : `프로젝트 ${projects.length}개`}
        </p>

        <div role="group" aria-label="보기 방식" className="inline-flex rounded-2xl border border-white/12 bg-white/[0.05] p-1 backdrop-blur-xl">
          {VIEWS.map(({ id, label, icon: Icon }) => {
            const on = view === id
            return (
              <button
                key={id}
                type="button"
                aria-pressed={on}
                onClick={() => setView(id)}
                className={clsx(
                  'relative flex h-11 min-w-[5.5rem] items-center justify-center gap-2 rounded-xl px-3 text-sm transition-colors sm:min-w-28',
                  on ? 'text-[#0e1a16]' : 'text-dsh-mute hover:text-dsh-ink',
                )}
              >
                {on && (
                  <motion.span
                    layoutId="view-pill"
                    className="absolute inset-0 bg-dsh-accent shadow-[0_6px_20px_-6px_rgba(127,200,178,0.8)]"
                    style={{ borderRadius: 12 }}
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  />
                )}
                <Icon size={16} aria-hidden className="relative" />
                <span className="relative">{label}</span>
              </button>
            )
          })}
        </div>
      </div>

      {projects.length === 0 ? (
        <div className="grid place-items-center gap-3 rounded-2xl border border-dashed border-white/12 px-6 py-16 text-center">
          <FolderOpen size={28} aria-hidden className="text-dsh-mute" />
          <p className="text-sm text-dsh-mute">조건에 맞는 프로젝트가 없어요. 검색어나 필터를 바꿔 보세요.</p>
          {filtered && (
            <button
              type="button"
              onClick={onReset}
              className="h-11 rounded-xl border border-white/12 px-5 text-sm text-dsh-ink hover:bg-white/10"
            >
              검색과 필터 지우기
            </button>
          )}
        </div>
      ) : (
        <LayoutGroup id="projects">
          <div key={view}>
            {view === 'board' && <BoardView projects={projects} today={today} />}
            {view === 'list' && <ListView projects={projects} today={today} />}
            {view === 'timeline' && <TimelineView projects={projects} today={today} />}
          </div>
        </LayoutGroup>
      )}
    </div>
  )
}
