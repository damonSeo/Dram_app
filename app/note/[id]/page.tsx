import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getPublicLog } from '@/lib/publicLogs'
import { formatRating, hasRating, toTen } from '@/lib/rating'

export const revalidate = 60

type Props = { params: Promise<{ id: string }> }

function titleOf(l: { brand: string; age?: string }) {
  return `${l.brand}${l.age ? ` ${l.age}yr` : ''}`
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params
  const log = await getPublicLog(id).catch(() => null)
  if (!log) return { title: 'Note — Oak The Record' }
  const title = `${titleOf(log)} — Oak The Record`
  const description = [hasRating(log.score) && formatRating(log.score), log.comment?.slice(0, 90)].filter(Boolean).join(' · ') || '위스키 시음 기록'
  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: 'article',
      images: log.image_url ? [{ url: log.image_url }] : undefined,
    },
    twitter: {
      card: log.image_url ? 'summary_large_image' : 'summary',
      title,
      description,
    },
  }
}

export default async function NotePage({ params }: Props) {
  const { id } = await params
  const log = await getPublicLog(id).catch(() => null)
  if (!log) notFound()

  const info = [
    log.region,
    log.abv,
    log.casks?.length ? log.casks.join(', ') : '',
    log.cask_no && `Cask No. ${log.cask_no}`,
    log.bottles && `Bottle ${log.bottles}`,
  ].filter(Boolean).join(' · ')

  const sections: [string, string | undefined][] = [
    ['향', log.nose],
    ['맛', log.palate],
    ['여운', log.finish],
    ['총평', log.comment],
  ]

  return (
    <main className="pub-shell pub-note">
      <nav className="pub-back">
        <Link href="/archive">← Archive</Link>
      </nav>

      {log.image_url && (
        <div className="pub-hero">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={log.image_url} alt={titleOf(log)} />
        </div>
      )}

      <h1 className="display pub-title">🥃 {titleOf(log)}</h1>

      <div className="pub-body">
        {sections.filter(([, v]) => v && v.trim()).map(([label, text]) => (
          <section key={label}>
            <h2 className="pub-label">{label}</h2>
            <p className="pub-text">{text}</p>
          </section>
        ))}
      </div>

      <hr className="pub-rule" />
      {info && <p className="pub-info">{info}</p>}
      {hasRating(log.score) && (
        <p className="pub-rating mono" aria-label={`평점 10점 만점에 ${toTen(log.score).toFixed(1)}점`}>
          {formatRating(log.score)}
        </p>
      )}
      <p className="pub-by">
        {log.author ? `${log.author} · ` : ''}{log.date}
      </p>
    </main>
  )
}
