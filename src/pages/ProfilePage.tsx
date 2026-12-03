import { useState } from 'react'
import type { Profile } from '../types'
import { Avatar, Chip, CompatBadge, TopBar } from '../components/ui'
import { ClipGrid } from '../components/ClipGrid'
import { PersonMenu } from '../components/ReportSheet'
import { ageOf } from '../lib/age'
import { compat, sharedInterests } from '../lib/match'
import { back, go } from '../router'
import { ME, allClips, isMatch, profileById, receivedLikes, useApp } from '../store'
import { NotFound } from './NotFound'

export function ProfilePage({ id }: { id: string }) {
  const s = useApp()
  const { me, myClips, hearts, blocked, toggleHeart, showToast } = s
  const [menu, setMenu] = useState(false)
  const p = profileById(id, me)
  if (!p || blocked.includes(id)) return <NotFound />
  const clips = allClips(myClips).filter((c) => c.ownerId === p.id)
  const hearted = hearts.includes(p.id)
  const mine = p.id === ME
  const match = isMatch(p.id, hearts)
  const likesMe = receivedLikes(s).some((x) => x.profile.id === p.id)

  const heart = () => (me ? toggleHeart(p.id) : (showToast('프로필을 먼저 만들어 주세요'), go('/start')))

  return (
    <div className="page">
      <TopBar
        title={p.nickname}
        onBack={() => back()}
        right={
          !mine && (
            <button className="icon-btn" onClick={() => setMenu(true)} aria-label="더 보기: 신고, 차단">
              ⋯
            </button>
          )
        }
      />
      <div className="scroll">
        <ProfileCard profile={p} />
        {me && !mine && (
          <div className="compat-box">
            <CompatBadge score={compat(me, p)} />
            <span className="small">
              {sharedInterests(me, p).length ? `같이 좋아하는 것: ${sharedInterests(me, p).join(', ')}` : '서로 다른 취미를 알아 가는 재미가 있을 거예요'}
              {p.city === me.city && ' · 같은 지역'}
            </span>
          </div>
        )}
        {mine ? (
          <button className="btn wide" onClick={() => go('/edit')}>
            프로필 수정
          </button>
        ) : match ? (
          <div className="btn-row">
            <button className="btn primary" onClick={() => go(`/chat/${p.id}`)}>
              💬 메시지 보내기
            </button>
            <button className="btn" onClick={() => toggleHeart(p.id)} aria-label="좋아요 취소">
              💞
            </button>
          </div>
        ) : (
          <button className={`btn wide ${hearted ? '' : 'primary'}`} onClick={heart} aria-pressed={hearted}>
            {hearted ? '💗 좋아요 보냄 (취소)' : likesMe ? '💗 나를 좋아해요 · 좋아요 보내고 매칭' : '🤍 좋아요 보내기'}
          </button>
        )}
        <h2 className="section">영상 {clips.length}</h2>
        {clips.length ? <ClipGrid clips={clips} /> : <p className="muted pad">아직 올린 영상이 없어요.</p>}
      </div>
      {!mine && <PersonMenu profile={p} open={menu} onClose={() => setMenu(false)} />}
    </div>
  )
}

export function ProfileCard({ profile: p }: { profile: Profile }) {
  return (
    <div className="profile-card">
      <Avatar profile={p} size={84} />
      <div>
        <div className="profile-name">{p.nickname}</div>
        <div className="muted">
          {ageOf(p.birthday)}세 · {p.gender === 'FEMALE' ? '여성' : '남성'} · {p.city} {p.district}
        </div>
      </div>
      {p.bio && <p className="bio">{p.bio}</p>}
      <div className="chips-inline">
        {p.interests.map((i) => (
          <Chip key={i} interest={i} />
        ))}
      </div>
      {!!p.prompts?.length && (
        <ul className="prompts">
          {p.prompts.map((x) => (
            <li key={x.q}>
              <span className="muted small">{x.q}</span>
              <p>{x.a}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
