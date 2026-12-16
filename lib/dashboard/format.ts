// 서버·클라이언트 양쪽에서 쓰는 순수 함수 (타임존 영향이 없도록 YYYY-MM-DD 를 UTC 일수로 계산)

export function dayNumber(iso: string): number {
  const [y, m, d] = iso.split('-').map(Number)
  return Math.round(Date.UTC(y, m - 1, d) / 86_400_000)
}

export function fmtDay(iso: string): string {
  const [, m, d] = iso.split('-').map(Number)
  return `${m}월 ${d}일`
}

export function fmtFull(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number)
  return `${y}.${String(m).padStart(2, '0')}.${String(d).padStart(2, '0')}`
}

/** 마감까지 남은 일수와 표시 문구 */
export function dueInfo(due: string, today: string, done: boolean): { text: string; late: boolean } {
  if (done) return { text: '완료', late: false }
  const diff = dayNumber(due) - dayNumber(today)
  if (diff < 0) return { text: `${-diff}일 지남`, late: true }
  if (diff === 0) return { text: '오늘 마감', late: false }
  return { text: `${diff}일 남음`, late: false }
}

/** 백만원 단위 숫자를 "1,248만원" 형태로 */
export function fmtKrw(millions: number): string {
  return `${Math.round(millions * 100).toLocaleString('ko-KR')}만원`
}

/** 'YYYY-MM' 키 목록 (from~to 포함) */
export function monthRange(fromIso: string, toIso: string): string[] {
  const out: string[] = []
  let [y, m] = fromIso.split('-').map(Number)
  const [ty, tm] = toIso.split('-').map(Number)
  while (y < ty || (y === ty && m <= tm)) {
    out.push(`${y}-${String(m).padStart(2, '0')}`)
    m += 1
    if (m > 12) { m = 1; y += 1 }
  }
  return out
}

export function monthStartDay(key: string): number {
  return dayNumber(`${key}-01`)
}

export function monthEndDay(key: string): number {
  const [y, m] = key.split('-').map(Number)
  return Math.round(Date.UTC(y, m, 1) / 86_400_000)
}
