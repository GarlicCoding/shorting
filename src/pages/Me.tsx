import { useEffect, useState } from 'react'
import type { Profile, Theme } from '../types'
import { Avatar, NeedProfile, Sheet, Toggle, TopBar } from '../components/ui'
import { ClipGrid } from '../components/ClipGrid'
import { PrefsSheet } from '../components/PrefsSheet'
import { ProfileCard } from './ProfilePage'
import { SAMPLE_PROFILES } from '../data/samples'
import { canPromptInstall, isIOS, isStandalone, onInstallChange, promptInstall } from '../lib/install'
import { go } from '../router'
import { exportBackup, readBackup, restoreBackup } from '../lib/backup'
import { useApp } from '../store'
import type { Clip } from '../types'

function completeness(me: Profile, clips: Clip[]) {
  const items = [
    { done: true, pts: 15, label: '기본 정보', to: '/edit' },
    { done: !!me.hasPhoto, pts: 10, label: '프로필 사진', to: '/edit' },
    { done: me.bio.trim().length >= 10, pts: 15, label: '한 줄 소개 10자 이상', to: '/edit' },
    { done: me.interests.length >= 3, pts: 10, label: '관심사 3개', to: '/edit/interests' },
    { done: (me.prompts?.length ?? 0) >= 1, pts: 10, label: '질문 카드 답하기', to: '/edit/prompts' },
    { done: clips.length >= 1, pts: 20, label: '첫 영상 올리기', to: '/upload' },
    { done: clips.some((c) => c.caption), pts: 10, label: '자막 넣은 영상', to: '/upload' },
    { done: clips.length >= 3, pts: 10, label: '영상 3개', to: '/upload' },
  ]
  return { pct: items.reduce((n, i) => n + (i.done ? i.pts : 0), 0), next: items.find((i) => !i.done) }
}

