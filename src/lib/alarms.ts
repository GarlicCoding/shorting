import type { Message, Profile } from '../types'
import { SAMPLE_PROFILES } from '../data/samples'
import { receivedLikes } from '../store'

export type Alarm = { key: string; type: 'like' | 'match' | 'message' | 'welcome'; at: number; profile?: Profile; text: string; to: string }

type S = {
  me: Profile | null
  meCreatedAt: number
  blocked: string[]
  hearts: string[]
  matchedAt: Record<string, number>
  chats: Record<string, Message[]>
}

/** Notifications are derived from state, so they never drift out of sync. */
export function buildAlarms(s: S, now = Date.now()): Alarm[] {
  if (!s.me) return []
  const out: Alarm[] = []
  const byId = (id: string) => SAMPLE_PROFILES.find((p) => p.id === id)
  if (s.meCreatedAt)
    out.push({ key: 'welcome', type: 'welcome', at: s.meCreatedAt, text: '숏팅에 오신 걸 환영해요! 첫 영상을 올리면 더 많은 사람이 회원님을 볼 수 있어요.', to: '/upload' })
  for (const { profile, at } of receivedLikes(s, now)) {
    if (s.hearts.includes(profile.id)) continue
    out.push({ key: `like-${profile.id}`, type: 'like', at, profile, text: `${profile.nickname}님이 회원님을 좋아해요. 하트를 보내면 바로 매칭돼요!`, to: `/u/${profile.id}` })
  }
  for (const [id, at] of Object.entries(s.matchedAt)) {
    const p = byId(id)
    if (p && !s.blocked.includes(id)) out.push({ key: `match-${id}`, type: 'match', at, profile: p, text: `${p.nickname}님과 매칭됐어요 💞`, to: `/chat/${id}` })
  }
  for (const [id, msgs] of Object.entries(s.chats)) {
    const p = byId(id)
    const last = [...msgs].reverse().find((m) => m.from === 'them')
    if (p && last && !s.blocked.includes(id)) out.push({ key: `msg-${id}`, type: 'message', at: last.at, profile: p, text: `${p.nickname}: ${last.text}`, to: `/chat/${id}` })
  }
  return out.sort((a, b) => b.at - a.at)
}
