import { useEffect, useState } from 'react'
import { NeedProfile, TopBar } from '../components/ui'
import { Camera } from '../components/Camera'
import { Editor, type EditResult } from '../components/Editor'
import { getVideo, putVideo } from '../lib/videoDb'
import { back, go } from '../router'
import { ME, useApp } from '../store'
import { NotFound } from './NotFound'

const MAX_MB = 200

type Source = { blob: Blob; url: string; seconds?: number }

/** New clip: camera (or album) → editor → save. */
export function Upload() {
  const { me, addClip, showToast } = useApp()
  const [src, setSrc] = useState<Source | null>(null)
  const [saving, setSaving] = useState(false)
  const [pickError, setPickError] = useState('')

  useEffect(() => () => void (src && URL.revokeObjectURL(src.url)), [src])

  if (!me)
    return (
      <div className="page">
        <TopBar title="영상 올리기" />
        <NeedProfile what="영상 올리기" />
      </div>
    )

  const take = (blob: Blob, seconds?: number) => setSrc({ blob, url: URL.createObjectURL(blob), seconds })

  const pick = (f: File) => {
    setPickError('')
    if (!f.type.startsWith('video/')) return setPickError('영상 파일만 올릴 수 있어요.')
    if (f.size > MAX_MB * 1024 * 1024) return setPickError(`${MAX_MB}MB 이하 영상만 올릴 수 있어요.`)
    take(f)
  }

  const save = async (r: EditResult) => {
    if (!src) return
    setSaving(true)
    try {
      const id = `m${Date.now().toString(36)}`
      await putVideo(id, src.blob)
      addClip({ id, ownerId: ME, createdAt: Date.now(), videoKey: id, ...r, caption: r.caption || undefined })
      showToast('영상을 올렸어요 🎉')
      go('/me')
    } catch {
      showToast('저장하지 못했어요. 저장 공간이 부족하거나 시크릿 모드일 수 있어요')
    } finally {
      setSaving(false)
    }
  }

  if (!src)
    return (
      <div className="page camera-page">
        <Camera onRecorded={(b, s) => take(b, s)} onPickFile={pick} onClose={() => back('/')} />
        {pickError && (
          <p className="toast show" role="alert">
            {pickError}
          </p>
        )}
      </div>
    )

  return (
    <div className="page">
      <TopBar title="편집" onBack={() => setSrc(null)} />
      <Editor src={src.url} knownDuration={src.seconds} initial={{}} defaultInterest={me.interests[0] ?? '여행'} saving={saving} submitLabel="올리기" onSubmit={save} />
    </div>
  )
}

/** Edit an uploaded clip: same editor, the video file stays as it is. */
export function EditClip({ id }: { id: string }) {
  const { me, myClips, updateClip, showToast } = useApp()
  const clip = myClips.find((c) => c.id === id)
  const [url, setUrl] = useState<string | null>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    if (!clip?.videoKey) return
    let u: string | null = null
    getVideo(clip.videoKey)
      .then((b) => (b ? setUrl((u = URL.createObjectURL(b))) : setFailed(true)))
      .catch(() => setFailed(true))
    return () => void (u && URL.revokeObjectURL(u))
  }, [clip?.videoKey])

  if (!me || !clip) return <NotFound />

  return (
    <div className="page">
      <TopBar title="영상 수정" onBack={() => back('/me')} />
      {failed ? (
        <p className="error pad">영상 파일을 찾지 못했어요. 브라우저 데이터가 지워졌을 수 있어요.</p>
      ) : url ? (
        <Editor
          src={url}
          initial={clip}
          defaultInterest={clip.interest}
          saving={false}
          submitLabel="저장"
          onSubmit={(r) => {
            updateClip(clip.id, { ...r, caption: r.caption || undefined })
            showToast('수정했어요')
            back('/me')
          }}
        />
      ) : (
        <p className="muted pad">불러오는 중…</p>
      )}
    </div>
  )
}
