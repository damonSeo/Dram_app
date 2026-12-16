import { createClient } from '@supabase/supabase-js'
import { cache } from 'react'
import type { WhiskyLog } from '@/types'

/**
 * 공개 페이지용 읽기 전용 데이터 접근.
 * 쿠키를 쓰지 않는 익명 클라이언트라서 로그인 없이도 동작하고 캐시도 가능하다.
 * (whisky_logs / profiles 는 RLS 에서 누구나 SELECT 가능)
 */
function publicClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  if (!url || !key) throw new Error('Supabase env vars not configured')
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } })
}

export type PublicLog = WhiskyLog & { author?: string }

async function withAuthors(logs: WhiskyLog[]): Promise<PublicLog[]> {
  const ids = [...new Set(logs.map(l => l.user_id).filter(id => id && id !== 'anonymous'))]
  if (ids.length === 0) return logs
  const { data } = await publicClient().from('profiles').select('id, nickname').in('id', ids)
  const names = new Map((data ?? []).map((p: { id: string; nickname: string | null }) => [p.id, p.nickname ?? '']))
  return logs.map(l => ({ ...l, author: names.get(l.user_id) || undefined }))
}

export const getPublicLogs = cache(async (): Promise<PublicLog[]> => {
  const { data, error } = await publicClient()
    .from('whisky_logs')
    .select('*')
    .order('created_at', { ascending: false })
  if (error) throw new Error(error.message)
  return withAuthors((data ?? []) as WhiskyLog[])
})

export const getPublicLog = cache(async (id: string): Promise<PublicLog | null> => {
  // uuid 형식이 아니면 DB 에러 대신 바로 not found
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null
  const { data, error } = await publicClient()
    .from('whisky_logs')
    .select('*')
    .eq('id', id)
    .maybeSingle()
  if (error) throw new Error(error.message)
  if (!data) return null
  const [withAuthor] = await withAuthors([data as WhiskyLog])
  return withAuthor
})
