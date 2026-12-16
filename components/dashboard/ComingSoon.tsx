'use client'
import type { LucideIcon } from 'lucide-react'
import { GlassCard } from './ui'

export function ComingSoon({ icon: Icon, title, text }: { icon: LucideIcon; title: string; text: string }) {
  return (
    <GlassCard hover={false} className="mx-auto mt-6 grid max-w-xl place-items-center gap-3 px-6 py-16 text-center">
      <span className="grid h-12 w-12 place-items-center rounded-2xl bg-dsh-accent/20 text-dsh-soft">
        <Icon size={22} aria-hidden />
      </span>
      <h2 className="font-dsh-display text-2xl font-semibold">{title}</h2>
      <p className="text-sm leading-relaxed text-dsh-mute">{text}</p>
    </GlassCard>
  )
}
