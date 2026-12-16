import 'server-only'
import type { ChatMessage, LeaderRow, Member, Project, RevenuePoint } from './types'

/**
 * 목업 데이터 (샘플). 서버에서만 import 되므로 클라이언트 번들에 들어가지 않는다.
 * 프로젝트 배열 하나가 Board / List / Timeline 세 뷰의 유일한 원본이다.
 * scope === 'saas' 항목은 관리자에게만 내려간다 (lib/dashboard/dal.ts 에서 걸러냄).
 */

const m = (id: string, name: string, hue: number): Member => ({ id, name, hue })

const daewon = m('m1', '대원', 268)
const jisu = m('m2', '지수', 330)
const minho = m('m3', '민호', 200)
const haeun = m('m4', '하은', 150)
const seojun = m('m5', '서준', 38)
const yuna = m('m6', '유나', 300)

export const PROJECTS: Project[] = [
  // ───────── Community (누구나) ─────────
  {
    id: 'c1',
    name: '첫 기록회 운영',
    description: '6~8명 규모의 첫 시음회. 장소 확정, 병 4종 확보, 현장 노트 카드 준비까지.',
    status: 'in_progress',
    priority: 'high',
    progress: 45,
    tasksDone: 9,
    tasksTotal: 20,
    start: '2026-12-08',
    due: '2027-01-24',
    team: [daewon, jisu, minho],
    scope: 'community',
  },
  {
    id: 'c2',
    name: '공개 아카이브 배포',
    description: '/archive 와 /note 공개 페이지를 사이트에 올리고 로그인 연결을 확인해요.',
    status: 'in_review',
    priority: 'high',
    progress: 85,
    tasksDone: 11,
    tasksTotal: 13,
    start: '2026-12-10',
    due: '2026-12-24',
    team: [daewon, haeun],
    scope: 'community',
  },
  {
    id: 'c3',
    name: '후기 노트 양식',
    description: '향 · 맛 · 여운 · 총평 템플릿과 현장에서 쓰는 노트 카드 인쇄본.',
    status: 'todo',
    priority: 'medium',
    progress: 10,
    tasksDone: 2,
    tasksTotal: 18,
    start: '2027-01-04',
    due: '2027-01-31',
    team: [jisu, yuna],
    scope: 'community',
  },
  {
    id: 'c4',
    name: '인스타그램 프로필 정리',
    description: '이름, 소개, 프로필 링크를 새 콘셉트에 맞게 바꾸는 작업.',
    status: 'done',
    priority: 'medium',
    progress: 100,
    tasksDone: 8,
    tasksTotal: 8,
    start: '2026-11-18',
    due: '2026-12-12',
    team: [daewon],
    scope: 'community',
  },
  {
    id: 'c5',
    name: '첫 게시물 3종',
    description: '옥토모어, 치치부, 라프로익 노트를 같은 틀로 만들어 올려요.',
    status: 'in_progress',
    priority: 'medium',
    progress: 60,
    tasksDone: 6,
    tasksTotal: 10,
    start: '2026-12-01',
    due: '2026-12-30',
    team: [daewon, yuna],
    scope: 'community',
  },
  {
    id: 'c6',
    name: '세무서 문의 정리',
    description: '회비를 받는 시음회가 주류 판매에 해당하는지 세 가지 질문으로 문의해요.',
    status: 'todo',
    priority: 'high',
    progress: 0,
    tasksDone: 0,
    tasksTotal: 6,
    start: '2026-12-15',
    due: '2026-12-28',
    team: [daewon],
    scope: 'community',
  },
  {
    id: 'c7',
    name: '당근모임 · 문토 확장',
    description: '오픈채팅이 자리 잡은 뒤 모집 채널을 하나씩 늘려요.',
    status: 'todo',
    priority: 'low',
    progress: 0,
    tasksDone: 0,
    tasksTotal: 12,
    start: '2027-02-01',
    due: '2027-03-31',
    team: [jisu, minho, seojun],
    scope: 'community',
  },

  // ───────── SaaS (관리자 전용) ─────────
  {
    id: 's1',
    name: 'Billing 리뉴얼',
    description: '결제 주기와 청구서 발행 흐름을 새 구조로 교체해요.',
    status: 'in_progress',
    priority: 'high',
    progress: 62,
    tasksDone: 14,
    tasksTotal: 22,
    start: '2026-11-02',
    due: '2027-01-15',
    team: [minho, seojun, haeun],
    scope: 'saas',
  },
  {
    id: 's2',
    name: '모바일 앱 v2',
    description: '새 내비게이션과 오프라인 모드를 넣은 두 번째 버전.',
    status: 'in_review',
    priority: 'medium',
    progress: 88,
    tasksDone: 29,
    tasksTotal: 33,
    start: '2026-10-12',
    due: '2026-12-30',
    team: [jisu, yuna, seojun, minho],
    scope: 'saas',
  },
  {
    id: 's3',
    name: 'API 게이트웨이 이전',
    description: '기존 엔드포인트를 새 게이트웨이로 옮기고 레이트 리밋을 맞춰요.',
    status: 'todo',
    priority: 'high',
    progress: 5,
    tasksDone: 1,
    tasksTotal: 20,
    start: '2027-01-11',
    due: '2027-03-12',
    team: [haeun, seojun],
    scope: 'saas',
  },
  {
    id: 's4',
    name: '온보딩 플로우 개선',
    description: '가입 후 첫 5분 안에 핵심 기능을 써 보도록 화면 흐름을 줄여요.',
    status: 'in_progress',
    priority: 'medium',
    progress: 40,
    tasksDone: 8,
    tasksTotal: 20,
    start: '2026-12-01',
    due: '2027-02-05',
    team: [yuna, jisu],
    scope: 'saas',
  },
  {
    id: 's5',
    name: '데이터 파이프라인 정리',
    description: '중복 수집 작업을 합치고 일간 집계 지연을 줄였어요.',
    status: 'done',
    priority: 'low',
    progress: 100,
    tasksDone: 12,
    tasksTotal: 12,
    start: '2026-10-05',
    due: '2026-11-27',
    team: [minho],
    scope: 'saas',
  },
]

