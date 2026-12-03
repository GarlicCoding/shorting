import { useEffect, useState } from 'react'

// Hash routing so the static build works on GitHub Pages without server rewrites.
export function useRoute(): string[] {
  const read = () => (location.hash.replace(/^#\/?/, '') || '').split('/').filter(Boolean).map(decodeURIComponent)
  const [parts, setParts] = useState(read)
  useEffect(() => {
    const on = () => setParts(read())
    addEventListener('hashchange', on)
    return () => removeEventListener('hashchange', on)
  }, [])
  return parts
}

export function go(path: string) {
  location.hash = path.startsWith('/') ? path : `/${path}`
}

export function back(fallback = '/') {
  if (history.length > 1) history.back()
  else go(fallback)
}
