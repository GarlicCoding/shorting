import { useState } from 'react'
import type { Gender, Interest, Profile } from '../types'
import { INTERESTS } from '../types'
import { REGIONS } from '../data/options'
import { SAMPLE_PROFILES } from '../data/samples'
import { Avatar, Chip, TopBar } from '../components/ui'
import { PROMPT_QUESTIONS } from '../data/prompts'
import { squarePhoto } from '../lib/photo'
import { startDemo } from '../lib/demo'
import { MotionScene } from '../components/MotionScene'
import { ageOf } from '../lib/age'
import { back, go } from '../router'
import { ME, useApp } from '../store'

const SLIDES: { interest: Interest; title: string; text: string }[] = [
  { interest: '여행', title: '사진 말고, 영상으로', text: '60초 영상 하나로 나의 분위기와 목소리를 보여 주세요.' },
  { interest: '음악', title: '취향이 맞는 사람부터', text: '관심사가 겹치는 사람의 영상이 먼저 보여요.' },
  { interest: '반려동물', title: '서로 좋아요면 매칭', text: '하트를 보내고, 상대도 좋아하면 서로 좋아요가 돼요.' },
]

const MAX_INTERESTS = 3

export function Start({ done }: { done?: boolean }) {
  const { me, setMe, setIntroSeen } = useApp()
  const [step, setStep] = useState(done && me ? 5 : 0) // 0..2 slides, 3 profile, 4 interests, 5 done
  const [draft, setDraft] = useState<Profile>(me ?? emptyProfile())

  const browse = () => {
    setIntroSeen()
    go('/')
  }

  if (step < SLIDES.length) {
    const s = SLIDES[step]
    return (
      <div className="intro">
        <MotionScene seed={`intro${step}`} interest={s.interest} active />
        <div className="intro-text">
          <div className="logo big">숏팅</div>
          <h1>{s.title}</h1>
          <p>{s.text}</p>
          <div className="dots" aria-hidden="true">
            {SLIDES.map((_, i) => (
              <span key={i} className={i === step ? 'on' : ''} />
            ))}
          </div>
          <button className="btn primary wide" onClick={() => setStep(step + 1 < SLIDES.length ? step + 1 : 3)}>
            {step + 1 < SLIDES.length ? '다음' : '프로필 만들기'}
          </button>
          <div className="intro-links">
            <button
              className="link light"
              onClick={() => {
                startDemo()
                go('/')
              }}
            >
              체험 계정으로 둘러보기
            </button>
            <span aria-hidden="true">·</span>
            <button className="link light" onClick={browse}>
              로그인 없이 구경
            </button>
          </div>
        </div>
      </div>
    )
  }

  if (step === 3)
    return (
      <div className="page">
        <TopBar title="프로필 (1/2)" onBack={() => setStep(SLIDES.length - 1)} />
        <ProfileFields draft={draft} setDraft={setDraft} onNext={() => setStep(4)} nextLabel="다음" />
      </div>
    )

  if (step === 4)
    return (
      <div className="page">
        <TopBar title="관심사 (2/2)" onBack={() => setStep(3)} />
        <InterestFields
          draft={draft}
          setDraft={setDraft}
          nextLabel="완료"
          onNext={() => {
            setMe(draft)
            setIntroSeen()
            go('/start/done')
          }}
        />
      </div>
    )

  return (
    <div className="empty full">
      <div className="empty-emoji">🎉</div>
      <h1>{me?.nickname ?? draft.nickname}님, 환영해요!</h1>
      <p className="muted">이제 영상을 보고 하트를 보내거나, 나를 소개하는 영상을 올려 보세요.</p>
      <button className="btn primary wide" onClick={() => go('/upload')}>
        첫 영상 올리기
      </button>
      <button className="btn wide" onClick={() => go('/')}>
        영상 둘러보기
      </button>
    </div>
  )
}

