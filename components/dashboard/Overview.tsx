'use client'
import clsx from 'clsx'
import { motion } from 'framer-motion'
import { FolderOpen, MessageSquare, Percent, Target, TrendingDown, TrendingUp, Trophy, Users, Wallet, type LucideIcon } from 'lucide-react'
import { useMemo, useState } from 'react'
import { fmtKrw } from '@/lib/dashboard/format'
import type { DashboardData, Kpi } from '@/lib/dashboard/types'
import { Avatar, GlassCard } from './ui'

const KPI_ICON: Record<Kpi['id'], LucideIcon> = {
  revenue: Wallet,
  users: Users,
  conversion: Percent,
  projects: FolderOpen,
}

function KpiCard({ kpi }: { kpi: Kpi }) {
  const Icon = KPI_ICON[kpi.id]
  const up = kpi.delta.value >= 0
  const Trend = up ? TrendingUp : TrendingDown
  return (
    <GlassCard className="p-4 sm:p-5">
      <div className="flex items-center gap-3">
        <span className="grid h-9 w-9 place-items-center rounded-xl bg-dsh-accent/20 text-dsh-soft">
          <Icon size={18} aria-hidden />
        </span>
        <p className="text-sm text-dsh-mute">{kpi.label}</p>
      </div>
      <p className="mt-4 break-words font-dsh-display text-3xl font-semibold leading-none tracking-tight sm:text-4xl">{kpi.value}</p>
      <p className="mt-3 flex items-center gap-1.5 text-sm">
        <span
          className={clsx(
            'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium',
            up ? 'bg-dsh-mint/15 text-dsh-mint' : 'bg-dsh-rose/15 text-dsh-rose',
          )}
        >
          <Trend size={13} aria-hidden />
          {up ? '+' : ''}
          {kpi.delta.value}
          {kpi.delta.unit}
        </span>
        <span className="text-dsh-mute">전월 대비</span>
      </p>
    </GlassCard>
  )
}

function Gauge({ goal }: { goal: DashboardData['goal'] }) {
  const R = 56
  const C = 2 * Math.PI * R
  const ratio = Math.min(goal.percent, 100) / 100
  return (
    <GlassCard className="flex flex-col p-5">
      <div className="flex items-center gap-2 text-sm text-dsh-mute">
        <Target size={16} aria-hidden /> 목표 달성률
      </div>
      <div className="relative mx-auto mt-4 aspect-square w-44 max-w-full">
        <svg viewBox="0 0 140 140" className="h-full w-full -rotate-90" role="img" aria-label={`목표 달성률 ${goal.percent}%`}>
          <circle cx="70" cy="70" r={R} fill="none" stroke="rgba(255,255,255,0.09)" strokeWidth="12" />
          <motion.circle
            cx="70"
            cy="70"
            r={R}
            fill="none"
            stroke="#aebdff"
            strokeWidth="12"
            strokeLinecap="round"
            strokeDasharray={C}
            initial={{ strokeDashoffset: C }}
            animate={{ strokeDashoffset: C * (1 - ratio) }}
            transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
          />
        </svg>
        <div className="absolute inset-0 grid place-items-center">
          <p className="font-dsh-display text-5xl font-semibold leading-none">
            {goal.percent}
            <span className="text-2xl text-dsh-mute">%</span>
          </p>
        </div>
      </div>
      <p className="mt-4 text-center text-sm text-dsh-mute">
        12월 매출 목표 {fmtKrw(goal.target)} 중<br />
        <span className="text-dsh-ink">{fmtKrw(goal.current)}</span>을 달성했어요
      </p>
    </GlassCard>
  )
}

