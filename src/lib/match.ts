import type { Prefs, Profile } from '../types'
import { ageOf } from './age'

/** A playful 0–99 "compatibility" from shared interests, region and age gap. */
export function compat(me: Profile, p: Profile): number {
  const shared = p.interests.filter((i) => me.interests.includes(i)).length
  let s = 42 + Math.min(shared, 3) * 15
  if (p.city === me.city) s += p.district === me.district ? 14 : 9
  const gap = Math.abs(ageOf(p.birthday) - ageOf(me.birthday))
  s += gap <= 2 ? 10 : gap <= 5 ? 6 : gap <= 8 ? 2 : -4
  // stable small jitter so equal profiles don't all tie
  s += (p.id.charCodeAt(p.id.length - 1) % 5) - 2
  return Math.max(30, Math.min(99, s))
}

export function sharedInterests(me: Profile, p: Profile) {
  return p.interests.filter((i) => me.interests.includes(i))
}

export function fitsPrefs(p: Profile, prefs: Prefs, me: Profile | null) {
  const age = ageOf(p.birthday)
  if (age < prefs.ageMin || age > prefs.ageMax) return false
  if (prefs.gender !== 'ALL' && p.gender !== prefs.gender) return false
  if (prefs.sameCity && me && p.city !== me.city) return false
  return true
}

/** Same three picks all day, different tomorrow. */
export function dailyPicks<T extends { id: string }>(items: T[], n: number, date = new Date()): T[] {
  const seed = date.getFullYear() * 1000 + date.getMonth() * 40 + date.getDate()
  const key = (id: string) => {
    let h = seed
    for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) % 100003
    return h
  }
  return [...items].sort((a, b) => key(a.id) - key(b.id)).slice(0, n)
}
