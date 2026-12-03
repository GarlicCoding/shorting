import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Clip, Message, Prefs, Profile, Report, ReportReason, Theme } from './types'
import { SAMPLE_CLIPS, SAMPLE_PROFILES } from './data/samples'
import { greeting, replyFor } from './data/replies'
import { clearVideos, deleteVideo, putVideo } from './lib/videoDb'

export const PHOTO_KEY = 'photo:me'

export const ME = 'me'

export const DEFAULT_PREFS: Prefs = { ageMin: 19, ageMax: 45, gender: 'ALL', sameCity: false }

interface State {
  me: Profile | null
  meCreatedAt: number
  myClips: Clip[]
  hearts: string[]
  matchedAt: Record<string, number>
  blocked: string[]
  reports: Report[]
  chats: Record<string, Message[]>
  lastRead: Record<string, number>
  alarmSeenAt: number
  prefs: Prefs
  theme: Theme
  safetySeen: boolean
  introSeen: boolean
  /** Bumped whenever your photo changes, so avatars reload it. */
  photoVersion: number
  /** Using the ready-made trial account. */
  demo: boolean
  // not persisted
  typing: Record<string, boolean>
  toast: string | null

  setMe: (p: Profile) => void
  setPhoto: (blob: Blob | null) => Promise<void>
  react: (profileId: string, index: number, emoji: string) => void
  addClip: (c: Clip) => void
  updateClip: (id: string, patch: Partial<Omit<Clip, 'id' | 'ownerId' | 'videoKey'>>) => void
  removeClip: (id: string) => Promise<void>
  toggleHeart: (profileId: string) => void
  block: (profileId: string) => void
  unblock: (profileId: string) => void
  report: (profileId: string, reason: ReportReason, detail: string, alsoBlock: boolean) => void
  sendMessage: (profileId: string, text: string) => void
  markRead: (profileId: string) => void
  markAlarmsSeen: () => void
  setPrefs: (p: Prefs) => void
  setTheme: (t: Theme) => void
  setSafetySeen: () => void
  setIntroSeen: () => void
  showToast: (msg: string) => void
  resetAll: () => Promise<void>
}

const sample = (id: string) => SAMPLE_PROFILES.find((p) => p.id === id)