export function Me() {
  const { me, myClips, blocked, theme, prefs, demo, unblock, removeClip, resetAll, setTheme, showToast } = useApp()
  const [prefsOpen, setPrefsOpen] = useState(false)
  const [backupOpen, setBackupOpen] = useState(false)
  const [, rerender] = useState(0)
  useEffect(() => onInstallChange(() => rerender((n) => n + 1)), [])

  if (!me)
    return (
      <div className="page">
        <TopBar title="마이" />
        <NeedProfile what="마이페이지" />
      </div>
    )

  const { pct, next } = completeness(me, myClips)

  const del = async (id: string) => {
    if (!confirm('이 영상을 지울까요?')) return
    await removeClip(id)
    showToast('영상을 지웠어요')
  }

  const reset = async () => {
    if (!confirm('프로필, 올린 영상, 좋아요, 대화를 이 브라우저에서 모두 지울까요? 되돌릴 수 없어요.')) return
    await resetAll()
    go('/')
  }

  return (
    <div className="page">
      <TopBar
        title="마이"
        right={
          <button className="link" onClick={() => go('/edit')}>
            수정
          </button>
        }
      />
      <div className="scroll">
        {demo && (
          <div className="demo-banner">
            <span>
              🧸 <b>체험 계정</b>으로 둘러보는 중이에요. 내 프로필로 시작하면 체험 데이터는 지워져요.
            </span>
            <button
              className="btn small primary"
              onClick={async () => {
                await resetAll()
                go('/start')
              }}
            >
              내 프로필 만들기
            </button>
          </div>
        )}
        <ProfileCard profile={me} />

        <div className="meter-box">
          <div className="meter-head">
            <strong>프로필 완성도 {pct}%</strong>
            {next && (
              <button className="link" onClick={() => go(next.to)}>
                {next.label} →
              </button>
            )}
          </div>
          <div className="meter" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="프로필 완성도">
            <i style={{ width: `${pct}%` }} />
          </div>
          <p className="muted small">{pct >= 100 ? '완벽해요! 회원님의 매력이 잘 보여요 ✨' : '완성도가 높을수록 더 많은 사람에게 추천돼요.'}</p>
        </div>

        <div className="section-head">
          <h2 className="section">내 영상 {myClips.length}</h2>
          <button className="btn small primary" onClick={() => go('/upload')}>
            ＋ 찍기
          </button>
        </div>
        {myClips.length ? (
          <ClipGrid
            clips={myClips}
            actions={(c) => (
              <>
                {c.videoKey ? (
                  <button className="link" onClick={() => go(`/upload/${c.id}`)}>
                    편집
                  </button>
                ) : (
                  <span />
                )}
                <button className="link danger" onClick={() => del(c.id)}>
                  삭제
                </button>
              </>
            )}
          />
        ) : (
          <p className="muted pad">첫 영상을 찍어 나를 소개해 보세요. 60초 이하면 돼요.</p>
        )}

        <h2 className="section">설정</h2>
        <ul className="settings">
          <li>
            <span>화면 모드</span>
            <div className="seg small" role="group" aria-label="화면 모드">
              {(
                [
                  ['system', '자동'],
                  ['light', '밝게'],
                  ['dark', '어둡게'],
                ] as [Theme, string][]
              ).map(([v, l]) => (
                <button key={v} className={theme === v ? 'on' : ''} aria-pressed={theme === v} onClick={() => setTheme(v)}>
                  {l}
                </button>
              ))}
            </div>
          </li>
          <li>
            <button className="settings-btn" onClick={() => setPrefsOpen(true)}>
              <span>추천 설정</span>
              <span className="muted small">
                {prefs.ageMin}–{prefs.ageMax}세 · {prefs.gender === 'ALL' ? '모두' : prefs.gender === 'FEMALE' ? '여성' : '남성'}
                {prefs.sameCity ? ` · ${me.city}` : ''} ›
              </span>
            </button>
          </li>
          <li>
            <button className="settings-btn" onClick={() => setBackupOpen(true)}>
              <span>💾 백업·복원</span>
              <span className="muted small">다른 기기로 옮길 때 ›</span>
            </button>
          </li>
          {!isStandalone() && (
            <li>
              {canPromptInstall() ? (
                <button className="settings-btn" onClick={() => promptInstall().then((ok) => ok && showToast('홈 화면에 설치했어요 📱'))}>
                  <span>📱 앱으로 설치하기</span>
                  <span className="muted small">홈 화면에서 바로 열려요 ›</span>
                </button>
              ) : (
                <div className="settings-note">
                  <span>📱 앱으로 설치하기</span>
                  <span className="muted small">
                    {isIOS() ? 'Safari 아래쪽 공유 버튼 → "홈 화면에 추가"를 눌러 주세요.' : '브라우저 메뉴의 "앱 설치" 또는 "홈 화면에 추가"를 눌러 주세요.'}
                  </span>
                </div>
              )}
            </li>
          )}
        </ul>

        {blocked.length > 0 && (
          <>
            <h2 className="section">차단한 사용자 {blocked.length}</h2>
            <ul className="rows">
              {SAMPLE_PROFILES.filter((p) => blocked.includes(p.id)).map((p) => (
                <li key={p.id} className="row">
                  <span className="row-main">
                    <Avatar profile={p} size={40} />
                    <strong>{p.nickname}</strong>
                  </span>
                  <button className="link" onClick={() => (unblock(p.id), showToast(`${p.nickname}님 차단을 풀었어요`))}>
                    차단 풀기
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}

        <div className="notice">
          🔒 이 데모의 모든 정보(프로필·영상·좋아요·대화)는 이 브라우저 안에만 저장되고 서버로 보내지지 않아요. 예시 프로필은 모두 가상 인물이에요.
          <button className="link danger" onClick={reset}>
            내 데이터 모두 지우기
          </button>
        </div>
      </div>
      <PrefsSheet key={String(prefsOpen)} open={prefsOpen} onClose={() => setPrefsOpen(false)} />
      <BackupSheet open={backupOpen} onClose={() => setBackupOpen(false)} />
    </div>
  )
}

function BackupSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { showToast } = useApp()
  const [withVideos, setWithVideos] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const doExport = async () => {
    setBusy(true)
    try {
      await exportBackup(withVideos)
      showToast('백업 파일을 저장했어요')
    } catch {
      setError('백업 파일을 만들지 못했어요.')
    } finally {
      setBusy(false)
    }
  }

  const doImport = async (f?: File) => {
    if (!f) return
    setError('')
    try {
      const data = await readBackup(f)
      const when = new Date(data.exportedAt).toLocaleString('ko-KR')
      if (!confirm(`${when}에 만든 백업으로 바꿀까요? 지금 이 브라우저의 데이터는 모두 바뀌어요.`)) return
      setBusy(true)
      await restoreBackup(data)
      showToast('백업을 불러왔어요')
      onClose()
    } catch (e) {
      setError(e instanceof SyntaxError ? '파일을 읽지 못했어요. JSON 백업 파일인지 확인해 주세요.' : (e as Error).message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <Sheet open={open} title="백업·복원" onClose={onClose}>
      <div className="form">
        <p className="lead small">숏팅의 데이터는 이 브라우저에만 있어요. 백업 파일로 저장해 두면 다른 기기나 브라우저로 옮길 수 있어요.</p>
        <Toggle label="올린 영상과 사진도 포함" checked={withVideos} onChange={setWithVideos} />
        <button className="btn primary wide" onClick={doExport} disabled={busy}>
          {busy ? '처리 중…' : '백업 파일 저장'}
        </button>
        <label className={`btn wide center${busy ? ' disabled' : ''}`}>
          백업 파일 불러오기
          <input type="file" accept="application/json,.json" className="sr-only" disabled={busy} onChange={(e) => doImport(e.target.files?.[0])} />
        </label>
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
      </div>
    </Sheet>
  )
}
