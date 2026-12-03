import type { Clip, Profile } from '../types'
import { SAMPLE_PROMPTS } from './prompts'

// All sample people below are fictional. Videos are generated on the fly (see MotionScene).
const RAW_PROFILES: Profile[] = [
  { id: 's1', nickname: '바다산책', birthday: '1996-03-14', gender: 'FEMALE', city: '부산광역시', district: '해운대구', interests: ['여행', '요리'], bio: '주말엔 바다 보면서 걷는 걸 좋아해요. 맛집 리스트 공유해요!', likesBack: true },
  { id: 's2', nickname: '기타치는곰', birthday: '1994-11-02', gender: 'MALE', city: '서울특별시', district: '마포구', interests: ['음악', '영화'], bio: '퇴근 후엔 기타 연습, 금요일엔 영화관.', likesBack: true },
  { id: 's3', nickname: '책방고양이', birthday: '1998-07-21', gender: 'FEMALE', city: '서울특별시', district: '종로구', interests: ['독서', '반려동물'], bio: '고양이 두 마리랑 살아요. 동네 독립서점 탐방 같이 해요.', likesBack: false },
  { id: 's4', nickname: '새벽러너', birthday: '1993-01-09', gender: 'MALE', city: '경기도', district: '성남시', interests: ['스포츠', '여행'], bio: '매일 아침 5km. 마라톤 대회 같이 나가실 분!', likesBack: true },
  { id: 's5', nickname: '파스타장인', birthday: '1997-05-30', gender: 'FEMALE', city: '서울특별시', district: '성동구', interests: ['요리', '쇼핑'], bio: '집에서 파스타 만드는 게 취미예요. 소스는 직접!', likesBack: false },
  { id: 's6', nickname: '레트로게이머', birthday: '1995-09-17', gender: 'MALE', city: '대전광역시', district: '유성구', interests: ['게임', '음악'], bio: '오락실 게임 좋아해요. 보드게임 카페도 환영.', likesBack: true },
  { id: 's7', nickname: '산책하는댕댕', birthday: '1999-12-03', gender: 'FEMALE', city: '경기도', district: '수원시', interests: ['반려동물', '여행'], bio: '강아지랑 갈 수 있는 카페 찾는 중이에요 🐾', likesBack: true },
  { id: 's8', nickname: '필름카메라', birthday: '1992-04-25', gender: 'MALE', city: '서울특별시', district: '용산구', interests: ['영화', '여행'], bio: '필름으로 여행 사진 찍어요. 인화하는 날이 제일 설레요.', likesBack: false },
  { id: 's9', nickname: '주말클라이머', birthday: '1996-08-08', gender: 'FEMALE', city: '인천광역시', district: '연수구', interests: ['스포츠', '음악'], bio: '실내 클라이밍 2년차. 끝나고 맥주 한 잔!', likesBack: true },
  { id: 's10', nickname: '빈티지수집가', birthday: '1997-02-11', gender: 'MALE', city: '서울특별시', district: '강남구', interests: ['쇼핑', '독서'], bio: '빈티지샵 투어 좋아해요. 오래된 책 냄새도요.', likesBack: false },
  { id: 's11', nickname: '제주한달살기', birthday: '1994-06-19', gender: 'FEMALE', city: '제주특별자치도', district: '제주시', interests: ['여행', '독서'], bio: '제주에서 일하면서 지내는 중. 오름 추천 받아요.', likesBack: true },
  { id: 's12', nickname: '홈쿡아빠곰', birthday: '1991-10-27', gender: 'MALE', city: '광주광역시', district: '서구', interests: ['요리', '반려동물'], bio: '요리하는 게 힐링이에요. 고양이 집사입니다.', likesBack: true },
]

export const SAMPLE_PROFILES: Profile[] = RAW_PROFILES.map((p) => ({ ...p, prompts: SAMPLE_PROMPTS[p.id] ?? [] }))

const T0 = Date.UTC(2026, 10, 1)
const day = 86_400_000

export const SAMPLE_CLIPS: Clip[] = [
  { id: 'c1', ownerId: 's1', title: '해운대 아침 산책', interest: '여행', createdAt: T0 + 30 * day, caption: '오늘도 바다 보러 왔어요 🌊', captionPos: 'top' },
  { id: 'c2', ownerId: 's2', title: '오늘의 연습곡 🎸', interest: '음악', createdAt: T0 + 29 * day, filter: 'warm' },
  { id: 'c3', ownerId: 's3', title: '고양이랑 책 읽는 오후', interest: '반려동물', createdAt: T0 + 28 * day },
  { id: 'c4', ownerId: 's4', title: '한강 새벽 5km', interest: '스포츠', createdAt: T0 + 27 * day },
  { id: 'c5', ownerId: 's5', title: '토마토 파스타 만들기', interest: '요리', createdAt: T0 + 26 * day, caption: '소스는 직접 만들어요!', captionPos: 'bottom' },
  { id: 'c6', ownerId: 's6', title: '최애 레트로 게임', interest: '게임', createdAt: T0 + 25 * day },
  { id: 'c7', ownerId: 's7', title: '애견 카페 다녀왔어요', interest: '반려동물', createdAt: T0 + 24 * day },
  { id: 'c8', ownerId: 's8', title: '이번 달 본 영화 3편', interest: '영화', createdAt: T0 + 23 * day, filter: 'vintage', caption: '필름 감성 🎞️', captionPos: 'middle' },
  { id: 'c9', ownerId: 's9', title: '클라이밍 완등!', interest: '스포츠', createdAt: T0 + 22 * day },
  { id: 'c10', ownerId: 's10', title: '빈티지샵 하울', interest: '쇼핑', createdAt: T0 + 21 * day },
  { id: 'c11', ownerId: 's11', title: '오름에서 본 노을', interest: '여행', createdAt: T0 + 20 * day, filter: 'warm', caption: '제주 노을 맛집', captionPos: 'top' },
  { id: 'c12', ownerId: 's12', title: '고양이 간식 만들기', interest: '요리', createdAt: T0 + 19 * day },
  { id: 'c13', ownerId: 's1', title: '부산 국밥 투어', interest: '요리', createdAt: T0 + 18 * day },
  { id: 'c14', ownerId: 's2', title: '요즘 꽂힌 영화 OST', interest: '영화', createdAt: T0 + 17 * day },
  { id: 'c15', ownerId: 's11', title: '제주 북카페 추천', interest: '독서', createdAt: T0 + 16 * day },
  { id: 'c16', ownerId: 's6', title: '플레이리스트 공유', interest: '음악', createdAt: T0 + 15 * day },
]
