import type { Interest, Profile } from '../types'

// Canned replies so the demo chat feels alive. Sample people are fictional.
const BY_INTEREST: Record<Interest, string[]> = {
  여행: ['요즘 가 보고 싶은 여행지 있어요?', '저는 바다 보이는 곳이면 다 좋아요 🌊', '다음 연휴엔 어디 갈지 고민 중이에요!'],
  스포츠: ['운동 자주 하세요? 💪', '같이 러닝 한번 해요!', '주말엔 보통 운동하고 브런치 먹어요 ㅎㅎ'],
  쇼핑: ['요즘 꽂힌 브랜드 있어요?', '빈티지샵 구경하는 거 좋아해요 🛍️', '구경만 해도 재밌지 않아요? ㅋㅋ'],
  음악: ['요즘 뭐 들어요? 🎧', '공연 보러 가는 거 좋아하세요?', '플레이리스트 공유해요!'],
  게임: ['요즘 하는 게임 있어요? 🎮', '보드게임 카페 가 보셨어요?', '레트로 게임 좋아하시면 말 잘 통할 것 같아요 ㅋㅋ'],
  독서: ['최근에 읽은 책 추천해 주세요 📚', '동네 책방 다니는 거 좋아해요', '소설 좋아하세요, 에세이 좋아하세요?'],
  요리: ['요리 잘하세요? 🍳', '제일 자신 있는 메뉴가 뭐예요?', '맛집 탐방도 좋아해요!'],
  영화: ['최근에 본 영화 뭐예요? 🎬', '영화관 팝콘은 단짠이죠', '인생 영화 하나만 알려 주세요!'],
  반려동물: ['동물 좋아하세요? 🐾', '사진 보여 드릴까요? 엄청 귀여워요 ㅎㅎ', '애견 동반 카페 같이 가요!'],
}

const GENERIC = ['오 좋네요 😊', 'ㅋㅋㅋ 공감해요', '맞아요! 저도 그렇게 생각해요', '대화가 잘 통하는 것 같아요 ㅎㅎ', '주말엔 보통 뭐 하세요?']

export function greeting(p: Profile, myNickname: string) {
  return `안녕하세요 ${myNickname}님! 영상 잘 봤어요 😊 ${p.bio.split('.')[0]}.`
}

export function replyFor(p: Profile, turn: number) {
  const pool = [...p.interests.flatMap((i) => BY_INTEREST[i]), ...GENERIC]
  return pool[(turn * 7 + p.id.length) % pool.length]
}
