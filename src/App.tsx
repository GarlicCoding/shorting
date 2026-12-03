import { Suspense, lazy, useEffect, useRef } from 'react'
import { BottomNav, Toast, useNow } from './components/ui'
import { useRoute } from './router'
import { receivedLikes, useApp } from './store'
import { Feed } from './pages/Feed'
import type { MatchTab } from './pages/Match'
import { NotFound } from './pages/NotFound'
import { EditProfile, Start } from './pages/Start'

// Screens other than the feed and onboarding load on first visit, keeping startup small.
const Alarm = lazy(() => import('./pages/Alarm').then((m) => ({ default: m.Alarm })))
const ChatRoom = lazy(() => import('./pages/Chat').then((m) => ({ default: m.ChatRoom })))
const Explore = lazy(() => import('./pages/Explore').then((m) => ({ default: m.Explore })))
const Match = lazy(() => import('./pages/Match').then((m) => ({ default: m.Match })))
const Me = lazy(() => import('./pages/Me').then((m) => ({ default: m.Me })))
const ProfilePage = lazy(() => import('./pages/ProfilePage').then((m) => ({ default: m.ProfilePage })))
const Upload = lazy(() => import('./pages/Upload').then((m) => ({ default: m.Upload })))
const EditClip = lazy(() => import('./pages/Upload').then((m) => ({ default: m.EditClip })))
const Watch = lazy(() => import('./pages/Watch').then((m) => ({ default: m.Watch })))

const MATCH_TABS = ['received', 'sent', 'chat'] as const

export default function App() {
  const [first = '', second] = useRoute()
  const { me, introSeen } = useApp()
  useTheme()
  useLikeArrivals()

  let screen: React.ReactNode
  let nav = true
  if ((!introSeen && !me && first === '') || first === 'start') {
    screen = <Start key={second ?? 'start'} done={second === 'done'} />
    nav = false
  } else if (first === '') screen = <Feed />
  else if (first === 'explore') screen = <Explore />
  else if (first === 'match') screen = <Match tab={MATCH_TABS.find((t) => t === second) as MatchTab | undefined} />
  else if (first === 'liked') screen = <Match tab="sent" />
  else if (first === 'me') screen = <Me />
  else if (first === 'edit') screen = <EditProfile section={second} />
  else if (first === 'upload' && second) screen = <EditClip id={second} />
  else if (first === 'upload') {
    screen = <Upload />
    nav = false
  } else if (first === 'alarm') {
    screen = <Alarm />
    nav = false
  } else if (first === 'chat' && second) {
    screen = <ChatRoom id={second} />
    nav = false
  } else if (first === 'chat') screen = <Match tab="chat" />
  else if (first === 'u' && second) screen = <ProfilePage id={second} />
  else if (first === 'watch' && second) {
    screen = <Watch id={second} />
    nav = false
  } else screen = <NotFound />

  return (
    <div className="phone">
      <main className="screen">
        <div className="route" key={`${first}/${first === 'match' ? '' : (second ?? '')}`}>
          <Suspense fallback={<div className="route-loading" aria-label="불러오는 중" />}>{screen}</Suspense>
        </div>
      </main>
      {nav && <BottomNav />}
      <Toast />
    </div>
  )
}

/** Applies light/dark from the setting (or the system) to the whole page. */
function useTheme() {
  const theme = useApp((s) => s.theme)
  useEffect(() => {
    const mq = matchMedia('(prefers-color-scheme: dark)')
    const apply = () => {
      const dark = theme === 'dark' || (theme === 'system' && mq.matches)
      document.documentElement.dataset.theme = dark ? 'dark' : 'light'
      document.querySelector('meta[name=theme-color]')?.setAttribute('content', dark ? '#15151b' : '#ff5a7a')
    }
    apply()
    mq.addEventListener('change', apply)
    return () => mq.removeEventListener('change', apply)
  }, [theme])
}

/** A gentle toast when a new "likes you" arrives while the app is open. */
function useLikeArrivals() {
  const s = useApp()
  const now = useNow(10000)
  const count = receivedLikes(s, now).length
  const prev = useRef(count)
  useEffect(() => {
    if (count > prev.current) s.showToast('💗 누군가 회원님을 좋아해요! 매칭 탭을 확인해 보세요')
    prev.current = count
  }, [count]) // eslint-disable-line react-hooks/exhaustive-deps
}
