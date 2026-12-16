'use client'
import { motion } from 'framer-motion'
import { Lock } from 'lucide-react'
import type { ReactNode } from 'react'
import type { Project } from '@/lib/dashboard/types'

/** 뷰가 바뀐 직후 카드 내용이 자리를 잡은 뒤 부드럽게 나타나도록 지연을 준다 */
export function FadeIn({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 0.18, duration: 0.25 }}
    >
      {children}
    </motion.div>
  )
}

/** SaaS 프로젝트(관리자 전용) 표시 */
export function ScopeTag({ scope, compact = false }: { scope: Project['scope']; compact?: boolean }) {
  if (scope !== 'saas') return null
  return (
    <span className="inline-flex h-5 items-center gap-1 whitespace-nowrap rounded-full border border-dsh-sky/30 bg-dsh-sky/10 px-2 text-[11px] font-medium text-dsh-sky">
      <Lock size={10} aria-hidden />
      {compact ? 'SaaS' : 'SaaS · 관리자'}
    </span>
  )
}
