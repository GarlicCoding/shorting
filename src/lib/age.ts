/** Full (international) age from a YYYY-MM-DD birthday. */
export function ageOf(birthday: string, now = new Date()): number {
  const [y, m, d] = birthday.split('-').map(Number)
  let age = now.getFullYear() - y
  if (now.getMonth() + 1 < m || (now.getMonth() + 1 === m && now.getDate() < d)) age--
  return age
}

export function timeAgo(t: number, now = Date.now()): string {
  const s = Math.max(0, Math.floor((now - t) / 1000))
  if (s < 60) return '방금 전'
  if (s < 3600) return `${Math.floor(s / 60)}분 전`
  if (s < 86400) return `${Math.floor(s / 3600)}시간 전`
  if (s < 86400 * 30) return `${Math.floor(s / 86400)}일 전`
  return new Date(t).toLocaleDateString('ko-KR')
}
