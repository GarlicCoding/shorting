import { go } from '../router'

export function NotFound() {
  return (
    <div className="empty">
      <div className="empty-emoji">🫥</div>
      <p>찾는 화면이 없어요.</p>
      <button className="btn primary" onClick={() => go('/')}>
        홈으로
      </button>
    </div>
  )
}