export function EditProfile({ section }: { section?: string }) {
  const { me, setMe, showToast } = useApp()
  const [draft, setDraft] = useState<Profile>(me ?? emptyProfile())
  const [step, setStep] = useState(section === 'prompts' ? 2 : section === 'interests' ? 1 : 0)
  if (!me) {
    go('/start')
    return null
  }
  const save = () => {
    // The photo is saved on its own, so keep the latest flag from the store.
    setMe({ ...draft, hasPhoto: useApp.getState().me?.hasPhoto, prompts: (draft.prompts ?? []).filter((p) => p.a.trim()) })
    showToast('프로필을 저장했어요')
    back('/me')
  }
  const TITLES = ['기본 정보', '관심사', '질문 카드']
  return (
    <div className="page">
      <TopBar title={`프로필 수정 · ${TITLES[step]}`} onBack={() => (step ? setStep(step - 1) : back('/me'))} />
      <div className="steps" aria-hidden="true">
        {TITLES.map((t, i) => (
          <span key={t} className={i <= step ? 'on' : ''} />
        ))}
      </div>
      {step === 0 && (
        <ProfileFields draft={draft} setDraft={setDraft} onNext={() => setStep(1)} nextLabel="다음: 관심사" ownNickname={me.nickname} photo />
      )}
      {step === 1 && <InterestFields draft={draft} setDraft={setDraft} nextLabel="다음: 질문 카드" onNext={() => setStep(2)} />}
      {step === 2 && <PromptFields draft={draft} setDraft={setDraft} nextLabel="저장" onNext={save} />}
    </div>
  )
}

function PhotoField() {
  const { me, setPhoto, showToast } = useApp()
  const [busy, setBusy] = useState(false)
  if (!me) return null
  const pick = async (f?: File) => {
    if (!f) return
    if (!f.type.startsWith('image/')) return showToast('사진 파일만 고를 수 있어요')
    setBusy(true)
    try {
      await setPhoto(await squarePhoto(f))
      showToast('프로필 사진을 바꿨어요')
    } catch {
      showToast('사진을 읽지 못했어요. JPG나 PNG로 다시 시도해 주세요')
    } finally {
      setBusy(false)
    }
  }
  return (
    <div className="photo-field">
      <Avatar profile={me} size={88} />
      <div className="photo-actions">
        <label className="btn small">
          {busy ? '저장 중…' : me.hasPhoto ? '사진 바꾸기' : '사진 올리기'}
          <input type="file" accept="image/*" className="sr-only" onChange={(e) => pick(e.target.files?.[0])} disabled={busy} />
        </label>
        {me.hasPhoto && (
          <button className="link danger" onClick={() => setPhoto(null)}>
            사진 지우기
          </button>
        )}
        <small className="muted">사진이 없으면 닉네임 첫 글자로 보여요.</small>
      </div>
    </div>
  )
}

function PromptFields({ draft, setDraft, onNext, nextLabel }: FieldProps) {
  const prompts = draft.prompts ?? []
  const setAt = (i: number, p: { q: string; a: string }) => setDraft({ ...draft, prompts: prompts.map((x, j) => (j === i ? p : x)) })
  const unused = PROMPT_QUESTIONS.filter((q) => !prompts.some((p) => p.q === q))
  return (
    <div className="scroll form">
      <p className="lead">질문에 답해 두면 상대가 먼저 말을 걸기 쉬워져요. 최대 3개까지 고를 수 있어요.</p>
      {prompts.map((p, i) => (
        <div key={i} className="prompt-edit">
          <div className="prompt-edit-head">
            <select value={p.q} onChange={(e) => setAt(i, { ...p, q: e.target.value })} aria-label={`질문 ${i + 1}`}>
              {[p.q, ...unused].map((q) => (
                <option key={q}>{q}</option>
              ))}
            </select>
            <button className="icon-btn" onClick={() => setDraft({ ...draft, prompts: prompts.filter((_, j) => j !== i) })} aria-label={`질문 ${i + 1} 빼기`}>
              ✕
            </button>
          </div>
          <textarea rows={2} maxLength={80} value={p.a} onChange={(e) => setAt(i, { ...p, a: e.target.value })} placeholder="나의 답" aria-label={`${p.q} 답`} />
          <small className="muted right">{p.a.length}/80</small>
        </div>
      ))}
      {prompts.length < 3 && unused.length > 0 && (
        <button className="btn" onClick={() => setDraft({ ...draft, prompts: [...prompts, { q: unused[0], a: '' }] })}>
          ＋ 질문 카드 추가
        </button>
      )}
      <button className="btn primary wide" onClick={onNext}>
        {nextLabel}
      </button>
    </div>
  )
}

function emptyProfile(): Profile {
  return { id: ME, nickname: '', birthday: '', gender: 'FEMALE', city: '서울특별시', district: '강남구', interests: [], bio: '' }
}

