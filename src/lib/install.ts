// Captures the browser's "install app" prompt so a button can show it later.
type BIPEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }> }

let deferred: BIPEvent | null = null
const listeners = new Set<() => void>()

addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault()
  deferred = e as BIPEvent
  listeners.forEach((f) => f())
})
addEventListener('appinstalled', () => {
  deferred = null
  listeners.forEach((f) => f())
})

export const canPromptInstall = () => !!deferred
export const isStandalone = () => matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true
export const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent)
export const onInstallChange = (f: () => void) => (listeners.add(f), () => void listeners.delete(f))

export async function promptInstall() {
  if (!deferred) return false
  await deferred.prompt()
  const { outcome } = await deferred.userChoice
  deferred = null
  listeners.forEach((f) => f())
  return outcome === 'accepted'
}
