import { NextRequest, NextResponse } from 'next/server'
import { getServerClient } from '@/lib/supabaseServer'

// 쓰기(저장·수정·삭제)는 실제 계정(이메일/구글/카카오)으로 로그인한 본인만 가능.
// DB(RLS)에서도 같은 규칙을 강제하고, 여기서는 친절한 안내와 401을 돌려준다.
type Supa = Awaited<ReturnType<typeof getServerClient>>
async function requireMember(supabase: Supa) {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return { user: null, res: NextResponse.json({ error: '로그인이 필요해요. 로그인한 뒤 저장할 수 있어요.', code: 'LOGIN_REQUIRED' }, { status: 401 }) }
  }
  if (user.is_anonymous) {
    return { user: null, res: NextResponse.json({ error: '게스트로는 저장할 수 없어요. 이메일·구글·카카오로 로그인해 주세요.', code: 'MEMBER_REQUIRED' }, { status: 401 }) }
  }
  return { user, res: null }
}

// GET /api/whisky-logs                 → all logs (visible to everyone)
// GET /api/whisky-logs?user_id=<uuid>  → logs of a specific user
// GET /api/whisky-logs?mine=1          → current user's logs only
export async function GET(req: NextRequest) {
  try {
    const supabase = await getServerClient()
    const userId = req.nextUrl.searchParams.get('user_id')
    const mine = req.nextUrl.searchParams.get('mine')

    let query = supabase.from('whisky_logs').select('*').order('created_at', { ascending: false })
    if (mine) {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return NextResponse.json({ data: [] })
      query = query.eq('user_id', user.id)
    } else if (userId) {
      query = query.eq('user_id', userId)
    }
    const { data, error } = await query
    if (error) return NextResponse.json({ error: error.message }, { status: 500 })
    return NextResponse.json({ data })
  } catch (e: unknown) {
    return NextResponse.json({ error: e instanceof Error ? e.message : 'Error' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const supabase = await getServerClient()
    const { user, res } = await requireMember(supabase)
    if (!user) return res
    const body = await req.json()
    const log = {
      ...body,
      user_id: user.id,
      date: body.date || new Date().toISOString().split('T')[0],
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }
    const { data, error } = await supabase.from('whisky_logs').insert(log).select().single()
    if (error) return NextResponse.json({ error: error.message }, { status: 500 })
    return NextResponse.json({ data })
  } catch (e: unknown) {
    return NextResponse.json({ error: e instanceof Error ? e.message : 'Error' }, { status: 500 })
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const supabase = await getServerClient()
    const { user, res } = await requireMember(supabase)
    if (!user) return res
    const body = await req.json()
    const { id, user_id: _ignored, ...fields } = body
    void _ignored

    // 본인 글만 수정 (user_id 는 바꿀 수 없다)
    const { data, error } = await supabase
      .from('whisky_logs')
      .update({ ...fields, updated_at: new Date().toISOString() })
      .eq('id', id)
      .eq('user_id', user.id)
      .select()
      .maybeSingle()
    if (error) return NextResponse.json({ error: error.message }, { status: 500 })
    if (!data) return NextResponse.json({ error: '수정할 수 있는 노트를 찾지 못했어요. 내가 쓴 노트만 수정할 수 있어요.' }, { status: 404 })
    return NextResponse.json({ data })
  } catch (e: unknown) {
    return NextResponse.json({ error: e instanceof Error ? e.message : 'Error' }, { status: 500 })
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const supabase = await getServerClient()
    const { user, res } = await requireMember(supabase)
    if (!user) return res
    const { id } = await req.json() as { id: string }
    const { error } = await supabase.from('whisky_logs').delete().eq('id', id).eq('user_id', user.id)
    if (error) return NextResponse.json({ error: error.message }, { status: 500 })
    return NextResponse.json({ ok: true })
  } catch (e: unknown) {
    return NextResponse.json({ error: e instanceof Error ? e.message : 'Error' }, { status: 500 })
  }
}
