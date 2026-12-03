import { useEffect, useRef, useState } from 'react'
import type { CaptionPos, Clip, FilterId, Interest } from '../types'
import { INTERESTS } from '../types'
import { FILTERS, filterCss } from '../data/filters'
import { fmtSec, videoDuration } from '../lib/media'
import { Chip } from './ui'

export const MAX_SEC = 60

export type EditResult = Required<Pick<Clip, 'title' | 'interest' | 'trim' | 'filter' | 'captionPos'>> & { caption: string }

type Props = {
  src: string
  /** Known length, e.g. from the recorder clock; used when the file has no duration. */
  knownDuration?: number
  initial: Partial<Clip>
  defaultInterest: Interest
  saving: boolean
  submitLabel: string
  onSubmit: (r: EditResult) => void
}

const POS: { id: CaptionPos; label: string }[] = [
  { id: 'top', label: '위' },
  { id: 'middle', label: '가운데' },
  { id: 'bottom', label: '아래' },
]

export function Editor({ src, knownDuration, initial, defaultInterest, saving, submitLabel, onSubmit }: Props) {
  const video = useRef<HTMLVideoElement>(null)
  const [duration, setDuration] = useState<number | null>(null)
  const [trim, setTrim] = useState<[number, number]>(initial.trim ?? [0, 0])
  const [filter, setFilter] = useState<FilterId>(initial.filter ?? 'none')
  const [caption, setCaption] = useState(initial.caption ?? '')
  const [pos, setPos] = useState<CaptionPos>(initial.captionPos ?? 'bottom')
  const [title, setTitle] = useState(initial.title ?? '')
  const [interest, setInterest] = useState<Interest>(initial.interest ?? defaultInterest)
  const [error, setError] = useState('')
  const [playing, setPlaying] = useState(true)

  useEffect(() => {
    let alive = true
    videoDuration(src).then((d) => {
      if (!alive) return
      const dur = Number.isFinite(d) ? d : (knownDuration ?? NaN)
      if (!Number.isFinite(dur)) return setError('영상 길이를 읽지 못했어요. MP4나 WebM 파일을 써 주세요.')
      setDuration(dur)
      if (!initial.trim) setTrim([0, Math.min(dur, MAX_SEC)])
    })
    return () => {
      alive = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [src])

  const [s, e] = trim
  const len = e - s

  const seek = (t: number) => {
    const v = video.current
    if (v) v.currentTime = t
  }

  const setStart = (v: number) => {
    const ns = Math.min(v, e - 1)
    setTrim([ns, Math.min(e, ns + MAX_SEC)])
    seek(ns)
  }
  const setEnd = (v: number) => {
    const ne = Math.max(v, s + 1)
    setTrim([Math.max(s, ne - MAX_SEC), ne])
    seek(Math.max(s, ne - 1.5))
  }

  const togglePlay = () => {
    const v = video.current
    if (!v) return
    if (v.paused) {
      v.play().catch(() => {})
      setPlaying(true)
    } else {
      v.pause()
      setPlaying(false)
    }
  }

  const submit = () => {
    setError('')
    if (duration == null) return
    if (len < 1) return setError('1초 이상으로 잘라 주세요.')
    if (len > MAX_SEC + 0.05) return setError(`${MAX_SEC}초 이하로 잘라 주세요.`)
    if (!title.trim()) return setError('제목을 적어 주세요.')
    onSubmit({ title: title.trim(), interest, trim: [round(s), round(e)], filter, caption: caption.trim(), captionPos: pos })
  }

  return (
    <div className="scroll form editor">
      <div className="editor-preview" onClick={togglePlay}>
        <video
          ref={video}
          className="media"
          style={{ filter: filterCss(filter) }}
          src={src}
          autoPlay
          muted
          playsInline
          onTimeUpdate={(ev) => {
            const v = ev.currentTarget
            if (duration != null && (v.currentTime >= e - 0.05 || v.currentTime < s - 0.2)) v.currentTime = s
          }}
          onEnded={(ev) => {
            ev.currentTarget.currentTime = s
            ev.currentTarget.play().catch(() => {})
          }}
        />
        {caption.trim() && <span className={`caption ${pos}`}>{caption}</span>}
        {!playing && <span className="play-hint" aria-hidden="true">▶</span>}
        <button className="sr-only" onClick={togglePlay}>
          {playing ? '일시정지' : '재생'}
        </button>
      </div>

      {duration != null && (
        <div className="field">
          <span>
            자르기 <b className="trim-len">{fmtSec(s)} – {fmtSec(e)} ({len.toFixed(1)}초)</b>
          </span>
          <div className="dual" style={{ ['--a' as string]: `${(s / duration) * 100}%`, ['--b' as string]: `${(e / duration) * 100}%` }}>
            <input type="range" min={0} max={duration} step={0.1} value={s} onChange={(ev) => setStart(Number(ev.target.value))} aria-label="시작 지점" />
            <input type="range" min={0} max={duration} step={0.1} value={e} onChange={(ev) => setEnd(Number(ev.target.value))} aria-label="끝 지점" />
          </div>
          <small className="muted">
            전체 {duration.toFixed(1)}초 · 최대 {MAX_SEC}초까지 올릴 수 있어요
          </small>
        </div>
      )}

      <div className="field">
        <span>필터</span>
        <div className="filters">
          {FILTERS.map((f) => (
            <button key={f.id} className={filter === f.id ? 'on' : ''} aria-pressed={filter === f.id} onClick={() => setFilter(f.id)}>
              <i style={{ filter: f.css }} aria-hidden="true" />
              {f.name}
            </button>
          ))}
        </div>
      </div>

      <div className="field">
        <span>자막</span>
        <input value={caption} maxLength={40} onChange={(ev) => setCaption(ev.target.value)} placeholder="영상 위에 보일 한 줄 (선택)" />
        <div className="seg small" role="group" aria-label="자막 위치">
          {POS.map((p) => (
            <button key={p.id} type="button" className={pos === p.id ? 'on' : ''} aria-pressed={pos === p.id} onClick={() => setPos(p.id)}>
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <label className="field">
        <span>제목</span>
        <input value={title} maxLength={30} onChange={(ev) => setTitle(ev.target.value)} placeholder="예: 주말 한강 산책" />
        <small className="muted right">{title.length}/30</small>
      </label>

      <div className="field">
        <span>카테고리</span>
        <div className="chips-wrap">
          {INTERESTS.map((i) => (
            <Chip key={i} interest={i} active={interest === i} onClick={() => setInterest(i)} />
          ))}
        </div>
      </div>

      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      <button className="btn primary wide" onClick={submit} disabled={saving || duration == null}>
        {saving ? '저장 중…' : submitLabel}
      </button>
    </div>
  )
}

const round = (n: number) => Math.round(n * 10) / 10
