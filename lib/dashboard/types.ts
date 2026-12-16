export type Priority = 'high' | 'medium' | 'low'
export type Status = 'todo' | 'in_progress' | 'in_review' | 'done'
/** community = 누구나 보는 커뮤니티 프로젝트, saas = 관리자만 보는 SaaS 프로젝트 */
export type Scope = 'community' | 'saas'

export type Member = { id: string; name: string; hue: number }

export type Project = {
  id: string
  name: string
  description: string
  status: Status
  priority: Priority
  /** 0~100 */
  progress: number
  tasksDone: number
  tasksTotal: number
  /** YYYY-MM-DD */
  start: string
  /** YYYY-MM-DD */
  due: string
  team: Member[]
  scope: Scope
}

export type Delta = { value: number; unit: '%' | '%p' }

export type Kpi = {
  id: 'revenue' | 'users' | 'conversion' | 'projects'
  label: string
  value: string
  delta: Delta
}

export type RevenuePoint = { label: string; value: number }

export type LeaderRow = { id: string; name: string; hue: number; notes: number }

export type ChatMessage = {
  id: string
  from: string
  hue: number
  text: string
  time: string
  unread?: boolean
}

export type DashboardData = {
  isAdmin: boolean
  /** YYYY-MM-DD, 서버 기준 오늘 */
  today: string
  projects: Project[]
  kpis: Kpi[]
  revenue: RevenuePoint[]
  goal: { percent: number; target: number; current: number }
  leaderboard: LeaderRow[]
  messages: ChatMessage[]
  storage: { percent: number; usedGb: number; totalGb: number }
}
