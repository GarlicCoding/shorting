import { useState } from 'react'
import type { Profile, ReportReason } from '../types'
import { REPORT_REASONS } from '../types'
import { useApp } from '../store'
import { Sheet, Toggle } from './ui'
import { go } from '../router'

/** "⋯" menu for another person: report or block. */
export function PersonMenu({ profile, open, onClose }: { profile: Profile; open: boolean; onClose: () => void }) {
  const { block, showToast } = useApp()
  const [mode, setMode] = useState<'menu' | 'report' | 'block'>('menu')
  const close = () => {
    setMode('menu')
    onClose()
  }

  return (
    <Sheet open={open} title={mode === 'report' ? '신고하기' : mode === 'block' ? '차단하기' : profile.nickname} onClose={close}>
      {mode === 'menu' && (
        <div className="menu">
          <button onClick={() => setMode('report')}>🚨 신고하기</button>
          <button onClick={() => setMode('block')}>🚫 차단하기</button>
          <button onClick={close}>취소</button>
        </div>
      )}
      {mode === 'block' && (
        <div className="form">
          <p className="lead">
            <b>{profile.nickname}</b>님을 차단하면 서로의 영상, 좋아요, 대화가 보이지 않게 돼요. 차단은 마이 화면에서 언제든 풀 수 있어요.
          </p>
          <button
            className="btn danger wide"
            onClick={() => {
              block(profile.id)
              showToast('차단했어요. 이제 서로 보이지 않아요')
              close()
              go('/')
            }}
          >
            차단하기
          </button>
        </div>
      )}
      {mode === 'report' && <ReportForm profile={profile} onDone={close} />}
    </Sheet>
  )
}

function ReportForm({ profile, onDone }: { profile: Profile; onDone: () => void }) {
  const { report } = useApp()
  const [reason, setReason] = useState<ReportReason | null>(null)
  const [detail, setDetail] = useState('')
  const [alsoBlock, setAlsoBlock] = useState(true)
  return (
    <div className="form">
      <fieldset className="radios">
        <legend>어떤 문제가 있었나요?</legend>
        {REPORT_REASONS.map((r) => (
          <label key={r} className={reason === r ? 'on' : ''}>
            <input type="radio" name="reason" checked={reason === r} onChange={() => setReason(r)} />
            {r}
          </label>
        ))}
      </fieldset>
      <label className="field">
        <span>자세한 내용 (선택)</span>
        <textarea rows={3} maxLength={300} value={detail} onChange={(e) => setDetail(e.target.value)} placeholder="언제, 어떤 일이 있었는지 적어 주세요" />
      </label>
      <Toggle label="이 사람 차단도 하기" checked={alsoBlock} onChange={setAlsoBlock} />
      <button
        className="btn danger wide"
        disabled={!reason}
        onClick={() => {
          if (!reason) return
          report(profile.id, reason, detail, alsoBlock)
          onDone()
          if (alsoBlock) go('/')
        }}
      >
        신고하기
      </button>
      <p className="muted small">이 데모에서는 신고 내용이 이 브라우저에만 저장되고 어디로도 보내지지 않아요.</p>
    </div>
  )
}
