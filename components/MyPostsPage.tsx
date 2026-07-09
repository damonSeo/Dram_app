'use client'
import { useEffect, useState, useCallback } from 'react'
import { useStore } from '@/lib/store'
import { useToast } from '@/components/Toast'
import type { WhiskyLog } from '@/types'

type Filter = 'all' | 'insta' | 'blog'

export default function MyPostsPage() {
  const { currentUserId, setActiveTab, loadLog } = useStore()
  const { showToast } = useToast()
  const [logs, setLogs] = useState<WhiskyLog[]>([])
  const [loading, setLoading] = useState(false)
  const [filter, setFilter] = useState<Filter>('all')

  const load = useCallback(async () => {
    if (!currentUserId) return
    setLoading(true)
    try {
      const res = await fetch('/api/whisky-logs?mine=1')
      const j = await res.json() as { data?: WhiskyLog[] }
      const withPosts = (j.data || []).filter((l) => l.insta_post || l.blog_post)
      setLogs(withPosts)
    } catch {
      showToast('불러오기 실패', 'err')
    } finally {
      setLoading(false)
    }
  }, [currentUserId, showToast])

  useEffect(() => { load() }, [load])

  const copy = async (text: string) => {
    try { await navigator.clipboard.writeText(text); showToast('복사됨', 'ok') }
    catch { showToast('복사 실패', 'err') }
  }

  // ── 비로그인: 잠금 안내 ──
  if (!currentUserId) {
    return (
      <div className="m-page" style={{ maxWidth: 640, margin: '0 auto', padding: '3rem 1.25rem', textAlign: 'center' }}>
        <p style={{ fontSize: '2rem', marginBottom: '0.75rem' }}>🔒</p>
        <p className="display" style={{ fontSize: '1.2rem', color: 'var(--tx)', marginBottom: '0.5rem' }}>내 글</p>
        <p style={{ fontSize: '0.85rem', color: 'var(--tx2)', lineHeight: 1.7, marginBottom: '1.5rem' }}>
          로그인하면 저장한 인스타·블로그 글을<br />여기서 나만 모아볼 수 있어요.
        </p>
        <p className="mono" style={{ fontSize: '0.7rem', color: 'var(--tx3)' }}>
          우측 상단 메뉴에서 로그인해주세요.
        </p>
      </div>
    )
  }

  const visible = logs.filter((l) =>
    filter === 'all' ? true : filter === 'insta' ? !!l.insta_post : !!l.blog_post
  )

  const FILTERS: { id: Filter; label: string }[] = [
    { id: 'all', label: '전체' },
    { id: 'insta', label: '📸 인스타' },
    { id: 'blog', label: '📝 블로그' },
  ]

  return (
    <div className="m-page" style={{ maxWidth: 720, margin: '0 auto', padding: '2rem 1.25rem' }}>
      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
        <div>
          <p className="mono" style={{ fontSize: '0.6rem', color: 'var(--gold)', letterSpacing: '0.18em', marginBottom: '0.35rem' }}>MY POSTS · 나만 보기</p>
          <h1 className="display" style={{ fontSize: '1.5rem', color: 'var(--tx)' }}>내 글</h1>
        </div>
        <button className="btn-ghost" style={{ fontSize: '0.7rem' }} onClick={load} disabled={loading}>↺ 새로고침</button>
      </div>

      {/* 필터 */}
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.25rem' }}>
        {FILTERS.map((f) => (
          <button key={f.id} className="mono" onClick={() => setFilter(f.id)}
            style={{
              fontSize: '0.68rem', padding: '0.4rem 0.8rem', cursor: 'pointer',
              border: `1px solid ${filter === f.id ? 'var(--gold)' : 'var(--bd)'}`,
              background: filter === f.id ? 'var(--gold)' : 'transparent',
              color: filter === f.id ? '#000' : 'var(--tx2)',
              borderRadius: 2, letterSpacing: '0.06em',
            }}>
            {f.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '2rem 0' }}>
          <span className="spinner" />
          <span className="mono" style={{ fontSize: '0.72rem', color: 'var(--gold)' }}>불러오는 중…</span>
        </div>
      ) : visible.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '3rem 1rem', color: 'var(--tx3)' }}>
          <p style={{ fontSize: '1.6rem', marginBottom: '0.75rem' }}>✍️</p>
          <p style={{ fontSize: '0.85rem', color: 'var(--tx2)', lineHeight: 1.7 }}>
            아직 저장한 글이 없어요.<br />
            노트 → Share에서 인스타/블로그 글을 만든 뒤<br />
            <strong style={{ color: 'var(--gold)' }}>💾 저장</strong> 을 누르면 여기에 모입니다.
          </p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {visible.map((log) => {
            const items: { kind: 'insta' | 'blog'; label: string; text: string }[] = []
            if ((filter === 'all' || filter === 'insta') && log.insta_post) items.push({ kind: 'insta', label: '📸 인스타그램', text: log.insta_post })
            if ((filter === 'all' || filter === 'blog') && log.blog_post) items.push({ kind: 'blog', label: '📝 블로그', text: log.blog_post })
            return (
              <div key={log.id} style={{ border: '1px solid var(--bd2)', background: 'var(--c2)', padding: '1rem 1.1rem' }}>
                {/* 헤더 */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem', gap: '0.5rem' }}>
                  <div style={{ minWidth: 0 }}>
                    <p className="display" style={{ fontSize: '1rem', color: 'var(--tx)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {log.brand || '—'} {log.age || ''}
                    </p>
                    <p className="mono" style={{ fontSize: '0.62rem', color: 'var(--tx3)', letterSpacing: '0.06em' }}>
                      {[log.region, log.date].filter(Boolean).join(' · ')}
                    </p>
                  </div>
                  <button className="btn-ghost" style={{ fontSize: '0.62rem', flexShrink: 0 }}
                    onClick={() => { loadLog({ ...log }); setActiveTab('share') }}>
                    편집 →
                  </button>
                </div>

                {items.map((it) => (
                  <div key={it.kind} style={{ marginTop: '0.5rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.35rem' }}>
                      <span className="mono" style={{ fontSize: '0.6rem', color: 'var(--gold)', letterSpacing: '0.1em' }}>{it.label}</span>
                      <button className="btn-ghost" style={{ fontSize: '0.62rem' }} onClick={() => copy(it.text)}>📋 복사</button>
                    </div>
                    <p style={{
                      fontSize: '0.8rem', color: 'var(--tx2)', lineHeight: 1.7, whiteSpace: 'pre-wrap',
                      background: 'var(--c3, rgba(255,255,255,0.02))', padding: '0.75rem', border: '1px solid var(--bd)',
                    }}>
                      {it.text}
                    </p>
                  </div>
                ))}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
