import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ME, isMatch, receivedLikes, unreadCount, useApp } from '../store'
import { buildAlarms } from '../lib/alarms'
import { readBackup, restoreBackup } from '../lib/backup'
import { getVideo } from '../lib/videoDb'
import type { Profile } from '../types'

const me: Profile = { id: ME, nickname: '테스트', birthday: '1996-05-10', gender: 'MALE', city: '서울특별시', district: '마포구', interests: ['음악'], bio: '' }
const initial = useApp.getState()

beforeEach(() => {
  vi.useFakeTimers()
  useApp.setState(initial, true)
})
afterEach(() => vi.useRealTimers())

describe('likes and matches', () => {
  it('matches with someone who already likes you and opens a chat', () => {
    useApp.getState().setMe(me)
    useApp.getState().toggleHeart('s1') // s1 likes back
    let s = useApp.getState()
    expect(isMatch('s1', s.hearts)).toBe(true)
    expect(s.matchedAt.s1).toBeTypeOf('number')
    vi.advanceTimersByTime(1600)
    s = useApp.getState()
    expect(s.chats.s1).toHaveLength(1)
    expect(unreadCount(s)).toBe(1)
  })

  it('only sends a like to someone who has not liked you', () => {
    useApp.getState().setMe(me)
    useApp.getState().toggleHeart('s3') // s3 does not like back
    const s = useApp.getState()
    expect(s.hearts).toContain('s3')
    expect(isMatch('s3', s.hearts)).toBe(false)
  })

  it('undoing a heart removes the match', () => {
    useApp.getState().setMe(me)
    useApp.getState().toggleHeart('s1')
    useApp.getState().toggleHeart('s1')
    expect(useApp.getState().hearts).not.toContain('s1')
    expect(useApp.getState().matchedAt.s1).toBeUndefined()
  })

  it('blocking hides likes and conversation', () => {
    useApp.getState().setMe(me)
    useApp.getState().toggleHeart('s1')
    vi.advanceTimersByTime(1600)
    useApp.getState().block('s1')
    const s = useApp.getState()
    expect(s.hearts).not.toContain('s1')
    expect(s.chats.s1).toBeUndefined()
    expect(receivedLikes(s).some((x) => x.profile.id === 's1')).toBe(false)
  })

  it('reporting records the reason and can block too', () => {
    useApp.getState().setMe(me)
    useApp.getState().report('s5', '스팸·광고', '광고 링크를 보냄', true)
    const s = useApp.getState()
    expect(s.reports[0]).toMatchObject({ profileId: 's5', reason: '스팸·광고' })
    expect(s.blocked).toContain('s5')
  })
})

describe('received likes arrive over time', () => {
  it('shows two at once and one more every 90 seconds', () => {
    useApp.getState().setMe(me)
    const s = useApp.getState()
    const t0 = s.meCreatedAt
    expect(receivedLikes(s, t0 + 1000)).toHaveLength(2)
    expect(receivedLikes(s, t0 + 91_000)).toHaveLength(3)
    expect(receivedLikes(s, t0 + 3_600_000).length).toBeGreaterThan(5)
  })
  it('has none without a profile', () => {
    expect(receivedLikes(useApp.getState())).toHaveLength(0)
  })
})

describe('alarms', () => {
  it('lists likes, matches and messages newest first, without blocked people', () => {
    useApp.getState().setMe(me)
    vi.advanceTimersByTime(200_000)
    useApp.getState().toggleHeart('s2')
    vi.advanceTimersByTime(1600)
    useApp.getState().block('s7')
    const list = buildAlarms(useApp.getState(), Date.now())
    const types = new Set(list.map((a) => a.type))
    expect(types).toEqual(new Set(['welcome', 'like', 'match', 'message']))
    expect(list.some((a) => a.profile?.id === 's7')).toBe(false)
    expect(list.every((a, i) => i === 0 || list[i - 1].at >= a.at)).toBe(true)
  })
})

describe('saved data from version 1', () => {
  it('gets a join time so likes are visible right away', () => {
    const migrate = useApp.persist.getOptions().migrate!
    const out = migrate({ me, myClips: [], hearts: [] }, 1) as { meCreatedAt: number; prefs: unknown; reports: unknown[] }
    expect(out.meCreatedAt).toBeLessThan(Date.now() - 3_000_000)
    expect(out.prefs).toBeTruthy()
    expect(out.reports).toEqual([])
  })
})

describe('backup', () => {
  beforeEach(() => vi.useRealTimers())

  it('rejects files that are not a 숏팅 backup', async () => {
    const f = new File([JSON.stringify({ hello: 1 })], 'x.json')
    await expect(readBackup(f)).rejects.toThrow('숏팅 백업 파일이 아니에요.')
  })

  it('restores profile, clips and videos', async () => {
    const backup = {
      app: 'shorting',
      format: 1,
      exportedAt: '2026-12-03T00:00:00.000Z',
      state: { me: { ...me, nickname: '복원됨' }, myClips: [{ id: 'm1', ownerId: ME, title: '복원 영상', interest: '음악', createdAt: 1, videoKey: 'm1' }], hearts: ['s1'] },
      videos: { m1: 'data:video/webm;base64,AAAA' },
    }
    const data = await readBackup(new File([JSON.stringify(backup)], 'b.json'))
    await restoreBackup(data)
    const s = useApp.getState()
    expect(s.me?.nickname).toBe('복원됨')
    expect(s.myClips[0].title).toBe('복원 영상')
    expect(s.hearts).toEqual(['s1'])
    const blob = await getVideo('m1')
    expect(blob?.size).toBe(3)
  })
})
