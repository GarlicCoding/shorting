import { useEffect, useState } from 'react'
import { Avatar, NeedProfile, TopBar, useNow } from '../components/ui'
import { buildAlarms } from '../lib/alarms'
import { timeAgo } from '../lib/age'
import { back, go } from '../router'
import { useApp } from '../store'

const ICON = { like: '💗', match: '💞', message: '💬', welcome: '👋' }

export function Alarm() {
  const s = useApp()
  const now = useNow()
  // Remember what was new when the screen opened, then mark everything seen.
  const [seenBefore] = useState(s.alarmSeenAt)
  useEffect(() => s.markAlarmsSeen(), [now]) // eslint-disable-line react-hooks/exhaustive-deps

  if (!s.me)
    return (
      <div className="page">
        <TopBar title="알림" onBack={() => back('/')} />
        <NeedProfile what="알림" />
      </div>
    )

  const list = buildAlarms(s, now)
  return (
    <div className="page">
      <TopBar title="알림" onBack={() => back('/')} />
      <div className="scroll">
        {list.length === 0 ? (
          <div className="empty">
            <div className="empty-emoji">🔔</div>
            <p>아직 알림이 없어요.</p>
          </div>
        ) : (
          <ul className="rows">
            {list.map((a) => (
              <li key={a.key} className={`row alarm${a.at > seenBefore ? ' new' : ''}`}>
                <button className="row-main" onClick={() => go(a.to)}>
                  {a.profile ? <Avatar profile={a.profile} size={44} /> : <span className="alarm-icon">{ICON[a.type]}</span>}
                  <span className="row-text">
                    <span className="small">
                      {a.profile && <span aria-hidden="true">{ICON[a.type]} </span>}
                      {a.text}
                    </span>
                    <span className="muted small">{timeAgo(a.at, now)}</span>
                  </span>
                  {a.at > seenBefore && <span className="new-dot" aria-label="새 알림" />}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
