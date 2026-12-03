/** Reads a video's length. Recorded WebM often reports Infinity until seeked to the end. */
export function videoDuration(src: string): Promise<number> {
  return new Promise((resolve) => {
    const v = document.createElement('video')
    v.preload = 'metadata'
    v.muted = true
    let done = false
    const finish = (d: number) => {
      if (done) return
      done = true
      v.removeAttribute('src')
      v.load()
      resolve(d)
    }
    v.onloadedmetadata = () => {
      if (Number.isFinite(v.duration)) return finish(v.duration)
      v.ontimeupdate = () => {
        v.ontimeupdate = null
        finish(Number.isFinite(v.duration) ? v.duration : NaN)
      }
      v.currentTime = 1e101
    }
    v.onerror = () => finish(NaN)
    setTimeout(() => finish(NaN), 8000)
    v.src = src
  })
}

export function pickRecorderType(): string {
  const types = ['video/mp4;codecs=avc1,mp4a', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm']
  return types.find((t) => typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported(t)) ?? ''
}

export const fmtSec = (s: number) => `${Math.floor(s / 60)}:${(Math.floor(s) % 60).toString().padStart(2, '0')}.${Math.floor((s % 1) * 10)}`
