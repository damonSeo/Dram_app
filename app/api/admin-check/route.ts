import { NextResponse } from 'next/server'
import { getViewer } from '@/lib/dashboard/dal'

// 관리자 여부만 알려준다 (메뉴에 대시보드 링크를 보일지 결정용).
// 실제 접근 제어는 /dashboard 서버 렌더링(DAL)에서 따로 한다.
export const dynamic = 'force-dynamic'

export async function GET() {
  const { isAdmin } = await getViewer()
  return NextResponse.json({ isAdmin }, { headers: { 'Cache-Control': 'no-store' } })
}
