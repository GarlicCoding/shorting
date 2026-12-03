import { useMemo, useState } from 'react'
import type { Interest, Profile } from '../types'
import { INTERESTS } from '../types'
import { SAMPLE_PROFILES } from '../data/samples'
import { ClipGrid } from '../components/ClipGrid'
import { Avatar, BellButton, Chip, CompatBadge, TopBar } from '../components/ui'
import { ageOf } from '../lib/age'
import { compat, dailyPicks, fitsPrefs, sharedInterests } from '../lib/match'
import { go } from '../router'
import { allClips, useApp } from '../store'

export function Explore() {
  const { me, myClips, hearts, blocked, prefs } = useApp()
  const [q, setQ] = useState('')
  const [interest, setInterest] = useState<Interest>(me?.interests[0] ?? '여행')

  const people = SAMPLE_PROFILES.filter((p) => !blocked.includes(p.id))
  const clips = allClips(myClips).filter((c) => !blocked.includes(c.ownerId))

  const query = q.trim().toLowerCase()
  const found = useMemo(() => {
    if (!query) return null
    const has = (s: string) => s.toLowerCase().includes(query)
    return {
      people: people.filter((p) => has(p.nickname) || has(p.bio) || has(p.district) || has(p.city) || p.interests.some(has)),
      clips: clips.filter((c) => has(c.title) || has(c.caption ?? '') || has(c.interest)),
    }
  }, [query, people, clips])

  const eligible = people.filter((p) => fitsPrefs(p, prefs, me) && !hearts.includes(p.id))
  const ranked = me ? [...eligible].sort((a, b) => compat(me, b) - compat(me, a)) : eligible
  const picks = dailyPicks(ranked.slice(0, 6), 3)

  return (
    <div className="page">
      <TopBar title="탐색" right={me && <BellButton />} />
      <div className="scroll">
        <label className="search">
          <span aria-hidden="true">🔍</span>
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="닉네임, 지역, 관심사, 영상 제목" aria-label="검색" />
        </label>

        {found ? (
          <>
            <h2 className="section">사람 {found.people.length}</h2>
            {found.people.length ? <PeopleList people={found.people} me={me} /> : <p className="muted pad">맞는 사람이 없어요.</p>}
            <h2 className="section">영상 {found.clips.length}</h2>
            {found.clips.length ? <ClipGrid clips={found.clips} /> : <p className="muted pad">맞는 영상이 없어요.</p>}
          </>
        ) : (
          <>
            <h2 className="section">오늘의 추천</h2>
            {picks.length === 0 ? (
              <p className="muted pad">추천 설정에 맞는 사람이 없어요. 홈의 ⚙️에서 범위를 넓혀 보세요.</p>
            ) : (
              <ul className="picks">
                {picks.map((p) => (
                  <li key={p.id}>
                    <button className="pick" onClick={() => go(`/u/${p.id}`)}>
                      <Avatar profile={p} size={72} />
                      <strong>{p.nickname}</strong>
                      <span className="muted small">
                        {ageOf(p.birthday)}세 · {p.district}
                      </span>
                      {me && <CompatBadge score={compat(me, p)} />}
                      {me && sharedInterests(me, p).length > 0 && <span className="small">같이 좋아해요: {sharedInterests(me, p).join(', ')}</span>}
                    </button>
                  </li>
                ))}
              </ul>
            )}
            <p className="muted small">매일 새로운 세 명을 골라 드려요.</p>

            {me && (
              <>
                <h2 className="section">나와 잘 맞는 사람</h2>
                <PeopleList people={ranked.slice(0, 5)} me={me} />
              </>
            )}

            <h2 className="section">관심사별 영상</h2>
            <div className="chips-row light">
              {INTERESTS.map((i) => (
                <Chip key={i} interest={i} active={interest === i} onClick={() => setInterest(i)} />
              ))}
            </div>
            {(() => {
              const list = clips.filter((c) => c.interest === interest)
              return list.length ? <ClipGrid clips={list} /> : <p className="muted pad">아직 이 관심사 영상이 없어요. 첫 영상을 올려 보세요!</p>
            })()}
          </>
        )}
      </div>
    </div>
  )
}

function PeopleList({ people, me }: { people: Profile[]; me: Profile | null }) {
  return (
    <ul className="rows">
      {people.map((p) => (
        <li key={p.id} className="row">
          <button className="row-main" onClick={() => go(`/u/${p.id}`)}>
            <Avatar profile={p} size={48} />
            <span className="row-text">
              <span>
                <strong>{p.nickname}</strong> <span className="muted small">{ageOf(p.birthday)}세 · {p.city} {p.district}</span>
              </span>
              <span className="ellipsis small muted">{p.bio}</span>
            </span>
            {me && <CompatBadge score={compat(me, p)} />}
          </button>
        </li>
      ))}
    </ul>
  )
}