type FieldProps = { draft: Profile; setDraft: (p: Profile) => void; onNext: () => void; nextLabel: string }

function ProfileFields({ draft, setDraft, onNext, nextLabel, ownNickname, photo }: FieldProps & { ownNickname?: string; photo?: boolean }) {
  const [touched, setTouched] = useState(false)
  const set = <K extends keyof Profile>(k: K, v: Profile[K]) => setDraft({ ...draft, [k]: v })

  const nick = draft.nickname.trim()
  const nickErr = !/^[가-힣a-zA-Z0-9]{2,10}$/.test(nick)
    ? '닉네임은 한글·영문·숫자 2~10자로 적어 주세요.'
    : nick !== ownNickname && SAMPLE_PROFILES.some((p) => p.nickname === nick)
      ? '이미 쓰고 있는 닉네임이에요.'
      : ''
  const age = draft.birthday ? ageOf(draft.birthday) : NaN
  const birthErr = !draft.birthday ? '생년월일을 골라 주세요.' : age < 19 ? '만 19세 이상만 가입할 수 있어요.' : age > 80 ? '생년월일을 다시 확인해 주세요.' : ''
  const ok = !nickErr && !birthErr

  return (
    <div className="scroll form">
      {photo && <PhotoField />}
      <label className="field">
        <span>닉네임</span>
        <input value={draft.nickname} maxLength={10} onChange={(e) => set('nickname', e.target.value)} placeholder="2~10자" autoComplete="nickname" />
        {touched && nickErr && <small className="error">{nickErr}</small>}
      </label>
      <label className="field">
        <span>생년월일</span>
        <input type="date" value={draft.birthday} max={new Date().toISOString().slice(0, 10)} onChange={(e) => set('birthday', e.target.value)} />
        {touched && birthErr && <small className="error">{birthErr}</small>}
      </label>
      <div className="field">
        <span>성별</span>
        <div className="seg">
          {(['FEMALE', 'MALE'] as Gender[]).map((g) => (
            <button key={g} type="button" className={draft.gender === g ? 'on' : ''} aria-pressed={draft.gender === g} onClick={() => set('gender', g)}>
              {g === 'FEMALE' ? '여성' : '남성'}
            </button>
          ))}
        </div>
      </div>
      <div className="field two">
        <label>
          <span>시·도</span>
          <select value={draft.city} onChange={(e) => setDraft({ ...draft, city: e.target.value, district: REGIONS[e.target.value][0] })}>
            {Object.keys(REGIONS).map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <label>
          <span>시·군·구</span>
          <select value={draft.district} onChange={(e) => set('district', e.target.value)}>
            {REGIONS[draft.city].map((d) => (
              <option key={d}>{d}</option>
            ))}
          </select>
        </label>
      </div>
      <label className="field">
        <span>한 줄 소개 (선택)</span>
        <textarea value={draft.bio} maxLength={80} rows={2} onChange={(e) => set('bio', e.target.value)} placeholder="주말엔 주로 뭘 하나요?" />
        <small className="muted right">{draft.bio.length}/80</small>
      </label>
      <button
        className="btn primary wide"
        onClick={() => {
          setTouched(true)
          if (ok) {
            setDraft({ ...draft, nickname: nick })
            onNext()
          }
        }}
      >
        {nextLabel}
      </button>
    </div>
  )
}

function InterestFields({ draft, setDraft, onNext, nextLabel }: FieldProps) {
  const toggle = (i: Interest) => {
    const has = draft.interests.includes(i)
    if (!has && draft.interests.length >= MAX_INTERESTS) return
    setDraft({ ...draft, interests: has ? draft.interests.filter((x) => x !== i) : [...draft.interests, i] })
  }
  return (
    <div className="scroll form">
      <p className="lead">관심사를 1~{MAX_INTERESTS}개 골라 주세요. 겹치는 사람의 영상이 먼저 보여요.</p>
      <div className="chips-wrap big">
        {INTERESTS.map((i) => (
          <Chip key={i} interest={i} active={draft.interests.includes(i)} onClick={() => toggle(i)} />
        ))}
      </div>
      <p className="muted small">
        {draft.interests.length}/{MAX_INTERESTS}개 선택
      </p>
      <button className="btn primary wide" disabled={!draft.interests.length} onClick={onNext}>
        {nextLabel}
      </button>
    </div>
  )
}
