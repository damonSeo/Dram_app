'use client'
import { AnimatePresence, MotionConfig, motion } from 'framer-motion'
import { ChartNoAxesColumn, FileText, MessageSquare } from 'lucide-react'
import { useMemo, useState } from 'react'
import type { DashboardData, Project } from '@/lib/dashboard/types'
import { ComingSoon } from './ComingSoon'
import { Overview } from './Overview'
import { Projects } from './Projects'
import { SECTIONS, Sidebar, type SectionId } from './Sidebar'
import { activeFilterCount, EMPTY_FILTERS, Topbar, type Filters } from './Topbar'

function applyFilters(projects: Project[], query: string, filters: Filters): Project[] {
  const q = query.trim().toLowerCase()
  return projects.filter(p => {
    if (filters.priorities.length > 0 && !filters.priorities.includes(p.priority)) return false
    if (filters.scope !== 'all' && p.scope !== filters.scope) return false
    if (!q) return true
    return (
      p.name.toLowerCase().includes(q) ||
      p.description.toLowerCase().includes(q) ||
      p.team.some(m => m.name.toLowerCase().includes(q))
    )
  })
}

export function DashboardShell({ data }: { data: DashboardData }) {
  const [section, setSection] = useState<SectionId>('overview')
  const [drawer, setDrawer] = useState(false)
  const [query, setQuery] = useState('')
  const [filters, setFilters] = useState<Filters>(EMPTY_FILTERS)

  const visible = useMemo(() => applyFilters(data.projects, query, filters), [data.projects, query, filters])
  const unread = data.messages.filter(m => m.unread).length
  const label = SECTIONS.find(s => s.id === section)?.label ?? ''
  const isFiltered = query.trim() !== '' || activeFilterCount(filters) > 0

  const onQuery = (q: string) => {
    setQuery(q)
    if (q.trim() && section !== 'projects') setSection('projects')
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="dsh font-dsh-ui text-dsh-ink">
        <div className="flex min-h-dvh">
          <Sidebar
            section={section}
            onSelect={setSection}
            storage={data.storage}
            unread={unread}
            open={drawer}
            onClose={() => setDrawer(false)}
          />

          <div className="flex min-w-0 flex-1 flex-col">
            <Topbar
              trail={['Oak the Record', label]}
              query={query}
              onQuery={onQuery}
              filters={filters}
              onFilters={setFilters}
              isAdmin={data.isAdmin}
              showScope={section === 'projects'}
              onMenu={() => setDrawer(true)}
            />

            <div className="min-w-0 flex-1 px-4 pb-16 pt-6 sm:px-6 lg:px-8">
              <div className="mb-6 flex flex-wrap items-end justify-between gap-2">
                <div>
                  <h1 className="font-dsh-display text-4xl font-semibold leading-tight sm:text-[2.6rem]">{label}</h1>
                  <p className="mt-1 text-sm text-dsh-mute">
                    {data.isAdmin ? '관리자로 보고 있어요. SaaS 프로젝트도 함께 표시돼요.' : 'Oak the Record 커뮤니티 운영 현황이에요.'}
                  </p>
                </div>
                <p className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs text-dsh-mute">샘플 데이터</p>
              </div>

              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={section}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.18 }}
                >
                  {section === 'overview' && <Overview data={data} />}
                  {section === 'projects' && (
                    <Projects
                      projects={visible}
                      total={data.projects.length}
                      today={data.today}
                      filtered={isFiltered}
                      onReset={() => {
                        setQuery('')
                        setFilters(EMPTY_FILTERS)
                      }}
                    />
                  )}
                  {section === 'analytics' && (
                    <ComingSoon icon={ChartNoAxesColumn} title="Analytics" text="방문, 가입, 후기 노트 작성 추이를 이곳에서 볼 수 있게 준비하고 있어요." />
                  )}
                  {section === 'reports' && (
                    <ComingSoon icon={FileText} title="Reports" text="월간 운영 리포트를 모아 보는 화면이에요. 아직 만들어진 리포트가 없어요." />
                  )}
                  {section === 'chat' && (
                    <ComingSoon icon={MessageSquare} title="Chat" text="멤버와 나누는 대화는 곧 이곳에서 이어서 볼 수 있어요. 지금은 개요 화면에서 최근 메시지를 확인하세요." />
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </MotionConfig>
  )
}
