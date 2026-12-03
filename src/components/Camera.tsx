import { useEffect, useRef, useState } from 'react'
import { pickRecorderType } from '../lib/media'

const LIMITS = [15, 30, 60] as const

type Props = { onRecorded: (blob: Blob, seconds: number) => void; onPickFile: (f: File) => void; onClose: () => void }

export function Camera({ onRecorded, onPickFile, onClose }: Props) {
  const preview = useRef<HTMLVideoElement>(null)
  const stream = useRef<MediaStream | null>(null)
  const recorder = useRef<MediaRecorder | null>(null)
  const [facing, setFacing] = useState<'user' | 'environment'>('user')
  const [error, setError] = useState('')
  const [ready, setReady] = useState(false)
  const [limit, setLimit] = useState<(typeof LIMITS)[number]>(30)
  const [useTimer, setUseTimer] = useState(false)
  const [countdown, setCountdown] = useState(0)
  const [elapsed, setElapsed] = useState(0)
  const [recording, setRecording] = useState(false)

  useEffect(() => {
    let cancelled = false
    setReady(false)
    setError('')
    const start = async () => {
      if (!navigator.mediaDevices?.getUserMedia) {
        setError('이 브라우저나 주소(https가 아닌 곳)에서는 카메라를 쓸 수 없어요. 앨범에서 영상을 골라 주세요.')
        return
      }
      const video = { facingMode: facing, width: { ideal: 720 }, height: { ideal: 1280 } }
      let s: MediaStream
      try {
        s = await navigator.mediaDevices.getUserMedia({ video, audio: true })
      } catch (e) {
        const name = (e as DOMException).name
        if (name === 'NotAllowedError' || name === 'SecurityError') {
          setError('카메라·마이크 권한이 꺼져 있어요. 브라우저 주소창의 권한 설정에서 허용한 뒤 다시 열어 주세요.')
          return
        }
        try {
          s = await navigator.mediaDevices.getUserMedia({ video, audio: false })
        } catch {
          setError('카메라를 찾지 못했어요. 앨범에서 영상을 골라 주세요.')
          return
        }
      }
      if (cancelled) return s.getTracks().forEach((t) => t.stop())
      stream.current = s
      if (preview.current) {
        preview.current.srcObject = s
        await preview.current.play().catch(() => {})
      }
      setReady(true)
    }
    start()
    return () => {
      cancelled = true
      stream.current?.getTracks().forEach((t) => t.stop())
      stream.current = null
    }
  }, [facing])

  // Recording clock; stops itself at the chosen limit.
  useEffect(() => {
    if (!recording) return
    const t0 = performance.now()
    const id = setInterval(() => {
      const s = (performance.now() - t0) / 1000
      setElapsed(s)
      if (s >= limit) stop()
    }, 100)
    return () => clearInterval(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [recording, limit])

  // 3-second countdown before recording
  useEffect(() => {
    if (countdown <= 0) return
    const id = setTimeout(() => (countdown === 1 ? (setCountdown(0), begin()) : setCountdown(countdown - 1)), 1000)
    return () => clearTimeout(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [countdown])

  const begin = () => {
    const s = stream.current
    if (!s) return
    const type = pickRecorderType()
    let rec: MediaRecorder
    try {
      rec = new MediaRecorder(s, type ? { mimeType: type, videoBitsPerSecond: 2_500_000 } : undefined)
    } catch {
      setError('이 브라우저는 녹화를 지원하지 않아요. 앨범에서 영상을 골라 주세요.')
      return
    }
    const chunks: Blob[] = []
    const t0 = performance.now()
    rec.ondataavailable = (e) => e.data.size && chunks.push(e.data)
    rec.onstop = () => {
      const secs = (performance.now() - t0) / 1000
      setRecording(false)
      if (secs < 1) return setError('너무 짧아요. 1초 이상 찍어 주세요.')
      onRecorded(new Blob(chunks, { type: (rec.mimeType || type || 'video/webm').split(';')[0] }), Math.min(secs, limit))
    }
    recorder.current = rec
    rec.start(250)
    setElapsed(0)
    setError('')
    setRecording(true)
  }

  const stop = () => {
    if (recorder.current?.state === 'recording') recorder.current.stop()
  }

  const press = () => {
    if (recording) return stop()
    if (countdown) return setCountdown(0)
    if (useTimer) setCountdown(3)
    else begin()
  }

  const pct = Math.min(1, elapsed / limit)

  return (
    <div className="camera">
      <video ref={preview} className={`media${facing === 'user' ? ' mirror' : ''}`} muted playsInline />
      {!ready && !error && <p className="camera-msg">카메라를 켜는 중…</p>}
      {error && (
        <div className="camera-msg error-box" role="alert">
          {error}
        </div>
      )}
      {countdown > 0 && (
        <div className="countdown" aria-live="assertive">
          {countdown}
        </div>
      )}

      <div className="camera-top">
        <button className="icon-btn light" onClick={onClose} aria-label="닫기">
          ✕
        </button>
        {recording ? (
          <span className="rec-time" aria-live="off">
            ● {Math.floor(elapsed)}초 / {limit}초
          </span>
        ) : (
          <div className="seg small dark" role="group" aria-label="최대 길이">
            {LIMITS.map((l) => (
              <button key={l} className={limit === l ? 'on' : ''} aria-pressed={limit === l} onClick={() => setLimit(l)}>
                {l}초
              </button>
            ))}
          </div>
        )}
        <span className="camera-tools">
          <button className={`icon-btn light${useTimer ? ' on' : ''}`} onClick={() => setUseTimer(!useTimer)} aria-pressed={useTimer} aria-label="3초 타이머" disabled={recording}>
            ⏱
          </button>
          <button className="icon-btn light" onClick={() => setFacing(facing === 'user' ? 'environment' : 'user')} aria-label="카메라 전환" disabled={recording}>
            🔄
          </button>
        </span>
      </div>

      <div className="camera-bottom">
        <label className={`album${recording ? ' hidden' : ''}`}>
          <span aria-hidden="true">🖼️</span>
          앨범
          <input type="file" accept="video/*" onChange={(e) => e.target.files?.[0] && onPickFile(e.target.files[0])} />
        </label>
        <button
          className={`rec-btn${recording ? ' on' : ''}`}
          style={{ ['--p' as string]: `${pct * 360}deg` }}
          onClick={press}
          disabled={!ready}
          aria-label={recording ? '녹화 멈추기' : countdown ? '타이머 취소' : '녹화 시작'}
        >
          <span />
        </button>
        <span className="album-spacer" />
      </div>
    </div>
  )
}
