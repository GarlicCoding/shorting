import { useEffect, useState } from 'react'
import type { Interest, Profile } from '../types'
import { buildAlarms } from '../lib/alarms'
import { INTEREST_STYLE } from '../data/options'
import { go, useRoute } from '../router'
import { ME, PHOTO_KEY, unreadCount, useApp } from '../store'
import { getVideo } from '../lib/videoDb'

export function Avatar({ profile, size = 48 }: { profile: Profile; size?: number }) {
  const main = profile.interests[0] ?? '여행'
  const [a, b] = INTEREST_STYLE[main].palette
  const photo = useMyPhoto(profile.id === ME && !!profile.hasPhoto)
  if (photo) return <img className="avatar" src={photo} width={size} height={size} alt="" />
  return (
    <span className="avatar" style={{ width: size, height: size, fontSize: size * 0.42, background: `linear-gradient(135deg, ${a}, ${b})` }} aria-hidden="true">
      {profile.nickname.slice(0, 1)}
    </span>
  )
}

export function Chip({ interest, active, onClick }: { interest: Interest; active?: boolean; onClick?: () => void }) {
  const s = INTEREST_STYLE[interest]
  const Tag = onClick ? 'button' : 'span'
  return (
    <Tag type={onClick ? 'button' : undefined} className={`chip${active ? ' on' : ''}`} style={{ ['--c' as string]: s.color }} onClick={onClick} aria-pressed={onClick ? !!active : undefined}>
      {s.emoji} {interest}
    </Tag>
  )
}

export function TopBar({ title, onBack, right }: { title: string; onBack?: () => void; right?: React.ReactNode }) {
  return (
    <header className="topbar">
      {onBack ? (
        <button className="icon-btn" onClick={onBack} aria-label="뒤로">
          ‹
        </button>
      ) : (
        <span className="icon-btn" />
      )}
      <h1>{title}</h1>
      <span className="topbar-right">{right}</span>
    </header>
  )
}

const TABS = [
  { path: '', label: '홈', icon: '🏠' },
  { path: 'explore', label: '탐색', icon: '🔍' },
  { path: 'upload', label: '찍기', icon: '＋' },
  { path: 'match', label: '매칭', icon: '💞' },
  { path: 'me', label: '마이', icon: '🙂' },
]

export function BottomNav() {
  const [first = ''] = useRoute()
  const unread = useApp((s) => unreadCount(s))
  return (
    <nav className="bottomnav" aria-label="메뉴">
      {TABS.map((t) => (
        <button key={t.path} className={`${first === t.path ? 'on' : ''}${t.path === 'upload' ? ' create' : ''}`} onClick={() => go(`/${t.path}`)} aria-current={first === t.path ? 'page' : undefined}>
          <span aria-hidden="true">{t.icon}</span>
          {t.label}
          {t.path === 'match' && unread > 0 && <em className="dot" aria-label={`안 읽은 메시지 ${unread}개`}>{unread}</em>}
        </button>
      ))}
    </nav>
  )
}

export function Toast() {
  const toast = useApp((s) => s.toast)
  return (
    <div className={`toast${toast ? ' show' : ''}`} role="status" aria-live="polite">
      {toast}
    </div>
  )
}

/** Shown in place of a members-only screen when there is no profile yet. */
export function NeedProfile({ what }: { what: string }) {
  return (
    <div className="empty">
      <div className="empty-emoji">🙋</div>
      <p>{what}은(는) 프로필을 만든 뒤에 할 수 있어요.</p>
      <button className="btn primary" onClick={() => go('/start')}>
        30초 만에 프로필 만들기
      </button>
    </div>
  )
}

/** Bottom sheet dialog. Closes on backdrop tap and Escape. */
export function Sheet({ open, title, onClose, children }: { open: boolean; title: string; onClose: () => void; children: React.ReactNode }) {
  useEffect(() => {
    if (!open) return
    const prev = document.activeElement as HTMLElement | null
    const key = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    addEventListener('keydown', key)
    requestAnimationFrame(() => document.querySelector<HTMLElement>('.sheet [data-autofocus], .sheet button, .sheet input')?.focus())
    return () => {
      removeEventListener('keydown', key)
      prev?.focus?.()
    }
  }, [open, onClose])
  if (!open) return null
  return (
    <div className="sheet-wrap" onClick={onClose}>
      <div className="sheet" role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()}>
        <div className="sheet-head">
          <h2>{title}</h2>
          <button className="icon-btn" onClick={onClose} aria-label="닫기">
            ✕
          </button>
        </div>
        <div className="sheet-body">{children}</div>
      </div>
    </div>
  )
}

export function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <label className="toggle">
      <span>{label}</span>
      <input type="checkbox" role="switch" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <i aria-hidden="true" />
    </label>
  )
}

/** Bell with a count of notifications you haven't opened yet. */
export function BellButton({ light }: { light?: boolean }) {
  const n = useNewAlarmCount()
  return (
    <button className={`icon-btn bell${light ? ' light' : ''}`} onClick={() => go('/alarm')} aria-label={n ? `알림 ${n}개 새로 옴` : '알림'}>
      🔔{n > 0 && <em className="dot small-dot">{n > 9 ? '9+' : n}</em>}
    </button>
  )
}

export function CompatBadge({ score }: { score: number }) {
  return (
    <span className="compat" title="관심사·지역·나이로 계산한 재미용 궁합 점수">
      궁합 {score}%
    </span>
  )
}

/** Re-render every `ms` so time-based things (likes arriving, "3분 전") stay fresh. */
export function useNow(ms = 15000) {
  const [now, setNow] = useState(Date.now)
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), ms)
    return () => clearInterval(id)
  }, [ms])
  return now
}

function useNewAlarmCount() {
  const now = useNow()
  const s = useApp()
  return buildAlarms(s, now).filter((a) => a.at > s.alarmSeenAt).length
}

// One shared object URL for your photo, refreshed when photoVersion changes.
let photoCache: { v: number; url: string | null; p: Promise<string | null> } | null = null
function useMyPhoto(enabled: boolean) {
  const v = useApp((s) => s.photoVersion)
  const [url, setUrl] = useState<string | null>(photoCache?.v === v ? photoCache.url : null)
  useEffect(() => {
    if (!enabled) return
    if (!photoCache || photoCache.v !== v) {
      if (photoCache?.url) URL.revokeObjectURL(photoCache.url)
      const entry: { v: number; url: string | null; p: Promise<string | null> } = { v, url: null, p: Promise.resolve(null) }
      entry.p = getVideo(PHOTO_KEY)
        .then((b) => (entry.url = b ? URL.createObjectURL(b) : null))
        .catch(() => null)
      photoCache = entry
    }
    let alive = true
    photoCache.p.then((u) => alive && setUrl(u))
    return () => {
      alive = false
    }
  }, [enabled, v])
  return enabled ? url : null
}
