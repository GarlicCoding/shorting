import { describe, expect, it } from 'vitest'
import { ageOf, timeAgo } from '../lib/age'
import { compat, dailyPicks, fitsPrefs, sharedInterests } from '../lib/match'
import { icebreakers, riskOf } from '../lib/chat'
import { SAMPLE_PROFILES } from '../data/samples'
import type { Profile } from '../types'

const me: Profile = { id: 'me', nickname: '테스트', birthday: '1996-05-10', gender: 'MALE', city: '서울특별시', district: '마포구', interests: ['음악', '영화'], bio: '' }
const p = (over: Partial<Profile>): Profile => ({ ...me, id: 'x', nickname: '상대', ...over })

describe('ageOf', () => {
  it('counts full years, the day before and on the birthday', () => {
    expect(ageOf('1996-05-10', new Date(2026, 4, 9))).toBe(29)
    expect(ageOf('1996-05-10', new Date(2026, 4, 10))).toBe(30)
  })
})

describe('timeAgo', () => {
  const now = Date.UTC(2026, 0, 10)
  it('uses Korean relative units', () => {
    expect(timeAgo(now - 10_000, now)).toBe('방금 전')
    expect(timeAgo(now - 5 * 60_000, now)).toBe('5분 전')
    expect(timeAgo(now - 3 * 3_600_000, now)).toBe('3시간 전')
    expect(timeAgo(now - 2 * 86_400_000, now)).toBe('2일 전')
  })
})

describe('compat', () => {
  it('stays within 30–99 for every sample person', () => {
    for (const s of SAMPLE_PROFILES) {
      const c = compat(me, s)
      expect(c).toBeGreaterThanOrEqual(30)
      expect(c).toBeLessThanOrEqual(99)
    }
  })
  it('rises with shared interests and the same area', () => {
    const far = p({ interests: ['요리'], city: '부산광역시', district: '수영구' })
    const near = p({ interests: ['음악', '영화'], city: '서울특별시', district: '마포구' })
    expect(compat(me, near)).toBeGreaterThan(compat(me, far))
    expect(sharedInterests(me, near)).toEqual(['음악', '영화'])
  })
})

describe('fitsPrefs', () => {
  const prefs = { ageMin: 25, ageMax: 32, gender: 'FEMALE' as const, sameCity: true }
  it('applies age, gender and region', () => {
    const today = new Date().getFullYear()
    expect(fitsPrefs(p({ gender: 'FEMALE', birthday: `${today - 28}-01-01` }), prefs, me)).toBe(true)
    expect(fitsPrefs(p({ gender: 'MALE', birthday: `${today - 28}-01-01` }), prefs, me)).toBe(false)
    expect(fitsPrefs(p({ gender: 'FEMALE', birthday: `${today - 40}-01-01` }), prefs, me)).toBe(false)
    expect(fitsPrefs(p({ gender: 'FEMALE', birthday: `${today - 28}-01-01`, city: '부산광역시' }), prefs, me)).toBe(false)
  })
})

describe('dailyPicks', () => {
  it('is stable within a day and picks n distinct items', () => {
    const d = new Date(2026, 11, 3, 9)
    const a = dailyPicks(SAMPLE_PROFILES, 3, d)
    expect(dailyPicks(SAMPLE_PROFILES, 3, new Date(2026, 11, 3, 22))).toEqual(a)
    expect(new Set(a.map((x) => x.id)).size).toBe(3)
  })
  it('changes across days', () => {
    const days = Array.from({ length: 7 }, (_, i) => dailyPicks(SAMPLE_PROFILES, 3, new Date(2026, 11, 3 + i)).map((x) => x.id).join())
    expect(new Set(days).size).toBeGreaterThan(1)
  })
})

describe('chat safety', () => {
  it('flags phone numbers, money and moving to other messengers', () => {
    expect(riskOf('제 번호는 010-1234-5678 이에요')).toBe('전화번호')
    expect(riskOf('01012345678')).toBe('전화번호')
    expect(riskOf('급한데 돈 좀 송금해 줄 수 있어?')).toBe('돈 이야기')
    expect(riskOf('코인 투자하면 수익 보장돼요')).toBe('투자 권유')
    expect(riskOf('카톡 아이디 알려 주세요')).toBe('다른 메신저로 옮기기')
  })
  it('leaves ordinary messages alone', () => {
    expect(riskOf('주말에 영화 보러 갈래요?')).toBeNull()
    expect(riskOf('2026년 12월 3일에 봐요')).toBeNull()
  })
  it('suggests openers from question cards and shared interests', () => {
    const them = SAMPLE_PROFILES.find((x) => x.id === 's2')!
    const out = icebreakers(them, me)
    expect(out).toHaveLength(3)
    expect(out[0]).toContain(them.prompts![0].q)
    expect(out[1]).toContain('음악')
  })
})
