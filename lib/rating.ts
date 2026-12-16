import { toHundred } from './scoreFormat'

/**
 * 인스타 캡션과 같은 10점 만점 표기.
 * 저장값(/100, 레거시 0~10 포함)은 그대로 두고 화면에서만 환산한다.
 * 예) 88 → "8.8", 레거시 9 → "9.0"
 */
export function toTen(score: number | null | undefined): number {
  return Math.round(toHundred(score)) / 10
}

export function formatRating(score: number | null | undefined): string {
  return `Rating ${toTen(score).toFixed(1)} / 10`
}

/** 점수가 아직 없는 기록(0)은 평점 줄을 숨기기 위한 판별 */
export function hasRating(score: number | null | undefined): boolean {
  return toTen(score) > 0
}
