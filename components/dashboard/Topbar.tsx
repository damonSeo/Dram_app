'use client'
import clsx from 'clsx'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronRight, Lock, Menu, Search, SlidersHorizontal } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { Priority, Scope } from '@/lib/dashboard/types'

export type Filters = { priorities: Priority[]; scope: 'all' | Scope }
export const EMPTY_FILTERS: Filters = { priorities: [], scope: 'all' }

export function activeFilterCount(f: Filters): number {
  return f.priorities.length + (f.scope !== 'all' ? 1 : 0)
}

const PRIORITIES: { id: Priority; label: string }[] = [
  { id: 'high', label: 'High' },
  { id: 'medium', label: 'Medium' },
  { id: 'low', label: 'Low' },
]

function FilterMenu({
  filters,
  onChange,
  isAdmin,
  showScope,
}: {
  filters: Filters
  onChange: (f: Filters) => void
  isAdmin: boolean
  showScope: boolean
}) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const count = activeFilterCount(filters)

  useEffect(() => {
    if (!open) return
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('pointerdown', onDown)
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('pointerdown', onDown)
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  const togglePriority = (p: Priority) =>
    onChange({
      ...filters,
      priorities: filters.priorities.includes(p) ? filters.priorities.filter(x => x !== p) : [...filters.priorities, p],
    })

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen(o => !o)}
        className={clsx(
          'inline-flex h-11 items-center gap-2 rounded-xl border px-4 text-sm transition-colors',
          count > 0
            ? 'border-dsh-accent/60 bg-dsh-accent/20 text-dsh-ink'
            : 'border-white/12 bg-white/[0.05] text-dsh-mute hover:text-dsh-ink',
        )}
      >
        <SlidersHorizontal size={16} aria-hidden />
        Filter
        {count > 0 && (
          <span className="grid h-5 min-w-5 place-items-center rounded-full bg-dsh-accent px-1.5 text-[11px] font-semibold text-[#0b1026]">
            {count}
          </span>
        )}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="dialog"
            aria-label="필터"
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.16 }}
            className="absolute right-0 top-full z-40 mt-2 w-[min(18rem,calc(100vw-2rem))] rounded-2xl border border-white/12 bg-[#15112a]/95 p-4 shadow-2xl backdrop-blur-xl"
          >
            <p className="text-sm font-medium">우선순위</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {PRIORITIES.map(p => {
                const on = filters.priorities.includes(p.id)
                return (
                  <button
                    key={p.id}
                    type="button"
                    aria-pressed={on}
                    onClick={() => togglePriority(p.id)}
                    className={clsx(
                      'h-10 rounded-full border px-4 text-sm transition-colors',
                      on
                        ? 'border-dsh-accent bg-dsh-accent/30 text-dsh-ink'
                        : 'border-white/12 text-dsh-mute hover:text-dsh-ink',
                    )}
                  >
                    {p.label}
                  </button>
                )
              })}
            </div>

            {isAdmin && showScope && (
              <>
                <p className="mt-4 text-sm font-medium">프로젝트 종류</p>
                <div role="group" aria-label="프로젝트 종류" className="mt-2 grid grid-cols-3 gap-2">
                  {(['all', 'community', 'saas'] as const).map(s => (
                    <button
                      key={s}
                      type="button"
                      aria-pressed={filters.scope === s}
                      onClick={() => onChange({ ...filters, scope: s })}
                      className={clsx(
                        'h-10 rounded-xl border text-sm transition-colors',
                        filters.scope === s
                          ? 'border-dsh-accent bg-dsh-accent/30 text-dsh-ink'
                          : 'border-white/12 text-dsh-mute hover:text-dsh-ink',
                      )}
                    >
                      {s === 'all' ? '전체' : s === 'community' ? 'Community' : 'SaaS'}
                    </button>
                  ))}
                </div>
                <p className="mt-2 flex items-center gap-1.5 text-xs text-dsh-mute">
                  <Lock size={12} aria-hidden /> SaaS 프로젝트는 관리자에게만 보여요.
                </p>
              </>
            )}

            <button
              type="button"
              onClick={() => onChange(EMPTY_FILTERS)}
              disabled={count === 0}
              className="mt-4 h-10 w-full rounded-xl border border-white/12 text-sm text-dsh-mute transition-colors enabled:hover:text-dsh-ink disabled:opacity-40"
            >
              필터 초기화
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

type Props = {
  trail: string[]
  query: string
  onQuery: (q: string) => void
  filters: Filters
  onFilters: (f: Filters) => void
  isAdmin: boolean
  showScope: boolean
  onMenu: () => void
}

export function Topbar({ trail, query, onQuery, filters, onFilters, isAdmin, showScope, onMenu }: Props) {
  return (
    <div className="sticky top-0 z-30 border-b border-white/10 bg-dsh-bg/70 backdrop-blur-xl">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 px-4 py-3 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={onMenu}
          aria-label="메뉴 열기"
          className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-white/12 bg-white/[0.05] text-dsh-mute hover:text-dsh-ink lg:hidden"
        >
          <Menu size={20} aria-hidden />
        </button>

        <nav aria-label="현재 위치" className="min-w-0 flex-1 basis-40">
          <ol className="flex items-center gap-1.5 text-sm text-dsh-mute">
            {trail.map((t, i) => (
              <li key={t} className={clsx('min-w-0 items-center gap-1.5', i === 0 ? 'hidden sm:flex' : 'flex')}>
                {i > 0 && <ChevronRight size={14} aria-hidden className="hidden shrink-0 sm:block" />}
                <span
                  aria-current={i === trail.length - 1 ? 'page' : undefined}
                  className={clsx('truncate', i === trail.length - 1 && 'font-medium text-dsh-ink')}
                >
                  {t}
                </span>
              </li>
            ))}
          </ol>
        </nav>

        <label className="relative order-last w-full sm:order-none sm:w-64 lg:w-72">
          <span className="sr-only">프로젝트 검색</span>
          <Search size={16} aria-hidden className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-dsh-mute" />
          <input
            type="search"
            value={query}
            onChange={e => onQuery(e.target.value)}
            placeholder="프로젝트, 담당자 검색"
            className="h-11 w-full rounded-xl border border-white/12 bg-white/[0.05] pl-10 pr-3 text-base text-dsh-ink outline-none placeholder:text-dsh-mute focus:border-dsh-soft"
          />
        </label>

        <FilterMenu filters={filters} onChange={onFilters} isAdmin={isAdmin} showScope={showScope} />
      </div>
    </div>
  )
}
