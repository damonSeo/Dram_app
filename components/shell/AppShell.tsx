'use client'
import { useMemo, useState } from 'react'
import { LayoutGroup, motion } from 'framer-motion'
import { House, LibraryBig, PenLine, Plus, Search, FileText } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { useStore } from '@/lib/store'
import { useToast } from '@/components/Toast'
import UserMenu from '@/components/UserMenu'
import type { TabName } from '@/types'

type NavItem = { id: TabName; label: string; icon: LucideIcon }

// 사이드바·하단바 공통 메뉴 (기존 상단 탭과 동일)
const NAV: NavItem[] = [
  { id: 'home', label: 'Home', icon: House },
  { id: 'tasting', label: 'Notes', icon: PenLine },
  { id: 'collection', label: 'Archive', icon: LibraryBig },
  { id: 'posts', label: 'My Posts', icon: FileText },
  { id: 'search', label: 'Search', icon: Search },
]

const CRUMB: Record<TabName, string> = {
  home: 'Home',
  scan: 'Scan',
  tasting: 'Notes',
  collection: 'Archive',
  share: 'Share',
  cocktail: 'Cocktail',
  search: 'Search',
  event: 'Events',
  events: 'Events',
  posts: 'My Posts',
}

// 노트 개수 목표 단계 — 사이드바 진행 바용
const MILESTONES = [10, 25, 50, 100, 200, 500]

