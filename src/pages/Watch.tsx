import { FeedCard } from './Feed'
import { back } from '../router'
import { allClips, useApp } from '../store'
import { NotFound } from './NotFound'

export function Watch({ id }: { id: string }) {
  const myClips = useApp((s) => s.myClips)
  const clip = allClips(myClips).find((c) => c.id === id)
  if (!clip) return <NotFound />
  return (
    <div className="watch">
      <button className="icon-btn floating" onClick={() => back()} aria-label="뒤로">
        ‹
      </button>
      <FeedCard clip={clip} active />
    </div>
  )
}
