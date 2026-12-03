import { useApp } from '../store'
import { clearVideos, getVideo, putVideo, videoKeys } from './videoDb'

// Everything lives in this browser, so a backup file is the only way to move it.
const APP = 'shorting'
const PERSISTED = ['me', 'meCreatedAt', 'myClips', 'hearts', 'matchedAt', 'blocked', 'reports', 'chats', 'lastRead', 'alarmSeenAt', 'prefs', 'theme', 'safetySeen', 'introSeen', 'demo'] as const

const toDataUrl = (b: Blob) =>
  new Promise<string>((res, rej) => {
    const r = new FileReader()
    r.onload = () => res(r.result as string)
    r.onerror = () => rej(r.error)
    r.readAsDataURL(b)
  })

export async function exportBackup(withVideos: boolean) {
  const s = useApp.getState()
  const state = Object.fromEntries(PERSISTED.map((k) => [k, s[k]]))
  const videos: Record<string, string> = {}
  if (withVideos)
    for (const key of await videoKeys()) {
      const b = await getVideo(String(key))
      if (b) videos[String(key)] = await toDataUrl(b)
    }
  const file = new Blob([JSON.stringify({ app: APP, format: 1, exportedAt: new Date().toISOString(), state, videos })], { type: 'application/json' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(file)
  a.download = `shorting-backup-${new Date().toISOString().slice(0, 10)}.json`
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}

// FileReader works in older Safari too (Blob.text() needs iOS 14+).
const readText = (f: Blob) =>
  new Promise<string>((res, rej) => {
    const r = new FileReader()
    r.onload = () => res(r.result as string)
    r.onerror = () => rej(r.error)
    r.readAsText(f)
  })

export async function readBackup(file: File) {
  const data = JSON.parse(await readText(file))
  if (data?.app !== APP || data.format !== 1 || typeof data.state !== 'object') throw new Error('숏팅 백업 파일이 아니에요.')
  const st = data.state
  if (st.me !== null && (typeof st.me?.nickname !== 'string' || !Array.isArray(st.me?.interests))) throw new Error('백업 파일의 프로필이 망가져 있어요.')
  if (!Array.isArray(st.myClips) || !Array.isArray(st.hearts)) throw new Error('백업 파일 내용이 올바르지 않아요.')
  return data as { exportedAt: string; state: Record<string, unknown>; videos: Record<string, string> }
}

export async function restoreBackup(data: Awaited<ReturnType<typeof readBackup>>) {
  await clearVideos()
  for (const [key, url] of Object.entries(data.videos ?? {})) {
    if (typeof url !== 'string' || !url.startsWith('data:')) continue
    await putVideo(key, await (await fetch(url)).blob())
  }
  const picked = Object.fromEntries(PERSISTED.filter((k) => k in data.state).map((k) => [k, data.state[k]]))
  useApp.setState({ ...picked, photoVersion: useApp.getState().photoVersion + 1 })
}
