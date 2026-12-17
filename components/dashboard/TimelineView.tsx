'use client'
import clsx from 'clsx'
import { motion } from 'framer-motion'
import { useEffect, useMemo, useRef } from 'react'
import { dayNumber, fmtFull, monthEndDay, monthRange, monthStartDay } from '@/lib/dashboard/format'
import type { Project } from '@/lib/dashboard/types'
import { FadeIn, ScopeTag } from './parts'
import { STATUS_META } from './ui'

const LABEL_W = 176 // px, 데스크톱 왼쪽 고정 열 (모바일은 128px, CSS 변수 --lw)
const MONTH_W = 132 // px, 한 달 너비

export function TimelineView({ projects, today }: { projects: Project[]; today: string }) {
  const { months, startDay, total, todayPct } = useMemo(() => {
    const firstKey = (iso: string) => iso.slice(0, 7)
    const all = [...projects.map(p => p.start), ...projects.map(p => p.due), today]
    const min = all.reduce((a, b) => (a < b ? a : b))
    const max = all.reduce((a, b) => (a > b ? a : b))
    const keys = monthRange(`${firstKey(min)}-01`, `${firstKey(max)}-01`)
    const s = monthStartDay(keys[0])
    const e = monthEndDay(keys[keys.length - 1])
    const tot = e - s
    return {
      months: keys.map(k => ({
        key: k,
        label: `${Number(k.slice(5))}월`,
        year: k.slice(0, 4),
        pct: ((monthEndDay(k) - monthStartDay(k)) / tot) * 100,
      })),
      startDay: s,
      total: tot,
      todayPct: ((dayNumber(today) - s) / tot) * 100,
    }
  }, [projects, today])

  const trackW = months.length * MONTH_W
  const scrollRef = useRef<HTMLDivElement>(null)

  // 처음 열 때 오늘 위치가 보이도록 가로 스크롤을 맞춘다
  useEffect(() => {
    const el = scrollRef.current
    if (!el) return
    const lw = window.innerWidth < 640 ? 128 : LABEL_W
    const x = lw + (todayPct / 100) * trackW
    el.scrollLeft = Math.max(0, x - (el.clientWidth + lw) / 2)
  }, [todayPct, trackW])

  return (
    <div ref={scrollRef} className="overflow-x-auto rounded-2xl border border-white/10 bg-black/20 backdrop-blur-xl" role="region" aria-label="타임라인 (가로로 스크롤)" tabIndex={0}>
      <div className="[--lw:128px] sm:[--lw:176px]" style={{ width: `calc(var(--lw) + ${trackW}px)`, minWidth: '100%' }}>
        {/* 월 헤더 */}
        <div className="flex border-b border-white/10 text-xs text-dsh-mute">
          <div className="sticky left-0 z-20 shrink-0 bg-[#100c1f] px-4 py-3" style={{ width: 'var(--lw)' }}>
            프로젝트
          </div>
          <div className="flex min-w-0 flex-1">
            {months.map((m, i) => (
              <div
                key={m.key}
                className="border-l border-white/[0.07] px-3 py-3"
                style={{ width: `${m.pct}%` }}
              >
                {m.label}
                {(i === 0 || m.label === '1월') && <span className="ml-1 opacity-70">{m.year}</span>}
              </div>
            ))}
          </div>
        </div>

        {/* 행 */}
        <div className="relative">
          <div className="pointer-events-none absolute inset-y-0 right-0" style={{ left: 'var(--lw)' }} aria-hidden>
            {months.map((m, i) => {
              const left = months.slice(0, i).reduce((a, b) => a + b.pct, 0)
              return <span key={m.key} className="absolute inset-y-0 border-l border-white/[0.05]" style={{ left: `${left}%` }} />
            })}
            {todayPct >= 0 && todayPct <= 100 && (
              <span className="absolute inset-y-0 border-l border-dashed border-dsh-soft/70" style={{ left: `${todayPct}%` }}>
                <span className="absolute bottom-1 left-1 whitespace-nowrap rounded bg-dsh-accent px-1.5 py-0.5 text-[10px] font-medium text-[#0b1026]">오늘</span>
              </span>
            )}
          </div>

          {projects.map(p => {
            const left = ((dayNumber(p.start) - startDay) / total) * 100
            const width = ((dayNumber(p.due) - dayNumber(p.start) + 1) / total) * 100
            const meta = STATUS_META[p.status]
            return (
              <div key={p.id} className="flex items-center border-b border-white/[0.05] last:border-b-0" style={{ minHeight: 60 }}>
                <div className="sticky left-0 z-20 flex shrink-0 flex-col justify-center self-stretch bg-[#100c1f] px-4 py-2" style={{ width: 'var(--lw)' }}>
                  <p className="truncate text-sm font-medium">{p.name}</p>
                  <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-dsh-mute">
                    <span className={clsx('h-1.5 w-1.5 rounded-full', meta.dot)} aria-hidden />
                    {meta.label}
                  </div>
                  <div className="mt-1"><ScopeTag scope={p.scope} compact /></div>
                </div>

                <div className="relative min-w-0 flex-1 self-stretch">
                  <motion.div
                    layout
                    layoutId={`p-${p.id}`}
                    title={`${p.name} · ${fmtFull(p.start)} – ${fmtFull(p.due)} · ${p.progress}%`}
                    role="img"
                    aria-label={`${p.name}, 진행률 ${p.progress}%, ${fmtFull(p.start)}부터 ${fmtFull(p.due)}까지`}
                    style={{ borderRadius: 10, left: `${left}%`, width: `${width}%`, minWidth: 28, top: '50%', marginTop: -16 }}
                    className="absolute h-8 overflow-hidden border border-white/15 bg-white/[0.08]"
                  >
                    <FadeIn className="relative h-full">
                      <span
                        className={clsx('absolute inset-y-0 left-0', meta.bar)}
                        style={{ width: `${p.progress}%`, opacity: 0.5 }}
                      />
                      <span className="relative flex h-full items-center px-2.5 text-[11px] font-medium text-white drop-shadow">
                        {p.progress}%
                      </span>
                    </FadeIn>
                  </motion.div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
