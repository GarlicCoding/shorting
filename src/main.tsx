import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import { startDemo } from './lib/demo'
import { useApp } from './store'
import './styles.css'
import './lib/install'

// ?demo=1 opens straight into the trial account (handy for shared links and screenshots).
if (new URLSearchParams(location.search).has('demo') && !useApp.getState().me) startDemo()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

// Offline + installable app. Only in the production build, so dev reloads stay fresh.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}))
}

// Warm up the other screens once the app is idle, so they open instantly and are cached for offline use.
const warm = () => ['Explore', 'Match', 'Me', 'Chat', 'ProfilePage', 'Upload', 'Alarm', 'Watch'].forEach((p) => import(`./pages/${p}.tsx`).catch(() => {}))
if ('requestIdleCallback' in window) requestIdleCallback(warm, { timeout: 4000 })
else setTimeout(warm, 2500)
