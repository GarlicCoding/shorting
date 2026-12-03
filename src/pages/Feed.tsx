import { useEffect, useMemo, useRef, useState } from 'react'
import type { Clip, Interest } from '../types'
import { INTERESTS } from '../types'
import { ClipPlayer } from '../components/ClipPlayer'
import { PrefsSheet } from '../components/PrefsSheet'
import { Avatar, BellButton, Chip, CompatBadge } from '../components/ui'
import { ageOf, timeAgo } from '../lib/age'
import { compat, fitsPrefs } from '../lib/match'
import { go } from '../router'
import { ME, allClips, isMatch, profileById, useApp } from '../store'

type Tab = '추천' | '우리동네' | '최신'
const TABS: Tab[] = ['추천', '우리동네', '최신']

export function Feed() {
  const { me, myClips, blocked, prefs, showToast } = useApp()
  const [tab, setTab] = useState<Tab>('추천')
  const [interest, setInterest] = useState<Interest | null>(null)
  const [active, setActive] = useState(0)
  const [prefsOpen, setPrefsOpen] = useState(false)
  const list = useRef<HTMLDivElement>(null)

  const clips = useMemo(() => {
    const scored = allClips(myClips)
      .map((c) => ({ c, owner: profileById(c.ownerId, me)! }))
      .filter(({ c, owner }) => {
        if (!owner || blocked.includes(owner.id)) return false
        if (interest && c.interest !== interest) return false
        if (owner.id === ME) return tab === '최신'
        if (tab === '우리동네') return !!me && owner.city === me.city && fitsPrefs(owner, { ...prefs, sameCity: true }, me)
        if (tab === '추천') return fitsPrefs(owner, prefs, me)
        return true
      })
      .map((x) => ({ ...x, score: me && x.owner.id !== ME ? compat(me, x.owner) : 0 }))
    if (tab === '최신') return scored.sort((a, b) => b.c.createdAt - a.c.createdAt).map((x) => x.c)
    // Recommended: compatibility first, newer first among near-ties; one clip per person before repeats.
    const sorted = scored.sort((a, b) => b.score - a.score || b.c.createdAt - a.c.createdAt)
    const seen = new Set<string>()
    const first = sorted.filter((x) => !seen.has(x.owner.id) && seen.add(x.owner.id))
    const rest = sorted.filter((x) => !first.includes(x))
    return [...first, ...rest].map((x) => x.c)
  }, [myClips, me, blocked, prefs, tab, interest])

  useEffect(() => {
    list.current?.scrollTo({ top: 0 })
    setActive(0)
  }, [tab, interest, prefs])

  useEffect(() => {
    const root = list.current
    if (!root) return
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.index))
      },
      { root, threshold: 0.6 },
    )
    root.querySelectorAll('[data-index]').forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [clips])

  const pickTab = (t: Tab) => {
    if (t === '우리동네' && !me) {
      showToast('우리동네를 보려면 프로필에 지역을 넣어 주세요')
      return go('/start')
    }
    setTab(t)
  }

  return (
    <div className="feed">
      <div className="feed-top">
        <div className="feed-tabs" role="tablist">
          <span className="logo">숏팅</span>
          {TABS.map((t) => (
            <button key={t} role="tab" aria-selected={tab === t} className={tab === t ? 'on' : ''} onClick={() => pickTab(t)}>
              {t}
            </button>
          ))}
          <span className="grow" />
          <button className="icon-btn light" onClick={() => setPrefsOpen(true)} aria-label="추천 설정">
            ⚙️
          </button>
          {me && <BellButton light />}
        </div>
        <div className="chips-row">
          {INTERESTS.map((i) => (
            <Chip key={i} interest={i} active={interest === i} onClick={() => setInterest(interest === i ? null : i)} />
          ))}
        </div>
      </div>
      <div className="feed-list" ref={list}>
        {clips.length === 0 && (
          <div className="empty feed-empty">
            <div className="empty-emoji">🔍</div>
            <p>조건에 맞는 영상이 아직 없어요.</p>
            <div className="btn-row">
              <button className="btn" onClick={() => (setTab('최신'), setInterest(null))}>
                전체 영상 보기
              </button>
              <button className="btn primary" onClick={() => setPrefsOpen(true)}>
                추천 설정 바꾸기
              </button>
            </div>
          </div>
        )}
        {clips.map((c, i) => (
          <section key={c.id} className="feed-item" data-index={i} aria-label={c.title}>
            {/* Only mount players near the visible one, so long feeds stay light. */}
            {Math.abs(i - active) <= 2 ? <FeedCard clip={c} active={i === active} /> : <div className="card placeholder" />}
          </section>
        ))}
      </div>
      <PrefsSheet key={String(prefsOpen)} open={prefsOpen} onClose={() => setPrefsOpen(false)} />
    </div>
  )
}

export function FeedCard({ clip, active }: { clip: Clip; active: boolean }) {
  const { me, hearts, toggleHeart, showToast } = useApp()
  const owner = profileById(clip.ownerId, me)!
  const [muted, setMuted] = useState(true)
  const [burst, setBurst] = useState(0)
  const mine = owner.id === ME
  const hearted = hearts.includes(owner.id)
  const lastTap = useRef(0)

  const heart = () => {
    if (!me) {
      showToast('좋아요를 보내려면 프로필을 먼저 만들어 주세요')
      return go('/start')
    }
    toggleHeart(owner.id)
  }

  // Double-tap the video to like (never un-likes, like most short-video apps).
  const onTap = (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest('button')) return
    const now = Date.now()
    if (now - lastTap.current < 300) {
      lastTap.current = 0
      if (mine) return
      if (!me) return heart()
      if (!hearted) toggleHeart(owner.id)
      setBurst(now)
    } else lastTap.current = now
  }

  return (
    <div className="card" onPointerUp={onTap}>
      <ClipPlayer clip={clip} active={active} muted={muted} />
      {burst > 0 && (
        <span key={burst} className="burst" aria-hidden="true">
          💗
        </span>
      )}
      {clip.videoKey && (
        <button className="mute" onClick={() => setMuted(!muted)} aria-label={muted ? '소리 켜기' : '소리 끄기'}>
          {muted ? '🔇' : '🔊'}
        </button>
      )}
      <div className="card-side">
        <button className="side-btn" onClick={() => go(`/u/${owner.id}`)} aria-label={`${owner.nickname} 프로필`}>
          <Avatar profile={owner} size={46} />
        </button>
        {!mine && (
          <button className={`side-btn heart${hearted ? ' on' : ''}`} onClick={heart} aria-pressed={hearted} aria-label="좋아요">
            {hearted ? '💗' : '🤍'}
          </button>
        )}
      </div>
      <div className="card-info">
        <div className="chips-inline">
          {me && !mine && <CompatBadge score={compat(me, owner)} />}
          {isMatch(owner.id, hearts) && <span className="badge">💞 매칭</span>}
          {mine && <span className="badge">내 영상</span>}
        </div>
        <button className="card-name" onClick={() => go(`/u/${owner.id}`)}>
          {owner.nickname}
          {!mine && (
            <span className="muted">
              {' '}
              · {ageOf(owner.birthday)}세 · {owner.city.replace(/(특별자치|특별|광역)?(시|도)$/, '')} {owner.district}
            </span>
          )}
        </button>
        <p className="card-title">{clip.title}</p>
        <div className="chips-inline">
          <Chip interest={clip.interest} />
          <span className="muted small">{timeAgo(clip.createdAt)}</span>
        </div>
      </div>
    </div>
  )
}
