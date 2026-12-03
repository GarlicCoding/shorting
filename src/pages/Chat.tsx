import { useEffect, useRef, useState } from 'react'
import { Avatar, Sheet, TopBar } from '../components/ui'
import { PersonMenu } from '../components/ReportSheet'
import { SAMPLE_PROFILES } from '../data/samples'
import { timeAgo } from '../lib/age'
import { back, go } from '../router'
import { isMatch, unreadCount, useApp } from '../store'
import { icebreakers, riskOf } from '../lib/chat'
import { NotFound } from './NotFound'

export function ChatListBody() {
  const s = useApp()
  const { hearts, chats, blocked } = s
  const matches = SAMPLE_PROFILES.filter((p) => isMatch(p.id, hearts) && !blocked.includes(p.id))
  const last = (id: string) => chats[id]?.[chats[id].length - 1]
  matches.sort((a, b) => (last(b.id)?.at ?? s.matchedAt[b.id] ?? 0) - (last(a.id)?.at ?? s.matchedAt[a.id] ?? 0))

  if (matches.length === 0)
    return (
      <div className="empty">
        <div className="empty-emoji">💬</div>
        <p>
          서로 좋아요가 되면 여기서 대화할 수 있어요.
          <br />
          <span className="muted small">받은 좋아요를 수락하면 바로 매칭돼요.</span>
        </p>
      </div>
    )

  return (
    <>
      <ul className="rows">
        {matches.map((p) => {
          const m = last(p.id)
          const unread = unreadCount(s, p.id)
          return (
            <li key={p.id} className="row">
              <button className="row-main" onClick={() => go(`/chat/${p.id}`)}>
                <Avatar profile={p} size={52} />
                <span className="row-text">
                  <strong>{p.nickname}</strong>
                  <span className={`ellipsis ${unread ? '' : 'muted'} small`}>{m ? m.text : '새로운 매칭! 먼저 인사해 보세요 👋'}</span>
                </span>
                <span className="row-meta">
                  {m && <span className="muted small">{timeAgo(m.at)}</span>}
                  {unread > 0 && <span className="count">{unread}</span>}
                </span>
              </button>
            </li>
          )
        })}
      </ul>
      <p className="muted small pad">예시 상대는 가상 인물이고, 답장은 미리 정해 둔 문장 중에서 자동으로 와요.</p>
    </>
  )
}

export function ChatRoom({ id }: { id: string }) {
  const { me, hearts, chats, blocked, typing, safetySeen, sendMessage, markRead, setSafetySeen, react } = useApp()
  const [picker, setPicker] = useState<number | null>(null)
  const p = SAMPLE_PROFILES.find((x) => x.id === id)
  const [text, setText] = useState('')
  const [menu, setMenu] = useState(false)
  const [warn, setWarn] = useState<string | null>(null)
  const end = useRef<HTMLDivElement>(null)
  const msgs = chats[id] ?? []

  useEffect(() => {
    markRead(id)
    end.current?.scrollIntoView({ block: 'end' })
  }, [id, msgs.length, typing[id], markRead])

  if (!p || !me || !isMatch(id, hearts) || blocked.includes(id)) return <NotFound />

  const send = (t: string) => {
    sendMessage(id, t.slice(0, 300))
    setText('')
    setWarn(null)
  }

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const t = text.trim()
    if (!t) return
    const why = riskOf(t)
    if (why) return setWarn(why)
    send(t)
  }

  return (
    <div className="page">
      <TopBar
        title={p.nickname}
        onBack={() => back('/match/chat')}
        right={
          <>
            <button className="icon-btn" onClick={() => go(`/u/${p.id}`)} aria-label={`${p.nickname} 프로필`}>
              <Avatar profile={p} size={30} />
            </button>
            <button className="icon-btn" onClick={() => setMenu(true)} aria-label="더 보기: 신고, 차단">
              ⋯
            </button>
          </>
        }
      />
      <div className="scroll chat" aria-live="polite">
        {!safetySeen && (
          <div className="safety" role="note">
            <strong>🛡️ 안전한 만남을 위한 약속</strong>
            <ul>
              <li>처음 만날 땐 사람 많은 공개된 장소에서 만나요.</li>
              <li>돈을 빌려 달라거나 투자를 권하면 바로 신고해 주세요.</li>
              <li>전화번호·주소 같은 개인정보는 충분히 알게 된 뒤에 나눠요.</li>
              <li>서로 존중하는 말투를 써 주세요. 불쾌한 대화는 ⋯에서 신고할 수 있어요.</li>
            </ul>
            <button className="btn small" onClick={setSafetySeen}>
              확인했어요
            </button>
          </div>
        )}
        <p className="chat-start">💞 {p.nickname}님과 서로 좋아요가 됐어요</p>
        {msgs.map((m, i) => {
          const read = m.from === 'me' && (msgs.slice(i + 1).some((x) => x.from === 'them') || (typing[id] && i === msgs.length - 1))
          return (
            <div key={i} className={`bubble-row ${m.from}`}>
              {m.from === 'me' && <span className={`read${read ? '' : ' unread'}`}>{read ? '읽음' : '1'}</span>}
              <div className={`bubble ${m.from}`}>
                {m.from === 'them' ? (
                  <button className="bubble-tap" onClick={() => setPicker(picker === i ? null : i)} aria-label="반응 남기기" aria-expanded={picker === i}>
                    {m.text}
                  </button>
                ) : (
                  m.text
                )}
                <time>{new Date(m.at).toLocaleTimeString('ko-KR', { hour: 'numeric', minute: '2-digit' })}</time>
                {m.reaction && <span className="reaction">{m.reaction}</span>}
              </div>
              {picker === i && (
                <div className="reactions" role="group" aria-label="반응">
                  {REACTIONS.map((r) => (
                    <button
                      key={r}
                      className={m.reaction === r ? 'on' : ''}
                      onClick={() => {
                        react(id, i, r)
                        setPicker(null)
                      }}
                      aria-label={`${r} 반응`}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )
        })}
        {typing[id] && (
          <div className="bubble them typing" aria-label="입력 중">
            <span />
            <span />
            <span />
          </div>
        )}
        <div ref={end} />
      </div>
      {!msgs.some((m) => m.from === 'me') && (
        <div className="icebreakers" aria-label="대화 주제 추천">
          <span className="muted small">💡 이렇게 시작해 보세요</span>
          <div className="chips-row light">
            {icebreakers(p, me).map((t) => (
              <button key={t} className="ice" onClick={() => setText(t)}>
                {t}
              </button>
            ))}
          </div>
        </div>
      )}
      <form className="composer" onSubmit={submit}>
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder="메시지 입력" maxLength={300} aria-label="메시지" />
        <button className="btn primary small" disabled={!text.trim()}>
          보내기
        </button>
      </form>
      <PersonMenu profile={p} open={menu} onClose={() => setMenu(false)} />
      <Sheet open={!!warn} title="잠깐만요!" onClose={() => setWarn(null)}>
        <div className="form">
          <p className="lead">
            메시지에 <b>{warn}</b>(으)로 보이는 내용이 있어요. 아직 서로 잘 모를 때는 개인정보나 돈 이야기를 조심하는 게 좋아요.
          </p>
          <div className="btn-row">
            <button className="btn" onClick={() => setWarn(null)} data-autofocus>
              고칠게요
            </button>
            <button className="btn primary" onClick={() => send(text.trim())}>
              그래도 보내기
            </button>
          </div>
        </div>
      </Sheet>
    </div>
  )
}

const REACTIONS = ['❤️', '😂', '👍', '😮', '😢']
