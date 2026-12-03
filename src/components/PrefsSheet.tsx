import { useState } from 'react'
import type { Prefs } from '../types'
import { DEFAULT_PREFS, useApp } from '../store'
import { Sheet, Toggle } from './ui'

/** Who to recommend: age range, gender and region. */
export function PrefsSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { prefs, setPrefs, me, showToast } = useApp()
  const [d, setD] = useState<Prefs>(prefs)
  const set = <K extends keyof Prefs>(k: K, v: Prefs[K]) => setD({ ...d, [k]: v })

  return (
    <Sheet
      open={open}
      title="추천 설정"
      onClose={() => {
        setD(prefs)
        onClose()
      }}
    >
      <div className="form">
        <div className="field">
          <span>
            나이 <b>{d.ageMin}세 – {d.ageMax}세</b>
          </span>
          <div className="dual" style={{ ['--a' as string]: `${((d.ageMin - 19) / 41) * 100}%`, ['--b' as string]: `${((d.ageMax - 19) / 41) * 100}%` }}>
            <input type="range" min={19} max={60} value={d.ageMin} onChange={(e) => set('ageMin', Math.min(Number(e.target.value), d.ageMax))} aria-label="최소 나이" />
            <input type="range" min={19} max={60} value={d.ageMax} onChange={(e) => set('ageMax', Math.max(Number(e.target.value), d.ageMin))} aria-label="최대 나이" />
          </div>
        </div>
        <div className="field">
          <span>보고 싶은 사람</span>
          <div className="seg" role="group" aria-label="성별">
            {(
              [
                ['ALL', '모두'],
                ['FEMALE', '여성'],
                ['MALE', '남성'],
              ] as const
            ).map(([v, l]) => (
              <button key={v} type="button" className={d.gender === v ? 'on' : ''} aria-pressed={d.gender === v} onClick={() => set('gender', v)}>
                {l}
              </button>
            ))}
          </div>
        </div>
        <Toggle label={me ? `${me.city}만 보기` : '같은 지역만 보기'} checked={d.sameCity} onChange={(v) => set('sameCity', v)} />
        <div className="btn-row">
          <button className="btn" onClick={() => setD(DEFAULT_PREFS)}>
            초기화
          </button>
          <button
            className="btn primary"
            onClick={() => {
              setPrefs(d)
              showToast('추천 설정을 바꿨어요')
              onClose()
            }}
          >
            적용
          </button>
        </div>
      </div>
    </Sheet>
  )
}
