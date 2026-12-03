import { Avatar, BellButton, Chip, CompatBadge, NeedProfile, TopBar, useNow } from '../components/ui'
import { ChatListBody } from './Chat'
import { SAMPLE_PROFILES } from '../data/samples'
import { ageOf, timeAgo } from '../lib/age'
import { compat } from '../lib/match'
import { go } from '../router'
import { isMatch, receivedLikes, unreadCount, useApp } from '../store'
import type { Profile } from '../types'

export type MatchTab = 'received' | 'sent' | 'chat'

export function Match({ tab }: { tab?: MatchTab }) {
  const s = useApp()
  const now = useNow()
  const { me, hearts, blocked, toggleHeart } = s
  if (!me)
    return (
      <div className="page">
        <TopBar title="매칭" />
        <NeedProfile what="매칭" />
      </div>
    )

  const received = receivedLikes(s, now).filter((x) => !hearts.includes(x.profile.id))
  const sent = hearts.map((id) => SAMPLE_PROFILES.find((p) => p.id === id)).filter((p): p is Profile => !!p && !blocked.includes(p.id))
  const unread = unreadCount(s)
  const cur: MatchTab = tab ?? (unread ? 'chat' : received.length ? 'received' : 'chat')

  const TABS: [MatchTab, string, number][] = [
    ['received', '받은 좋아요', received.length],
    ['sent', '보낸 좋아요', sent.length],
    ['chat', '대화', unread],
  ]

  return (
    <div className="page">
      <TopBar title="매칭" right={<BellButton />} />
      <div className="tabs" role="tablist">
        {TABS.map(([id, label, n]) => (
          <button key={id} role="tab" aria-selected={cur === id} className={cur === id ? 'on' : ''} onClick={() => go(`/match/${id}`)}>
            {label}
            {n > 0 && <em className={id === 'chat' ? 'count' : 'num'}>{n}</em>}
          </button>
        ))}
      </div>
      <div className="scroll">
        {cur === 'chat' && <ChatListBody />}

        {cur === 'received' &&
          (received.length === 0 ? (
            <div className="empty">
              <div className="empty-emoji">💌</div>
              <p>
                아직 받은 좋아요가 없어요.
                <br />
                <span className="muted small">영상을 올리면 더 많은 사람에게 보여요.</span>
              </p>
              <button className="btn primary" onClick={() => go('/upload')}>
                영상 올리기
              </button>
            </div>
          ) : (
            <>
              <p className="muted small pad">하트를 보내면 바로 매칭되고 대화할 수 있어요.</p>
              <ul className="cards2">
                {received.map(({ profile: p, at }) => (
                  <li key={p.id} className="like-card">
                    <button className="like-card-main" onClick={() => go(`/u/${p.id}`)}>
                      <Avatar profile={p} size={64} />
                      <strong>{p.nickname}</strong>
                      <span className="muted small">
                        {ageOf(p.birthday)}세 · {p.district}
                      </span>
                      <CompatBadge score={compat(me, p)} />
                      <span className="muted small">{timeAgo(at, now)}</span>
                    </button>
                    <button className="btn small primary wide" onClick={() => toggleHeart(p.id)}>
                      💗 수락하고 매칭
                    </button>
                  </li>
                ))}
              </ul>
            </>
          ))}

        {cur === 'sent' &&
          (sent.length === 0 ? (
            <div className="empty">
              <div className="empty-emoji">💗</div>
              <p>마음에 드는 영상에 하트를 눌러 보세요. 두 번 탭해도 돼요.</p>
              <button className="btn primary" onClick={() => go('/')}>
                영상 보러 가기
              </button>
            </div>
          ) : (
            <ul className="rows">
              {sent.map((p) => {
                const match = isMatch(p.id, hearts)
                return (
                  <li key={p.id} className="row">
                    <button className="row-main" onClick={() => go(`/u/${p.id}`)}>
                      <Avatar profile={p} size={52} />
                      <span className="row-text">
                        <span>
                          <strong>{p.nickname}</strong> {match ? <span className="badge">💞 매칭</span> : <span className="badge gray">기다리는 중</span>}
                        </span>
                        <span className="muted small">
                          {ageOf(p.birthday)}세 · {p.city} {p.district}
                        </span>
                        <span className="chips-inline">
                          {p.interests.map((i) => (
                            <Chip key={i} interest={i} />
                          ))}
                        </span>
                      </span>
                    </button>
                    {match ? (
                      <button className="icon-btn" onClick={() => go(`/chat/${p.id}`)} aria-label={`${p.nickname}에게 메시지`}>
                        💬
                      </button>
                    ) : (
                      <button className="icon-btn" onClick={() => toggleHeart(p.id)} aria-label={`${p.nickname} 좋아요 취소`}>
                        ✕
                      </button>
                    )}
                  </li>
                )
              })}
            </ul>
          ))}
      </div>
    </div>
  )
}
