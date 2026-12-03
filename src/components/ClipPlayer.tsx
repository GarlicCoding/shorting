import { useEffect, useRef, useState } from 'react'
import type { Clip } from '../types'
import { getVideo } from '../lib/videoDb'
import { filterCss } from '../data/filters'
import { MotionScene } from './MotionScene'

/** Plays an uploaded video (from IndexedDB) or a generated scene, with its trim, filter and caption. */
export function ClipPlayer({ clip, active, muted = true, showCaption = true }: { clip: Clip; active: boolean; muted?: boolean; showCaption?: boolean }) {
  const [url, setUrl] = useState<string | null>(null)
  const [missing, setMissing] = useState(false)
  const video = useRef<HTMLVideoElement>(null)
  const [start, end] = clip.trim ?? [0, Infinity]

  useEffect(() => {
    if (!clip.videoKey) return
    let u: string | null = null
    let alive = true
    getVideo(clip.videoKey)
      .then((blob) => {
        if (!alive) return
        if (!blob) return setMissing(true)
        u = URL.createObjectURL(blob)
        setUrl(u)
      })
      .catch(() => alive && setMissing(true))
    return () => {
      alive = false
      if (u) URL.revokeObjectURL(u)
    }
  }, [clip.videoKey])

  useEffect(() => {
    const v = video.current
    if (!v) return
    if (active) {
      if (v.currentTime < start || v.currentTime >= end) v.currentTime = start
      v.play().catch(() => {})
    } else v.pause()
  }, [active, url, start, end])

  const style = { filter: filterCss(clip.filter) }
  const caption = showCaption && clip.caption ? <span className={`caption ${clip.captionPos ?? 'bottom'}`}>{clip.caption}</span> : null

  if (!clip.videoKey || missing)
    return (
      <>
        <div className="media" style={style}>
          <MotionScene seed={clip.id} interest={clip.interest} active={active} />
        </div>
        {caption}
      </>
    )
  if (!url) return <div className="media loading" />
  return (
    <>
      <video
        ref={video}
        className="media"
        style={style}
        src={url}
        playsInline
        muted={muted}
        preload="metadata"
        onLoadedMetadata={(e) => {
          if (!active) e.currentTarget.currentTime = start + 0.05
        }}
        onTimeUpdate={(e) => {
          const v = e.currentTarget
          if (v.currentTime >= end - 0.05) v.currentTime = start
        }}
        onEnded={(e) => {
          e.currentTarget.currentTime = start
          if (active) e.currentTarget.play().catch(() => {})
        }}
      />
      {caption}
    </>
  )
}