export default function AppShell({
  children,
  onSearch,
}: {
  children: React.ReactNode
  onSearch: (q: string) => void
}) {
  const {
    activeTab, setActiveTab, isDirty, startNewNote, saveCurrentLog, resetCurrentLog,
    collection, currentUserId, setSearchQuery,
  } = useStore()
  const { showToast } = useToast()

  const [confirm, setConfirm] = useState<{ open: boolean; target?: TabName; action?: 'navigate' | 'new' }>({ open: false })
  const [busy, setBusy] = useState(false)
  const [q, setQ] = useState('')

  const canTriggerDirty = activeTab === 'scan' || activeTab === 'tasting'
  const isActive = (id: TabName) => activeTab === id

  const go = (tab: TabName) => {
    if (tab === activeTab) return
    if (isDirty && canTriggerDirty) setConfirm({ open: true, target: tab, action: 'navigate' })
    else setActiveTab(tab)
  }

  const newNote = () => {
    if (isDirty && canTriggerDirty) setConfirm({ open: true, action: 'new' })
    else startNewNote()
  }

  const submitSearch = () => {
    const v = q.trim()
    if (!v) { go('search'); return }
    setSearchQuery(v)
    onSearch(v)
    setQ('')
    if (activeTab !== 'search') go('search')
  }

  const proceedWithoutSave = () => {
    if (confirm.action === 'new') startNewNote()
    else if (confirm.target) { resetCurrentLog(); setActiveTab(confirm.target) }
    setConfirm({ open: false })
  }

  const saveThenProceed = async () => {
    setBusy(true)
    try {
      await saveCurrentLog()
      showToast('컬렉션에 저장됨', 'ok')
      if (confirm.action === 'new') startNewNote()
      else if (confirm.target) setActiveTab(confirm.target)
      setConfirm({ open: false })
    } catch (e: unknown) {
      showToast(e instanceof Error ? e.message : '저장 실패', 'err')
    } finally {
      setBusy(false)
    }
  }

  // 내 노트 수 → 다음 목표까지의 진행률 (로그인했을 때만)
  const meter = useMemo(() => {
    if (!currentUserId) return null
    const mine = collection.filter(l => l.user_id === currentUserId).length
    const next = MILESTONES.find(m => mine < m) ?? MILESTONES[MILESTONES.length - 1]
    const pct = Math.min(100, Math.round((mine / next) * 100))
    return { mine, next, pct }
  }, [collection, currentUserId])

  return (
    <div className="app-shell">
      {/* ── 데스크탑 사이드바 ── */}
      <aside className="shell-side" aria-label="사이드바">
        <button className="shell-brand" onClick={() => go('home')} title="홈으로">
          <span className="shell-mark" aria-hidden>O</span>
          <span>
            <span className="shell-brand-name" style={{ display: 'block' }}>Oak the Record</span>
            <span className="shell-brand-sub" style={{ display: 'block' }}>Whisky archive</span>
          </span>
        </button>

        <nav className="shell-nav" aria-label="주요 메뉴">
          <LayoutGroup id="side-nav">
            {NAV.map(item => {
              const Icon = item.icon
              const on = isActive(item.id)
              return (
                <button key={item.id} className="shell-link" aria-current={on ? 'page' : undefined} onClick={() => go(item.id)}>
                  {on && <motion.span layoutId="side-pill" className="shell-pill" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />}
                  <Icon size={18} aria-hidden />
                  <span>{item.label}</span>
                  {on && isDirty && canTriggerDirty && <span className="shell-dot" title="저장하지 않은 변경사항" />}
                </button>
              )
            })}
          </LayoutGroup>
        </nav>

        <div className="shell-side-foot">
          {meter && (
            <div className="shell-meter">
              <div className="shell-meter-row"><span>내 노트</span><b>{meter.mine} / {meter.next}</b></div>
              <div className="shell-meter-track" role="progressbar" aria-valuenow={meter.pct} aria-valuemin={0} aria-valuemax={100} aria-label="다음 목표까지 진행률">
                <div className="shell-meter-fill" style={{ width: `${meter.pct}%` }} />
              </div>
              <p className="shell-meter-note">다음 목표 {meter.next}개까지 {Math.max(meter.next - meter.mine, 0)}개 남았어요</p>
            </div>
          )}
          <UserMenu />
        </div>
      </aside>

      <div className="shell-body">
        {/* ── 상단바: 브레드크럼 · 검색 · 새 노트 ── */}
        <div className="shell-top">
          <button className="shell-mark shell-top-user" onClick={() => go('home')} title="홈으로" aria-label="홈으로"
            style={{ border: 0, cursor: 'pointer', width: 40, height: 40, minWidth: 40 }}>O</button>
          <nav className="shell-crumbs" aria-label="현재 위치">
            <span className="crumb-root">Oak the Record</span>
            <span className="crumb-sep" aria-hidden>/</span>
            <b>{CRUMB[activeTab] ?? 'Home'}</b>
          </nav>
          <form className="shell-search" role="search" onSubmit={(e) => { e.preventDefault(); submitSearch() }}>
            <Search size={16} aria-hidden />
            <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="검색" aria-label="검색" enterKeyHint="search" />
          </form>
          <button className="shell-newnote" onClick={newNote} title="새 노트 시작">
            <Plus size={18} aria-hidden /><span>새 노트</span>
          </button>
          <div className="shell-top-user"><UserMenu /></div>
        </div>

        {children}
      </div>

      {/* ── 모바일 하단 바 ── */}
      <nav className="bottom-nav" aria-label="하단 메뉴">
        <LayoutGroup id="bottom-nav">
          {NAV.map(item => {
            const Icon = item.icon
            const on = isActive(item.id)
            return (
              <button key={item.id} aria-current={on ? 'page' : undefined} onClick={() => go(item.id)}>
                {on && <motion.span layoutId="bottom-pill" className="bn-pill" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />}
                <Icon size={20} aria-hidden />
                <span>{item.label}</span>
              </button>
            )
          })}
        </LayoutGroup>
      </nav>

      {/* ── 저장 확인 모달 ── */}
      {confirm.open && (
        <div
          style={{ position: 'fixed', inset: 0, background: 'rgba(5,3,16,0.78)', backdropFilter: 'blur(6px)', zIndex: 2000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}
          onClick={(e) => { if (e.target === e.currentTarget && !busy) setConfirm({ open: false }) }}>
          <div role="dialog" aria-modal="true" aria-label="저장하지 않은 변경사항" style={{ background: 'var(--solid-panel)', border: '1px solid var(--bd2)', borderRadius: '1.1rem', maxWidth: 440, width: '100%', boxShadow: '0 30px 80px rgba(0,0,0,0.6)' }}>
            <div style={{ padding: '1rem 1.25rem', borderBottom: '1px solid var(--bd)' }}>
              <p style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--tx)' }}>저장하지 않은 변경사항이 있어요</p>
            </div>
            <div style={{ padding: '1.25rem' }}>
              <p style={{ color: 'var(--tx)', fontSize: '0.9rem', lineHeight: 1.6, marginBottom: '0.5rem' }}>
                저장 없이 {confirm.action === 'new' ? '새 노트를 시작' : '다른 화면으로 이동'}할까요?
              </p>
              <p style={{ fontSize: '0.8rem', color: 'var(--tx3)', lineHeight: 1.5 }}>
                지금 작성 중인 노트가 컬렉션에 저장되지 않았어요.
              </p>
            </div>
            <div className="m-confirm-actions" style={{ padding: '0.85rem 1.25rem', borderTop: '1px solid var(--bd)', display: 'flex', gap: '0.5rem', justifyContent: 'flex-end', flexWrap: 'wrap' }}>
              <button className="btn-ghost" disabled={busy} onClick={() => setConfirm({ open: false })}>취소</button>
              <button className="btn-outline-gold" disabled={busy} onClick={saveThenProceed}>
                {busy ? <span className="spinner" /> : null}저장하고 이동
              </button>
              <button className="btn-ghost" disabled={busy} onClick={proceedWithoutSave}
                style={{ borderColor: 'rgba(251,113,133,0.55)', color: '#fda4af' }}>
                저장 없이 이동
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
