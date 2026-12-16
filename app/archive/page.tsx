import type { Metadata } from 'next'
import Link from 'next/link'
import Lift from '@/components/ui/Lift'
import { getPublicLogs } from '@/lib/publicLogs'
import { formatRating, hasRating } from '@/lib/rating'

export const revalidate = 60

export const metadata: Metadata = {
  title: 'Archive — Oak The Record',
  description: '위스키 시음 기록 아카이브. 로그인 없이 누구나 볼 수 있어요.',
  openGraph: {
    title: 'Archive — Oak The Record',
    description: '위스키 시음 기록 아카이브',
    type: 'website',
  },
}

function titleOf(l: { brand: string; age?: string }) {
  return `${l.brand}${l.age ? ` ${l.age}yr` : ''}`
}

export default async function ArchivePage() {
  let logs: Awaited<ReturnType<typeof getPublicLogs>> = []
  let failed = false
  try {
    logs = await getPublicLogs()
  } catch {
    failed = true
  }

  return (
    <main className="pub-shell">
      <header className="pub-head">
        <Link href="/" className="pub-brand display">Oak The Record</Link>
        <p className="pub-sub">위스키, 그리고 술을 좋아하는 사람의 기록</p>
      </header>

      {failed && <p className="pub-empty">기록을 불러오지 못했어요. 잠시 후 다시 시도해 주세요.</p>}
      {!failed && logs.length === 0 && <p className="pub-empty">아직 공개된 기록이 없어요.</p>}

      <ul className="pub-grid">
        {logs.map(l => (
          <li key={l.id}>
            <Lift style={{ height: '100%' }}>
            <Link href={`/note/${l.id}`} className="pub-card">
              <div className="pub-thumb">
                {l.image_url
                  // eslint-disable-next-line @next/next/no-img-element
                  ? <img src={l.image_url} alt={titleOf(l)} loading="lazy" />
                  : <span className="display">🥃</span>}
              </div>
              <div className="pub-card-body">
                <h2 className="display pub-card-title">{titleOf(l)}</h2>
                <p className="pub-meta">
                  {[l.region, l.abv && `${l.abv}`].filter(Boolean).join(' · ')}
                </p>
                {hasRating(l.score) && <p className="pub-rating mono">{formatRating(l.score)}</p>}
              </div>
            </Link>
            </Lift>
          </li>
        ))}
      </ul>
    </main>
  )
}