// 단위: 백만원
export const REVENUE: RevenuePoint[] = [
  { label: '1월', value: 4.2 },
  { label: '2월', value: 5.1 },
  { label: '3월', value: 4.8 },
  { label: '4월', value: 6.0 },
  { label: '5월', value: 6.4 },
  { label: '6월', value: 6.1 },
  { label: '7월', value: 7.2 },
  { label: '8월', value: 7.9 },
  { label: '9월', value: 8.4 },
  { label: '10월', value: 9.8 },
  { label: '11월', value: 11.54 },
  { label: '12월', value: 12.48 },
]

export const MONTHLY_REVENUE_TARGET = 15 // 백만원

export const LEADERBOARD: LeaderRow[] = [
  { id: 'l1', name: '지수', hue: 330, notes: 14 },
  { id: 'l2', name: '민호', hue: 200, notes: 11 },
  { id: 'l3', name: '하은', hue: 150, notes: 9 },
  { id: 'l4', name: '서준', hue: 38, notes: 7 },
  { id: 'l5', name: '유나', hue: 300, notes: 5 },
]

export const MESSAGES: ChatMessage[] = [
  { id: 'g1', from: '지수', hue: 330, text: '다음 주 시음회 장소 후보 두 곳에 문의 넣어 뒀어요. 답 오면 공유할게요.', time: '방금', unread: true },
  { id: 'g2', from: '민호', hue: 200, text: '버번 캐스크 한 병은 제가 가져갈 수 있어요. 셰리는 아직 못 구했어요.', time: '12분 전', unread: true },
  { id: 'g3', from: '하은', hue: 150, text: '/archive 카드 모바일에서 한 줄로 잘 떨어지는 것 확인했어요.', time: '1시간 전' },
  { id: 'g4', from: '서준', hue: 38, text: '노트 카드 인쇄 견적 받았어요. 50장 기준으로 정리해서 올릴게요.', time: '어제' },
  { id: 'g5', from: '유나', hue: 300, text: '오픈채팅 소개문 초안에 만 19세 이상 문구 넣었어요. 봐 주세요.', time: '어제' },
]

export const USERS_TOTAL = 1284
export const STORAGE = { usedGb: 36, totalGb: 50 }
