import 'server-only'
import { cache } from 'react'
import { getServerClient } from '@/lib/supabaseServer'
import { fmtKrw } from './format'
import {
  LEADERBOARD,
  MESSAGES,
  MONTHLY_REVENUE_TARGET,
  PROJECTS,
  REVENUE,
  STORAGE,
  USERS_TOTAL,
} from './mock'
import type { DashboardData, Kpi } from './types'

/**
 * Data Access Layer — 대시보드 데이터는 반드시 여기서만 꺼낸다.
 * 관리자 여부는 서버에서 판별하고, 관리자가 아니면 SaaS 프로젝트를 응답 데이터에서 아예 뺀다.
 * (화면에서 숨기는 게 아니라 클라이언트로 보내지 않는다.)
 *
 * 관리자 지정: 환경변수
 *   ADMIN_USER_IDS = Supabase 사용자 UUID 목록 (쉼표 구분, 권장)
 *   ADMIN_EMAILS   = 이메일 목록 (쉼표 구분, 이메일 인증을 마친 계정만 인정)
 * 둘 다 비어 있으면 아무도 관리자가 아니다.
 */

function list(envName: string): string[] {
  return (process.env[envName] ?? '')
    .split(',')
    .map(s => s.trim().toLowerCase())
    .filter(Boolean)
}

export const getViewer = cache(async (): Promise<{ isAdmin: boolean }> => {
  try {
    const supabase = await getServerClient()
    const { data, error } = await supabase.auth.getUser()
    const user = data.user
    if (error || !user) return { isAdmin: false }

    if (list('ADMIN_USER_IDS').includes(user.id.toLowerCase())) return { isAdmin: true }

    const email = user.email?.toLowerCase()
    const verified = Boolean(user.email_confirmed_at)
    if (email && verified && list('ADMIN_EMAILS').includes(email)) return { isAdmin: true }

    return { isAdmin: false }
  } catch {
    return { isAdmin: false }
  }
})

function pctChange(now: number, before: number): number {
  return Math.round(((now - before) / before) * 1000) / 10
}

export async function getDashboardData(): Promise<DashboardData> {
  const { isAdmin } = await getViewer()

  const projects = PROJECTS.filter(p => p.scope === 'community' || isAdmin)
  const active = projects.filter(p => p.status !== 'done').length

  const last = REVENUE[REVENUE.length - 1].value
  const prev = REVENUE[REVENUE.length - 2].value

  const kpis: Kpi[] = [
    { id: 'revenue', label: '매출', value: fmtKrw(last), delta: { value: pctChange(last, prev), unit: '%' } },
    { id: 'users', label: '사용자', value: USERS_TOTAL.toLocaleString('ko-KR'), delta: { value: 12.4, unit: '%' } },
    { id: 'conversion', label: '전환율', value: '3.6%', delta: { value: -0.4, unit: '%p' } },
    { id: 'projects', label: '활성 프로젝트', value: String(active), delta: { value: pctChange(active, Math.max(active - 1, 1)), unit: '%' } },
  ]

  return {
    isAdmin,
    today: new Date().toISOString().slice(0, 10),
    projects,
    kpis,
    revenue: REVENUE,
    goal: {
      percent: Math.round((last / MONTHLY_REVENUE_TARGET) * 100),
      target: MONTHLY_REVENUE_TARGET,
      current: last,
    },
    leaderboard: LEADERBOARD,
    messages: MESSAGES,
    storage: { ...STORAGE, percent: Math.round((STORAGE.usedGb / STORAGE.totalGb) * 100) },
  }
}
