import type { Clip } from '../types'
import { ClipPlayer } from './ClipPlayer'
import { go } from '../router'

export function ClipGrid({ clips, actions }: { clips: Clip[]; actions?: (c: Clip) => React.ReactNode }) {
  return (
    <ul className="grid">
      {clips.map((c) => (
        <li key={c.id}>
          <button className="thumb" onClick={() => go(`/watch/${c.id}`)} aria-label={`${c.title} 보기`}>
            <ClipPlayer clip={c} active={false} />
            <span className="thumb-title">{c.title}</span>
          </button>
          {actions && <div className="thumb-actions">{actions(c)}</div>}
        </li>
      ))}
    </ul>
  )
}
