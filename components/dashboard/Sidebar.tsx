'use client'
import clsx from 'clsx'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ChartNoAxesColumn,
  FileText,
  FolderKanban,
  HardDrive,
  LayoutDashboard,
  MessageSquare,
  Wine,
  X,
  type LucideIcon,
} from 'lucide-react'
import { useEffect } from 'react'

export type SectionId = 'overview' | 'projects' | 'analytics' | 'reports' | 'chat'

export const SECTIONS: { id: SectionId; label: string; icon: LucideIcon }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'projects', label: 'Projects', icon: FolderKanban },
  { id: 'analytics', label: 'Analytics', icon: ChartNoAxesColumn },
  { id: 'reports', label: 'Reports', icon: FileText },
  { id: 'chat', label: 'Chat', icon: MessageSquare },
]

type Props = {
  section: SectionId
  onSelect: (id: SectionId) => void
  storage: { percent: number; usedGb: number; totalGb: number }
  unread: number
  open: boolean
  onClose: () => void
}

function Panel({ section, onSelect, storage, unread, onClose, mobile }: Omit<Props, 'open'> & { mobile?: boolean }) {
  return (
    <div className="flex h-full flex-col gap-6 p-4">
      <div className="flex items-center gap-3 px-2 pt-1">
        <span className="grid h-10 w-10 place-items-center rounded-xl border border-white/15 bg-dsh-accent/25 text-dsh-soft">
          <Wine size={20} aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate font-dsh-display text-xl font-semibold leading-tight">Oak the Record</p>
          <p className="truncate text-xs text-dsh-mute">Whisky workspace</p>
        </div>
        {mobile && (
          <button
            type="button"
            onClick={onClose}
            aria-label="메뉴 닫기"
            className="grid h-11 w-11 place-items-center rounded-xl text-dsh-mute hover:bg-white/10 hover:text-dsh-ink"
          >
            <X size={20} aria-hidden />
          </button>
        )}
      </div>

      <nav aria-label="주요 메뉴" className="flex flex-col gap-1">
        {SECTIONS.map(({ id, label, icon: Icon }) => {
          const active = section === id
          return (
            <button
              key={id}
              type="button"
              aria-current={active ? 'page' : undefined}
              onClick={() => {
                onSelect(id)
                onClose()
              }}
              className={clsx(
                'relative flex h-11 items-center gap-3 rounded-xl px-3 text-left text-[15px] transition-colors',
                active ? 'text-dsh-ink' : 'text-dsh-mute hover:text-dsh-ink',
              )}
            >
              {active && (
                <motion.span
                  layoutId={mobile ? 'nav-pill-m' : 'nav-pill'}
                  className="absolute inset-0 border border-white/12 bg-white/[0.08]"
                  style={{ borderRadius: 12 }}
                  transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                />
              )}
              <Icon size={18} aria-hidden className={clsx('relative', active && 'text-dsh-soft')} />
              <span className="relative flex-1">{label}</span>
              {id === 'chat' && unread > 0 && (
                <span className="relative grid h-5 min-w-5 place-items-center rounded-full bg-dsh-accent px-1.5 text-[11px] font-semibold text-[#0e1a16]">
                  {unread}
                </span>
              )}
            </button>
          )
        })}
      </nav>

      <div className="mt-auto rounded-2xl border border-white/10 bg-white/[0.04] p-4">
        <div className="flex items-center gap-2 text-sm text-dsh-mute">
          <HardDrive size={16} aria-hidden />
          <span className="flex-1">Storage</span>
          <span className="font-medium text-dsh-ink">{storage.percent}%</span>
        </div>
        <div
          role="progressbar"
          aria-label="스토리지 사용량"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={storage.percent}
          className="mt-3 h-2 overflow-hidden rounded-full bg-white/10"
        >
          <motion.div
            className="h-full rounded-full bg-dsh-accent"
            initial={{ width: 0 }}
            animate={{ width: `${storage.percent}%` }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          />
        </div>
        <p className="mt-2 text-xs text-dsh-mute">
          {storage.totalGb}GB 중 {storage.usedGb}GB 사용 중
        </p>
      </div>
    </div>
  )
}

export function Sidebar(props: Props) {
  const { open, onClose } = props

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  return (
    <>
      <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 border-r border-white/10 bg-white/[0.03] backdrop-blur-xl lg:block">
        <Panel {...props} />
      </aside>

      <AnimatePresence>
        {open && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.button
              type="button"
              aria-label="메뉴 닫기"
              onClick={onClose}
              className="absolute inset-0 bg-black/60"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            />
            <motion.aside
              className="absolute inset-y-0 left-0 w-[min(18rem,85vw)] overflow-y-auto border-r border-white/10 bg-dsh-bg/95 backdrop-blur-xl"
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', stiffness: 380, damping: 36 }}
            >
              <Panel {...props} mobile />
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  )
}
