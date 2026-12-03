import type { Clip, Message, Profile } from '../types'
import { ME, useApp } from '../store'

const MIN = 60_000

/** Fills the app with a ready-made (fictional) account so visitors can try every screen at once. */
export function startDemo() {
  const now = Date.now()
  const me: Profile = {
    id: ME,
    nickname: '체험하는곰',
    birthday: '1996-09-09',
    gender: 'MALE',
    city: '서울특별시',
    district: '마포구',
    interests: ['음악', '여행', '요리'],
    bio: '주말엔 새로운 동네 맛집을 찾아다녀요. 기타는 아직 초보!',
    prompts: [
      { q: '완벽한 주말은', a: '늦잠 자고 동네 빵집 투어' },
      { q: '함께 해 보고 싶은 것', a: '페스티벌 가서 하루 종일 음악 듣기' },
    ],
  }
  const myClips: Clip[] = [
    { id: 'demo-1', ownerId: ME, title: '망원동 빵집 투어', interest: '요리', createdAt: now - 50 * MIN, caption: '오늘의 최애 빵 🥐', captionPos: 'top', filter: 'warm' },
    { id: 'demo-2', ownerId: ME, title: '기타 연습 3일차', interest: '음악', createdAt: now - 26 * 60 * MIN, caption: '아직 코드 세 개…', captionPos: 'bottom' },
  ]
  const t = (m: number) => now - m * MIN
  const chats: Record<string, Message[]> = {
    s2: [
      { from: 'them', text: '안녕하세요 체험하는곰님! 기타 치신다면서요 😊', at: t(40) },
      { from: 'me', text: '안녕하세요! 이제 막 시작했어요 ㅎㅎ 연습곡 영상 잘 봤어요', at: t(38) },
      { from: 'them', text: '처음엔 손가락 아프죠? 저도 그랬어요 ㅋㅋ', at: t(36), reaction: '😂' },
      { from: 'me', text: '맞아요 ㅠㅠ 추천해 주실 쉬운 곡 있어요?', at: t(35) },
      { from: 'them', text: '다음에 같이 연습해요! 쉬운 곡 몇 개 알려 드릴게요 🎸', at: t(3) },
    ],
    s4: [{ from: 'them', text: '안녕하세요! 여행 좋아하신다니 반가워요. 요즘 가 보고 싶은 곳 있어요?', at: t(12) }],
  }
  useApp.setState({
    me,
    meCreatedAt: now - 2 * 60 * MIN,
    myClips,
    hearts: ['s2', 's4', 's10'],
    matchedAt: { s2: t(41), s4: t(13) },
    chats,
    lastRead: { s2: t(10), s4: 0 },
    alarmSeenAt: t(30),
    introSeen: true,
    safetySeen: true,
    demo: true,
  })
}