export const useApp = create<State>()(
  persist(
    (set, get) => ({
      me: null,
      meCreatedAt: 0,
      myClips: [],
      hearts: [],
      matchedAt: {},
      blocked: [],
      reports: [],
      chats: {},
      lastRead: {},
      alarmSeenAt: 0,
      prefs: DEFAULT_PREFS,
      theme: 'system',
      safetySeen: false,
      introSeen: false,
      photoVersion: 0,
      demo: false,
      typing: {},
      toast: null,

      setMe: (p) => set({ me: p, meCreatedAt: get().meCreatedAt || Date.now() }),
      setPhoto: async (blob) => {
        const me = get().me
        if (!me) return
        if (blob) await putVideo(PHOTO_KEY, blob)
        else await deleteVideo(PHOTO_KEY).catch(() => {})
        set({ me: { ...me, hasPhoto: !!blob }, photoVersion: get().photoVersion + 1 })
      },
      react: (pid, index, emoji) => {
        const msgs = [...(get().chats[pid] ?? [])]
        const m = msgs[index]
        if (!m || m.from !== 'them') return
        msgs[index] = { ...m, reaction: m.reaction === emoji ? undefined : emoji }
        set({ chats: { ...get().chats, [pid]: msgs } })
      },
      addClip: (c) => set({ myClips: [c, ...get().myClips] }),
      updateClip: (id, patch) => set({ myClips: get().myClips.map((c) => (c.id === id ? { ...c, ...patch } : c)) }),
      removeClip: async (id) => {
        const clip = get().myClips.find((c) => c.id === id)
        if (clip?.videoKey) await deleteVideo(clip.videoKey).catch(() => {})
        set({ myClips: get().myClips.filter((c) => c.id !== id) })
      },
      toggleHeart: (pid) => {
        const { hearts, chats, me, matchedAt } = get()
        if (hearts.includes(pid)) {
          const { [pid]: _gone, ...rest } = matchedAt
          void _gone
          return set({ hearts: hearts.filter((h) => h !== pid), matchedAt: rest })
        }
        set({ hearts: [...hearts, pid] })
        const p = sample(pid)
        if (p?.likesBack) {
          set({ matchedAt: { ...get().matchedAt, [pid]: Date.now() } })
          if (!chats[pid]?.length && me) {
            // The match opens a chat with a first message from them, a moment later.
            setTimeout(() => {
              const cur = get().chats
              if (cur[pid]?.length || !get().hearts.includes(pid)) return
              set({ chats: { ...cur, [pid]: [{ from: 'them', text: greeting(p, me.nickname), at: Date.now() }] } })
            }, 1500)
          }
          get().showToast(`💞 ${p.nickname}님과 매칭됐어요! 메시지를 보내 보세요`)
        } else get().showToast('💗 좋아요를 보냈어요')
      },
      block: (pid) => {
        const { [pid]: _drop, ...chats } = get().chats
        void _drop
        set({ blocked: [...new Set([...get().blocked, pid])], hearts: get().hearts.filter((h) => h !== pid), chats })
      },
      unblock: (pid) => set({ blocked: get().blocked.filter((b) => b !== pid) }),
      report: (pid, reason, detail, alsoBlock) => {
        set({ reports: [...get().reports, { profileId: pid, reason, detail: detail.slice(0, 300), at: Date.now() }] })
        if (alsoBlock) get().block(pid)
        get().showToast('신고가 접수됐어요. 데모라서 실제로 보내지지는 않아요')
      },
      sendMessage: (pid, text) => {
        const p = sample(pid)
        const now = Date.now()
        const add = (m: Message) => set({ chats: { ...get().chats, [pid]: [...(get().chats[pid] ?? []), m] } })
        add({ from: 'me', text, at: now })
        set({ lastRead: { ...get().lastRead, [pid]: now } })
        if (!p) return
        const turn = (get().chats[pid] ?? []).filter((m) => m.from === 'me').length
        setTimeout(() => set({ typing: { ...get().typing, [pid]: true } }), 600)
        setTimeout(() => {
          set({ typing: { ...get().typing, [pid]: false } })
          if (get().blocked.includes(pid) || !get().chats[pid]) return
          add({ from: 'them', text: replyFor(p, turn), at: Date.now() })
        }, 1800 + Math.min(text.length * 40, 1500))
      },
      markRead: (pid) => set({ lastRead: { ...get().lastRead, [pid]: Date.now() } }),
      markAlarmsSeen: () => set({ alarmSeenAt: Date.now() }),
      setPrefs: (prefs) => set({ prefs }),
      setTheme: (theme) => set({ theme }),
      setSafetySeen: () => set({ safetySeen: true }),
      setIntroSeen: () => set({ introSeen: true }),
      showToast: (msg) => {
        set({ toast: msg })
        setTimeout(() => get().toast === msg && set({ toast: null }), 2600)
      },
      resetAll: async () => {
        await clearVideos().catch(() => {})
        set({
          me: null,
          meCreatedAt: 0,
          myClips: [],
          hearts: [],
          matchedAt: {},
          blocked: [],
          reports: [],
          chats: {},
          lastRead: {},
          alarmSeenAt: 0,
          prefs: DEFAULT_PREFS,
          safetySeen: false,
          introSeen: false,
          photoVersion: get().photoVersion + 1,
          demo: false,
        })
      },
    }),
    {
      name: 'shorting',
      version: 2,
      partialize: (s) => {
        const { me, meCreatedAt, myClips, hearts, matchedAt, blocked, reports, chats, lastRead, alarmSeenAt, prefs, theme, safetySeen, introSeen, photoVersion, demo } = s
        return { me, meCreatedAt, myClips, hearts, matchedAt, blocked, reports, chats, lastRead, alarmSeenAt, prefs, theme, safetySeen, introSeen, photoVersion, demo }
      },
      // v1 saves had no join time: pretend they joined an hour ago, so every like is already visible.
      migrate: (old) => {
        const o = old as Partial<State>
        return { ...o, meCreatedAt: o.meCreatedAt || (o.me ? Date.now() - 3_600_000 : 0), matchedAt: o.matchedAt ?? {}, reports: o.reports ?? [], prefs: o.prefs ?? DEFAULT_PREFS } as State
      },
    },
  ),
)

export const allProfiles = (me: Profile | null): Profile[] => (me ? [me, ...SAMPLE_PROFILES] : SAMPLE_PROFILES)
export const profileById = (id: string, me: Profile | null) => allProfiles(me).find((p) => p.id === id)
export const allClips = (myClips: Clip[]) => [...myClips, ...SAMPLE_CLIPS]

/** Both sides liked each other. */
export const isMatch = (id: string, hearts: string[]) => hearts.includes(id) && !!sample(id)?.likesBack

export function unreadCount(s: Pick<State, 'chats' | 'lastRead'>, pid?: string) {
  const ids = pid ? [pid] : Object.keys(s.chats)
  return ids.reduce((n, id) => n + (s.chats[id] ?? []).filter((m) => m.from === 'them' && m.at > (s.lastRead[id] ?? 0)).length, 0)
}

/**
 * People who like you arrive over time after you join, so the demo feels alive:
 * the first two right away, then one every 90 seconds.
 */
export function receivedLikes(s: Pick<State, 'me' | 'meCreatedAt' | 'blocked'>, now = Date.now()) {
  if (!s.me) return []
  return SAMPLE_PROFILES.filter((p) => p.likesBack && !s.blocked.includes(p.id))
    .map((p, i) => ({ profile: p, at: s.meCreatedAt + (i < 2 ? i * 1000 : (i - 1) * 90_000) }))
    .filter((x) => x.at <= now)
}
