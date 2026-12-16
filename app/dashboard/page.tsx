import type { Metadata } from 'next'
import { DashboardShell } from '@/components/dashboard/DashboardShell'
import { getDashboardData } from '@/lib/dashboard/dal'

export const metadata: Metadata = {
  title: 'Dashboard · Oak the Record',
  robots: { index: false, follow: false },
}

export default async function DashboardPage() {
  // 관리자 판별과 데이터 필터링은 서버(DAL)에서 끝낸다. 비관리자에게는 SaaS 프로젝트가 아예 전달되지 않는다.
  const data = await getDashboardData()
  return <DashboardShell data={data} />
}