function RevenueChart({ data }: { data: DashboardData['revenue'] }) {
  const W = 640
  const H = 240
  const PAD = { t: 20, r: 16, b: 12, l: 16 }
  const max = Math.ceil(Math.max(...data.map(d => d.value)) / 2) * 2
  const x = (i: number) => PAD.l + (i * (W - PAD.l - PAD.r)) / (data.length - 1)
  const y = (v: number) => PAD.t + (1 - v / max) * (H - PAD.t - PAD.b)
  const [hover, setHover] = useState<number | null>(null)
  const active = hover ?? data.length - 1

  const { line, area } = useMemo(() => {
    const pts = data.map((d, i) => [x(i), y(d.value)] as const)
    // 부드러운 곡선(Catmull-Rom → Bezier)
    let d = `M${pts[0][0]},${pts[0][1]}`
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i - 1] ?? pts[i]
      const p1 = pts[i]
      const p2 = pts[i + 1]
      const p3 = pts[i + 2] ?? p2
      const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6]
      const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6]
      d += ` C${c1[0]},${c1[1]} ${c2[0]},${c2[1]} ${p2[0]},${p2[1]}`
    }
    return { line: d, area: `${d} L${x(data.length - 1)},${H - PAD.b} L${x(0)},${H - PAD.b} Z` }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data])

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const rel = (e.clientX - rect.left) / rect.width
    const idx = Math.round(((rel * W - PAD.l) / (W - PAD.l - PAD.r)) * (data.length - 1))
    setHover(Math.max(0, Math.min(data.length - 1, idx)))
  }

  const left = (x(active) / W) * 100

  return (
    <GlassCard className="p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div className="flex items-center gap-2 text-sm text-dsh-mute">
          <TrendingUp size={16} aria-hidden /> 매출 추이
        </div>
        <p className="text-xs text-dsh-mute">단위: 백만원, 2026년</p>
      </div>

      <div className="relative mt-4" onPointerMove={onMove} onPointerLeave={() => setHover(null)}>
        <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full touch-pan-y" role="img" aria-label="월별 매출 추이 그래프">
          <defs>
            <linearGradient id="rev-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#7b93ff" stopOpacity="0.38" />
              <stop offset="100%" stopColor="#7b93ff" stopOpacity="0" />
            </linearGradient>
          </defs>
          {[0.25, 0.5, 0.75, 1].map(t => (
            <line key={t} x1={PAD.l} x2={W - PAD.r} y1={y(max * t)} y2={y(max * t)} stroke="rgba(255,255,255,0.07)" />
          ))}
          <motion.path d={area} fill="url(#rev-fill)" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8, delay: 0.3 }} />
          <motion.path
            d={line}
            fill="none"
            stroke="#aebdff"
            strokeWidth="2.5"
            strokeLinecap="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1.2, ease: 'easeInOut' }}
          />
          <line x1={x(active)} x2={x(active)} y1={PAD.t} y2={H - PAD.b} stroke="rgba(185,164,255,0.45)" strokeDasharray="4 4" />
          <circle cx={x(active)} cy={y(data[active].value)} r="6" fill="#14110e" stroke="#aebdff" strokeWidth="3" />
        </svg>

        <div
          className="pointer-events-none absolute top-0 -translate-x-1/2 rounded-xl border border-white/12 bg-[#15112a]/95 px-3 py-1.5 text-center text-xs shadow-xl"
          style={{ left: `clamp(3rem, ${left}%, calc(100% - 3rem))` }}
        >
          <p className="text-dsh-mute">{data[active].label}</p>
          <p className="font-medium text-dsh-ink">{data[active].value.toFixed(2)}</p>
        </div>
      </div>

      <div className="mt-2 flex justify-between px-1 text-xs text-dsh-mute" aria-hidden>
        {data.map((d, i) => (
          <span key={d.label} className={clsx(i % 2 === 1 && 'max-sm:invisible')}>
            {d.label}
          </span>
        ))}
      </div>
    </GlassCard>
  )
}

function Leaderboard({ rows }: { rows: DashboardData['leaderboard'] }) {
  const top = rows[0]?.notes ?? 1
  return (
    <GlassCard className="p-5">
      <div className="flex items-center gap-2 text-sm text-dsh-mute">
        <Trophy size={16} aria-hidden /> 후기 노트 리더보드
      </div>
      <ol className="mt-4 flex flex-col gap-3">
        {rows.map((r, i) => (
          <li key={r.id} className="flex items-center gap-3">
            <span className={clsx('w-5 text-center text-sm font-semibold', i === 0 ? 'text-dsh-soft' : 'text-dsh-mute')}>{i + 1}</span>
            <Avatar m={r} size={32} />
            <div className="min-w-0 flex-1">
              <div className="flex items-baseline justify-between gap-2">
                <p className="truncate text-sm">{r.name}</p>
                <p className="shrink-0 text-xs text-dsh-mute">{r.notes}건</p>
              </div>
              <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-white/10">
                <motion.div
                  className={clsx('h-full rounded-full', i === 0 ? 'bg-dsh-soft' : 'bg-dsh-accent/60')}
                  initial={{ width: 0 }}
                  animate={{ width: `${(r.notes / top) * 100}%` }}
                  transition={{ duration: 0.7, delay: 0.1 * i, ease: [0.22, 1, 0.36, 1] }}
                />
              </div>
            </div>
          </li>
        ))}
      </ol>
    </GlassCard>
  )
}

function Messages({ rows }: { rows: DashboardData['messages'] }) {
  return (
    <GlassCard className="p-5">
      <div className="flex items-center gap-2 text-sm text-dsh-mute">
        <MessageSquare size={16} aria-hidden /> 최근 메시지
      </div>
      <ul className="mt-3 divide-y divide-white/[0.07]">
        {rows.map(m => (
          <li key={m.id} className="flex gap-3 py-3">
            <Avatar m={{ name: m.from, hue: m.hue }} size={34} />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <p className="text-sm font-medium">{m.from}</p>
                <p className="text-xs text-dsh-mute">{m.time}</p>
                {m.unread && <span className="h-2 w-2 rounded-full bg-dsh-accent" aria-label="읽지 않음" />}
              </div>
              <p className="mt-0.5 line-clamp-2 text-sm text-dsh-mute">{m.text}</p>
            </div>
          </li>
        ))}
      </ul>
    </GlassCard>
  )
}

export function Overview({ data }: { data: DashboardData }) {
  return (
    <div className="flex flex-col gap-4 lg:gap-5">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4 lg:gap-5">
        {data.kpis.map(k => (
          <KpiCard key={k.id} kpi={k} />
        ))}
      </div>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3 lg:gap-5">
        <div className="min-w-0 lg:col-span-2">
          <RevenueChart data={data.revenue} />
        </div>
        <Gauge goal={data.goal} />
      </div>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3 lg:gap-5">
        <Leaderboard rows={data.leaderboard} />
        <div className="min-w-0 lg:col-span-2">
          <Messages rows={data.messages} />
        </div>
      </div>
    </div>
  )
}
