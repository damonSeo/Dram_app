'use client'
import { useState, useEffect } from 'react'
import Lift from '@/components/ui/Lift'
import { useStore } from '@/lib/store'
import { useToast } from '@/components/Toast'
import type { WhiskyLog, TastingEvent } from '@/types'
import { toHundred } from '@/lib/scoreFormat'
import type { NewsItem } from '@/app/api/whisky-news/route'

const INSTAGRAM_HANDLE = 'the_oakarchive'
const NEWS_SOURCES = ['All', 'Whiskybase', 'Distiller', 'WhiskyFun', 'WhiskyNotes', 'Whisky Hoop', '乾杯会 (Kanpaikai)', 'The Spirits Business', 'Just Drinks'] as const
const NEWS_INIT = 5

export default function HomePage() {
  const { setActiveTab, setScanMode, loadLog, collection, setSearchQuery,
          newsBookmarks, addBookmark, removeBookmark, currentUserId, openEvent } = useStore()
  const [upcomingEvents, setUpcomingEvents] = useState<TastingEvent[]>([])

  useEffect(() => {
    fetch('/api/events')
      .then(r => r.json())
      .then((j: { data?: TastingEvent[] }) => {
        const today = new Date().toISOString().slice(0, 10)
        const up = (j.data || [])
          .filter(e => e.event_date >= today)
          .sort((a, b) => a.event_date.localeCompare(b.event_date)) // 가까운 날짜 먼저
          .slice(0, 2)
        setUpcomingEvents(up)
      })
      .catch(() => {})
  }, [])
  const { showToast } = useToast()
  const [homeSearchInput, setHomeSearchInput] = useState('')
  const [news, setNews] = useState<NewsItem[]>([])
  const [newsLoading, setNewsLoading] = useState(true)
  const [newsTab, setNewsTab] = useState<string>('All')
  const [newsShowAll, setNewsShowAll] = useState(false)
  const [bookmarking, setBookmarking] = useState<string | null>(null)

  const isBookmarked = (link: string) => newsBookmarks.some(b => b.link === link)

  const toggleBookmark = async (item: NewsItem, e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (!currentUserId) { showToast('로그인이 필요해요', 'err'); return }
    setBookmarking(item.link)
    try {
      if (isBookmarked(item.link)) {
        const res = await fetch(`/api/news-bookmarks?link=${encodeURIComponent(item.link)}`, { method: 'DELETE' })
        if (!res.ok) {
          const j = await res.json().catch(() => ({})) as { error?: string }
          throw new Error(j.error || '삭제 실패')
        }
        removeBookmark(item.link)
        showToast('북마크 해제됨', 'ok')
      } else {
        const res = await fetch('/api/news-bookmarks', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title: item.title, link: item.link, description: item.description,
            source: item.source, source_url: item.sourceUrl, image: item.image,
            pub_date: item.pubDate,
          }),
        })
        const json = await res.json()
        if (!res.ok) throw new Error(json.error || '저장 실패')
        if (json.data) addBookmark(json.data)
        showToast('아카이브에 저장됨 ✓', 'ok')
      }
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : '실패', 'err')
    } finally {
      setBookmarking(null)
    }
  }

  useEffect(() => {
    fetch('/api/whisky-news')
      .then(r => r.json())
      .then((j: { data?: NewsItem[] }) => { if (j.data) setNews(j.data) })
      .catch(() => {})
      .finally(() => setNewsLoading(false))
  }, [])

  // 탭 변경 시 더보기 리셋
  const handleNewsTab = (tab: string) => {
    setNewsTab(tab)
    setNewsShowAll(false)
  }

  const filteredNews = newsTab === 'All' ? news : news.filter(n => n.source === newsTab)
  const visibleNews  = newsShowAll ? filteredNews : filteredNews.slice(0, NEWS_INIT)
  const hasMore      = filteredNews.length > NEWS_INIT && !newsShowAll

  const goSearch = (name: string) => {
    if (!name.trim()) return
    setSearchQuery(name.trim())
    setActiveTab('search')
  }

  const goScan   = () => { setScanMode('scan');   setActiveTab('scan') }
  const goManual = () => { setScanMode('manual'); setActiveTab('scan') }
  const goQuick  = () => { setScanMode('quick');  setActiveTab('scan') }

  const exceptional = [...collection]
    .filter(l => toHundred(l.score) >= 90)
    .sort((a, b) => toHundred(b.score) - toHundred(a.score))
    .slice(0, 6)

  const recent = collection.slice(0, 3)   // 사이드바에 3개만

  const totalCount = collection.length
  const avgScore   = totalCount > 0
    ? Math.round(collection.reduce((s, l) => s + toHundred(l.score), 0) / totalCount) : 0
  const topRegion  = (() => {
    const freq: Record<string, number> = {}
    collection.forEach(l => { if (l.region) freq[l.region] = (freq[l.region] || 0) + 1 })
    return Object.entries(freq).sort((a, b) => b[1] - a[1])[0]?.[0] || '—'
  })()

  return (
    <div style={{ minHeight: '100vh', background: 'var(--ch)' }}>

      {/* ══ HERO ══ */}
      <div style={{
        position: 'relative', overflow: 'hidden',
        background: 'var(--ch)',
        borderBottom: '1px solid var(--bd)',
      }}>
        <div style={{ position: 'absolute', top: -100, right: -80, width: 480, height: 480, borderRadius: '50%', background: 'transparent', border: '1px solid rgba(255,255,255,0.08)', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', bottom: -60, left: '30%', width: 260, height: 260, borderRadius: '50%', background: 'transparent', border: '1px solid rgba(255,255,255,0.08)', pointerEvents: 'none' }} />

        <div className="hero-wrap" style={{ maxWidth: 1160, margin: '0 auto', padding: '1.5rem 1.5rem 1.5rem', position: 'relative', display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <p className="mono hero-eyebrow" style={{ fontSize: '0.6rem', color: 'rgba(255,90,26,0.6)', letterSpacing: '0.35em', textTransform: 'uppercase', marginBottom: '1rem' }}>
              Private Whisky Archive · Est. 2024
            </p>
            <h1 className="display hero-h1" style={{ fontSize: 'clamp(2.8rem, 6vw, 5rem)', color: 'var(--tx)', letterSpacing: '0.06em', lineHeight: 0.95, marginBottom: '0.5rem' }}>OAK</h1>
            <h2 className="display hero-h2" style={{ fontSize: 'clamp(1rem, 2.5vw, 1.6rem)', color: 'var(--gold)', letterSpacing: '0.38em', textTransform: 'uppercase', marginBottom: '1.5rem' }}>The Record</h2>
            <p className="hero-tagline" style={{ fontSize: '0.9rem', color: 'var(--tx2)', lineHeight: 1.75, maxWidth: 420, marginBottom: '1.5rem' }}>
              위스키 한 잔의 기억을 기록합니다.<br />
              테이스팅 노트, 스코어, 그리고 당신만의 아카이브.
            </p>
            <div className="hero-cta" style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              <button onClick={goScan} className="mono"
                style={{ background: 'var(--accent-solid)', border: 'none', color: 'var(--on-accent)', padding: '1rem 1.5rem', cursor: 'pointer', fontSize: '0.72rem', letterSpacing: '0.1em', textTransform: 'uppercase', fontWeight: 600 }}>
                ⬡ Scan Label
              </button>
              <button onClick={goManual} className="mono"
                style={{ background: 'transparent', border: '1px solid rgba(255,255,255,0.2)', color: 'rgba(242,237,231,0.8)', padding: '1rem 1.5rem', cursor: 'pointer', fontSize: '0.72rem', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                ✎ Manual Entry
              </button>
              <button onClick={goQuick} className="mono"
                style={{ background: 'transparent', border: '1px solid var(--gold)', color: 'var(--gold)', padding: '1rem 1.5rem', cursor: 'pointer', fontSize: '0.72rem', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                ✦ 빠른 노트
              </button>
            </div>
          </div>

          {totalCount > 0 && (
            <div className="home-stats-panel" style={{ flexShrink: 0, display: 'flex', flexDirection: 'column', gap: '0.5rem', background: 'transparent', minWidth: 180 }}>
              {[{ label: 'Bottles', value: totalCount }, { label: 'Avg Score', value: avgScore }, { label: 'Top Region', value: topRegion }].map(s => (
                <div key={s.label} className="stat-card" style={{ padding: '1rem 1.5rem', textAlign: 'center' }}>
                  <p className="display" style={{ fontSize: '1.8rem', color: 'var(--gold)', lineHeight: 1 }}>{s.value}</p>
                  <p className="mono" style={{ fontSize: '0.55rem', color: 'rgba(242,237,231,0.4)', letterSpacing: '0.12em', textTransform: 'uppercase', marginTop: '0' }}>{s.label}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ══ SAND BAND ══ */}
      <div className="sand-band" aria-hidden="true">
        <span>Whisky</span><i /><span>Bourbon</span><i /><span>Cognac</span><i /><span>Cocktail</span><i /><span>Tasting note</span><i /><span>Score / 10</span>
      </div>

      {/* ══ MAIN BODY ══ */}
      <div style={{ maxWidth: 1160, margin: '0 auto', padding: '1.5rem 1.5rem', display: 'grid', gridTemplateColumns: 'minmax(0,1fr) 280px', gap: '1.5rem' }} className="home-shell">

        {/* ── LEFT ── */}
        <div>

          {/* 0. 다가올 시음회 — 모바일에서 뉴스 위에 (데스크탑은 사이드바에) */}
          {upcomingEvents.length > 0 && (
            <div className="events-banner-mobile" style={{ display: 'none', marginBottom: '1.5rem', border: '1px solid var(--gold)', background: 'linear-gradient(135deg, rgba(255,90,26,0.16), rgba(255,90,26,0.05))' }}>
              <div style={{ padding: '0.5rem 1rem', borderBottom: '1px solid var(--bd2)' }}>
                <p className="mono" style={{ fontSize: '0.6rem', color: 'var(--gold)', letterSpacing: '0.12em', textTransform: 'uppercase' }}>🍶 다가올 시음회</p>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                {upcomingEvents.map(ev => {
                  const d = Math.ceil((new Date(ev.event_date + 'T00:00:00').getTime() - Date.now()) / (1000*60*60*24))
                  return (
                    <button key={ev.id} onClick={() => openEvent(ev.id)}
                      style={{ background: 'transparent', border: 'none', cursor: 'pointer', padding: '1rem 1rem', textAlign: 'left', borderTop: '1px solid var(--bd)' }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem' }}>
                        <p style={{ fontSize: '0.85rem', color: 'var(--tx)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{ev.title}</p>
                        <span className="mono" style={{ fontSize: '0.62rem', color: 'var(--gold)', flexShrink: 0, fontWeight: 600 }}>{d > 0 ? `D-${d}` : 'TODAY'}</span>
                      </div>
                      <p className="mono" style={{ fontSize: '0.6rem', color: 'var(--tx3)', marginTop: '0' }}>
                        {ev.featured_bottles.length}개 보틀 · 호스트 @{ev.host_nickname || '익명'}
                      </p>
                    </button>
                  )
                })}
              </div>
            </div>
          )}

          {/* 1. 위스키 뉴스 — 최상단 */}
          <section className="news-section" style={{ marginBottom: '1.5rem' }}>
            {/* 헤더 */}
            <div className="news-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', paddingBottom: '0.5rem', borderBottom: '1px solid var(--bd)' }}>
              <p className="mono news-title" style={{ fontSize: '0.6rem', color: 'var(--tx3)', letterSpacing: '0.18em', textTransform: 'uppercase' }}>
                📰 Whisky News
              </p>
            </div>

            {/* 소스 탭 */}
            <div className="news-tabs" style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem', borderBottom: '1px solid var(--bd)', overflowX: 'auto', WebkitOverflowScrolling: 'touch' }}>
              {NEWS_SOURCES.map(src => (
                <button key={src} onClick={() => handleNewsTab(src)} className="mono news-tab"
                  style={{
                    padding: '0.5rem 1rem', background: 'none', border: 'none', cursor: 'pointer',
                    fontSize: '0.62rem', letterSpacing: '0.06em', whiteSpace: 'nowrap',
                    color: newsTab === src ? 'var(--gold)' : 'var(--tx3)',
                    borderBottom: newsTab === src ? '2px solid var(--gold)' : '2px solid transparent',
                    marginBottom: '-1px', transition: 'all 0.15s', flexShrink: 0,
                  }}>
                  {src}
                  {src !== 'All' && !newsLoading && (
                    <span style={{ marginLeft: '0', opacity: 0.5 }}>
                      ({news.filter(n => n.source === src).length})
                    </span>
                  )}
                </button>
              ))}
            </div>

            {/* 로딩 */}
            {newsLoading && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '1.5rem', background: 'var(--c2)', border: '1px solid var(--bd)' }}>
                <span className="spinner" style={{ width: 14, height: 14, borderWidth: 2 }} />
                <p className="mono" style={{ fontSize: '0.62rem', color: 'var(--tx3)' }}>최신 뉴스 불러오는 중...</p>
              </div>
            )}

            {/* 결과 없음 */}
            {!newsLoading && filteredNews.length === 0 && (
              <p className="mono" style={{ fontSize: '0.65rem', color: 'var(--tx3)', padding: '1.5rem 0' }}>
                {news.length === 0 ? '뉴스를 불러올 수 없어요.' : '해당 소스의 뉴스가 없어요.'}
              </p>
            )}

            {/* 뉴스 목록 */}
            {!newsLoading && visibleNews.length > 0 && (
              <>
                <div className="news-list" style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', background: 'transparent' }}>
                  {visibleNews.map((item, i) => {
                    const bm = isBookmarked(item.link)
                    return (
                      <a key={i} href={item.link} target="_blank" rel="noopener noreferrer" className="news-item"
                        style={{ display: 'flex', gap: '1.5rem', padding: '1rem 1rem', background: 'var(--c2)', textDecoration: 'none', transition: 'background 0.15s', alignItems: 'flex-start' }}
                        onMouseEnter={e => (e.currentTarget as HTMLAnchorElement).style.background = 'var(--c3)'}
                        onMouseLeave={e => (e.currentTarget as HTMLAnchorElement).style.background = 'var(--c2)'}>
                        {item.image ? (
                          <img src={item.image} alt="" className="news-thumb" style={{ width: 56, height: 56, objectFit: 'cover', flexShrink: 0, border: '1px solid var(--bd)' }}
                            onError={e => { (e.currentTarget as HTMLImageElement).style.display = 'none' }} />
                        ) : (
                          <div className="news-thumb" style={{ width: 56, height: 56, background: 'var(--c3)', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem', border: '1px solid var(--bd)' }}>🥃</div>
                        )}
                        <div className="news-body" style={{ flex: 1, minWidth: 0 }}>
                          <div className="news-meta" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0', flexWrap: 'wrap' }}>
                            {newsTab === 'All' && (
                              <span className="mono news-source" style={{ fontSize: '0.48rem', color: 'var(--gold)', letterSpacing: '0.06em', textTransform: 'uppercase', border: '1px solid var(--bd2)', padding: '0 0.5rem', flexShrink: 0 }}>
                                {item.source}
                              </span>
                            )}
                            <span className="mono news-date" style={{ fontSize: '0.48rem', color: 'var(--tx3)' }}>
                              {item.pubDate ? new Date(item.pubDate).toLocaleDateString('ko-KR', { month: 'short', day: 'numeric' }) : ''}
                            </span>
                          </div>
                          <p className="news-title-text" style={{ fontSize: '0.85rem', color: 'var(--tx)', lineHeight: 1.35, marginBottom: '0', overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
                            {item.title}
                          </p>
                          {item.description && (
                            <p className="mono news-desc" style={{ fontSize: '0.58rem', color: 'var(--tx3)', lineHeight: 1.55, overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 1, WebkitBoxOrient: 'vertical' }}>
                              {item.description}
                            </p>
                          )}
                        </div>

                        {/* 북마크 버튼 */}
                        <div className="news-actions" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem', flexShrink: 0 }}>
                          <button onClick={(e) => toggleBookmark(item, e)}
                            disabled={bookmarking === item.link}
                            title={bm ? '아카이브에서 제거' : '아카이브에 저장'}
                            className="news-bookmark"
                            style={{
                              background: bm ? 'var(--gp)' : 'transparent',
                              border: `1px solid ${bm ? 'var(--gold)' : 'var(--bd)'}`,
                              color: bm ? 'var(--gold)' : 'var(--tx3)',
                              cursor: 'pointer', fontSize: '0.85rem', padding: '0 0.5rem',
                              transition: 'all 0.15s', minWidth: 48, minHeight: 48,
                            }}>
                            {bookmarking === item.link ? '…' : (bm ? '★' : '☆')}
                          </button>
                          <span className="news-arrow" style={{ color: 'var(--gold)', fontSize: '0.75rem' }}>↗</span>
                        </div>
                      </a>
                    )
                  })}
                </div>

                {/* 더보기 */}
                {hasMore && (
                  <button onClick={() => setNewsShowAll(true)} className="mono news-more"
                    style={{
                      width: '100%', padding: '1rem', marginTop: '0',
                      background: 'var(--c2)', border: 'none', borderTop: '1px solid var(--bd)',
                      color: 'var(--tx3)', fontSize: '0.68rem', letterSpacing: '0.1em',
                      cursor: 'pointer', transition: 'all 0.15s', textAlign: 'center',
                    }}
                    onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = 'var(--c3)'; (e.currentTarget as HTMLButtonElement).style.color = 'var(--gold)' }}
                    onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = 'var(--c2)'; (e.currentTarget as HTMLButtonElement).style.color = 'var(--tx3)' }}>
                    더보기 ({filteredNews.length - NEWS_INIT}개 더) ↓
                  </button>
                )}
                {newsShowAll && filteredNews.length > NEWS_INIT && (
                  <button onClick={() => setNewsShowAll(false)} className="mono news-more"
                    style={{
                      width: '100%', padding: '1rem', marginTop: '0',
                      background: 'var(--c2)', border: 'none', borderTop: '1px solid var(--bd)',
                      color: 'var(--tx3)', fontSize: '0.68rem', letterSpacing: '0.1em',
                      cursor: 'pointer', transition: 'all 0.15s', textAlign: 'center',
                    }}
                    onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = 'var(--c3)'; (e.currentTarget as HTMLButtonElement).style.color = 'var(--gold)' }}
                    onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = 'var(--c2)'; (e.currentTarget as HTMLButtonElement).style.color = 'var(--tx3)' }}>
                    접기 ↑
                  </button>
                )}
              </>
            )}
          </section>

          {/* 2. 입력 카드 */}
          <section>
            {collection.length === 0 && (
              <p className="display" style={{ fontSize: '1.4rem', color: 'var(--tx2)', marginBottom: '1.5rem', lineHeight: 1.4 }}>
                첫 번째 테이스팅 노트를 시작해보세요
              </p>
            )}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '0.5rem', background: 'transparent' }} className="m-grid-collapse">
              {[
                { icon: '⬡', label: 'AI Scan', title: 'Scan Label', desc: 'Gemini AI로 라벨을 읽고 바틀 정보를 자동 입력', onClick: goScan },
                { icon: '✎', label: 'Manual', title: 'Manual Entry', desc: '직접 입력 — 증류소, 캐스크, 도수까지 세밀하게', onClick: goManual },
                { icon: '✦', label: 'Quick', title: '빠른 노트', desc: '향·맛·여운 칩만 골라 1분 안에 시음 노트 완성', onClick: goQuick },
              ].map(c => (
                <Lift key={c.title} style={{ display: 'flex' }}>
                <div onClick={c.onClick}
                  style={{ background: 'var(--c2)', padding: '1.5rem', cursor: 'pointer', transition: 'background 0.15s', display: 'flex', flexDirection: 'column', gap: '0.5rem', minHeight: 120, flex: 1 }}
                  onMouseEnter={e => (e.currentTarget as HTMLDivElement).style.background = 'var(--c3)'}
                  onMouseLeave={e => (e.currentTarget as HTMLDivElement).style.background = 'var(--c2)'}>
                  <span className="display" style={{ fontSize: '1.4rem', color: 'var(--gold)' }}>{c.icon}</span>
                  <p className="mono" style={{ fontSize: '0.55rem', color: 'var(--gold)', letterSpacing: '0.15em', textTransform: 'uppercase' }}>{c.label}</p>
                  <p className="display" style={{ fontSize: '1rem', color: 'var(--tx)', lineHeight: 1.15 }}>{c.title}</p>
                  <p style={{ fontSize: '0.7rem', color: 'var(--tx3)', lineHeight: 1.5 }}>{c.desc}</p>
                  <span className="mono" style={{ marginTop: 'auto', color: 'var(--gold)', fontSize: '0.65rem' }}>→</span>
                </div>
                </Lift>
              ))}
            </div>
          </section>
        </div>

        {/* ── RIGHT RAIL ── */}
        <aside className="home-rail" style={{ alignSelf: 'start', position: 'sticky', top: 84, display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>

          {/* 0. 다가올 시음회 — 가장 가까운 1~2개 (데스크탑 사이드바 전용) */}
          {upcomingEvents.length > 0 && (
            <div className="events-banner-rail" style={{ border: '1px solid var(--gold)', background: 'linear-gradient(135deg, rgba(255,90,26,0.12), rgba(255,90,26,0.04))' }}>
              <div style={{ padding: '0.5rem 1rem', borderBottom: '1px solid var(--bd2)' }}>
                <p className="mono" style={{ fontSize: '0.58rem', color: 'var(--gold)', letterSpacing: '0.12em', textTransform: 'uppercase' }}>🍶 다가올 시음회</p>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                {upcomingEvents.map(ev => {
                  const d = Math.ceil((new Date(ev.event_date + 'T00:00:00').getTime() - Date.now()) / (1000*60*60*24))
                  return (
                    <button key={ev.id} onClick={() => openEvent(ev.id)}
                      style={{ background: 'transparent', border: 'none', cursor: 'pointer', padding: '0.5rem 1rem', textAlign: 'left', borderTop: '1px solid var(--bd)' }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem' }}>
                        <p style={{ fontSize: '0.8rem', color: 'var(--tx)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{ev.title}</p>
                        <span className="mono" style={{ fontSize: '0.55rem', color: 'var(--gold)', flexShrink: 0 }}>{d > 0 ? `D-${d}` : 'TODAY'}</span>
                      </div>
                      <p className="mono" style={{ fontSize: '0.55rem', color: 'var(--tx3)', marginTop: '0' }}>
                        {ev.featured_bottles.length}개 보틀 · 호스트 @{ev.host_nickname || '익명'}
                      </p>
                    </button>
                  )
                })}
              </div>
            </div>
          )}

          {/* 1. Latest Rating — 3개 compact */}
          {recent.length > 0 && (
            <div style={{ border: '1px solid var(--bd2)', background: 'var(--c2)' }}>
              <div style={{ padding: '0.5rem 1rem', borderBottom: '1px solid var(--bd)', background: 'var(--c3)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <p className="mono" style={{ fontSize: '0.58rem', color: 'var(--gold)', letterSpacing: '0.12em', textTransform: 'uppercase' }}>◈ Latest Rating</p>
                <button onClick={() => setActiveTab('collection')} className="mono"
                  style={{ background: 'none', border: 'none', color: 'var(--tx3)', fontSize: '0.52rem', cursor: 'pointer', letterSpacing: '0.05em' }}>
                  All →
                </button>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', padding: '0.5rem' }}>
                {recent.map((log: WhiskyLog, i) => (
                  <button key={log.id}
                    onClick={() => { loadLog({ ...log }); setActiveTab('share') }}
                    style={{
                      display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 1rem',
                      background: 'transparent', border: 'none', cursor: 'pointer', textAlign: 'left', width: '100%',
                                            transition: 'background 0.15s',
                    }}
                    onMouseEnter={e => (e.currentTarget as HTMLButtonElement).style.background = 'var(--gp)'}
                    onMouseLeave={e => (e.currentTarget as HTMLButtonElement).style.background = 'transparent'}>
                    {log.image_url ? (
                      <img src={log.image_url} alt="" style={{ width: 32, height: 32, objectFit: 'cover', flexShrink: 0, border: '1px solid var(--bd)' }} />
                    ) : (
                      <div style={{ width: 32, height: 32, background: 'var(--c3)', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.85rem', border: '1px solid var(--bd)' }}>🥃</div>
                    )}
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p className="mono" style={{ fontSize: '0.5rem', color: 'var(--gold)', letterSpacing: '0.06em', marginBottom: '0', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {log.region || '—'}
                      </p>
                      <p style={{ fontSize: '0.75rem', color: 'var(--tx)', lineHeight: 1.2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {log.brand || '—'}
                      </p>
                    </div>
                    <div style={{ flexShrink: 0, textAlign: 'right' }}>
                      <p className="display" style={{ fontSize: '1rem', color: 'var(--gold)', lineHeight: 1 }}>{toHundred(log.score)}</p>
                      <p className="mono" style={{ fontSize: '0.44rem', color: 'var(--tx3)' }}>/100</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* 2. Distillery Search — 검색창만 */}
          <div style={{ border: '1px solid var(--bd2)', background: 'var(--c2)' }}>
            <div style={{ padding: '0.5rem 1rem', borderBottom: '1px solid var(--bd)', background: 'var(--c3)' }}>
              <p className="mono" style={{ fontSize: '0.58rem', color: 'var(--gold)', letterSpacing: '0.12em', textTransform: 'uppercase' }}>🏭 Distillery Search</p>
            </div>
            <div style={{ padding: '1rem 1rem' }}>
              <form onSubmit={e => { e.preventDefault(); goSearch(homeSearchInput) }}
                style={{ display: 'flex', gap: '0.5rem' }}>
                <input
                  type="text"
                  value={homeSearchInput}
                  onChange={e => setHomeSearchInput(e.target.value)}
                  placeholder="증류소 검색..."
                  className="mono"
                  style={{ flex: 1, minWidth: 0, padding: '0.5rem 1rem', background: 'var(--c3)', border: '1px solid var(--bd2)', borderRadius: '0.7rem', outline: 'none', color: 'var(--tx)', fontSize: '0.72rem' }}
                />
                <button type="submit" className="mono"
                  style={{ background: 'var(--accent-solid)', border: 'none', borderRadius: '0.7rem', color: 'var(--on-accent)', padding: '0.5rem 1rem', cursor: 'pointer', fontSize: '0.65rem', fontWeight: 600, flexShrink: 0 }}>
                  →
                </button>
              </form>
            </div>
          </div>

          {/* 3. Exceptional */}
          <div style={{ border: '1px solid var(--bd2)', background: 'var(--c2)' }}>
            <div style={{ padding: '0.5rem 1rem', borderBottom: '1px solid var(--bd)', background: 'var(--c3)' }}>
              <p className="mono" style={{ fontSize: '0.58rem', color: 'var(--gold)', letterSpacing: '0.12em', textTransform: 'uppercase' }}>🏆 Exceptional · 90+</p>
            </div>
            {exceptional.length === 0 ? (
              <p className="mono" style={{ fontSize: '0.6rem', color: 'var(--tx3)', padding: '1rem', lineHeight: 1.7 }}>아직 90+ 기록이 없어요.</p>
            ) : (
              <>
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  {exceptional.map((log, i) => (
                    <button key={log.id}
                      onClick={() => { loadLog({ ...log }); setActiveTab('share') }}
                      className="mono"
                      style={{
                        display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 1rem',
                        background: 'transparent', border: 'none', cursor: 'pointer',
                        borderBottom: i === exceptional.length - 1 ? 'none' : '1px solid var(--bd)',
                        textAlign: 'left', width: '100%', transition: 'background 0.15s',
                      }}
                      onMouseEnter={e => (e.currentTarget as HTMLButtonElement).style.background = 'var(--gp)'}
                      onMouseLeave={e => (e.currentTarget as HTMLButtonElement).style.background = 'transparent'}>
                      <span className="display" style={{ fontSize: '1rem', color: 'var(--gold)', minWidth: '2rem' }}>{toHundred(log.score)}</span>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <p style={{ fontSize: '0.7rem', color: 'var(--tx)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', lineHeight: 1.2 }}>{log.brand || '—'}</p>
                        <p style={{ fontSize: '0.52rem', color: 'var(--tx3)', marginTop: '0', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{log.region || '—'}</p>
                      </div>
                    </button>
                  ))}
                </div>
                <div style={{ padding: '0.5rem 1rem', borderTop: '1px solid var(--bd)' }}>
                  <button onClick={() => setActiveTab('collection')} className="mono"
                    style={{ background: 'none', border: 'none', color: 'var(--tx3)', fontSize: '0.55rem', cursor: 'pointer' }}>
                    전체 Archive →
                  </button>
                </div>
              </>
            )}
          </div>

          {/* 4. Follow */}
          <div style={{ border: '1px solid var(--bd2)', background: 'var(--c2)', padding: '1rem 1rem' }}>
            <p className="mono" style={{ fontSize: '0.52rem', color: 'var(--tx3)', letterSpacing: '0.14em', textTransform: 'uppercase', marginBottom: '0.5rem' }}>Follow</p>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <a href={`https://instagram.com/${INSTAGRAM_HANDLE}`} target="_blank" rel="noopener noreferrer"
                title={`@${INSTAGRAM_HANDLE}`}
                style={{ width: 38, height: 38, display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid var(--bd)', background: 'var(--c3)', textDecoration: 'none', transition: 'border-color 0.2s, background 0.2s' }}
                onMouseEnter={e => { (e.currentTarget as HTMLAnchorElement).style.borderColor = '#DD2A7B'; (e.currentTarget as HTMLAnchorElement).style.background = 'var(--c4)' }}
                onMouseLeave={e => { (e.currentTarget as HTMLAnchorElement).style.borderColor = 'var(--bd)'; (e.currentTarget as HTMLAnchorElement).style.background = 'var(--c3)' }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                  <defs><linearGradient id="ig2" x1="0%" y1="100%" x2="100%" y2="0%"><stop offset="0%" stopColor="#F58529"/><stop offset="50%" stopColor="#DD2A7B"/><stop offset="100%" stopColor="#8134AF"/></linearGradient></defs>
                  <rect x="2" y="2" width="20" height="20" rx="5" stroke="url(#ig2)" strokeWidth="1.8" fill="none"/>
                  <circle cx="12" cy="12" r="4" stroke="url(#ig2)" strokeWidth="1.8" fill="none"/>
                  <circle cx="17.5" cy="6.5" r="1" fill="url(#ig2)"/>
                </svg>
              </a>
            </div>
          </div>

          {/* 5. About */}
          <div style={{ padding: '1rem 1rem', border: '1px solid var(--bd)', background: 'var(--c2)' }}>
            <p className="mono" style={{ fontSize: '0.52rem', color: 'var(--tx3)', letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: '0.5rem' }}>About</p>
            <p style={{ fontSize: '0.72rem', color: 'var(--tx2)', lineHeight: 1.75 }}>
              위스키 테이스팅 노트를 기록하고 공유하는 개인 아카이브. AI 라벨 스캔부터 상세 노트까지.
            </p>
          </div>
        </aside>
      </div>
    </div>
  )
}
