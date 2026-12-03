export type Gender = 'FEMALE' | 'MALE'

export const INTERESTS = ['여행', '스포츠', '쇼핑', '음악', '게임', '독서', '요리', '영화', '반려동물'] as const
export type Interest = (typeof INTERESTS)[number]

export interface Profile {
  id: string
  nickname: string
  /** YYYY-MM-DD */
  birthday: string
  gender: Gender
  city: string
  district: string
  interests: Interest[]
  bio: string
  /** Sample profiles only: this person already likes you. */
  likesBack?: boolean
  /** Short Q&A cards shown on the profile. */
  prompts?: Prompt[]
  /** Your own profile only: a photo is saved in IndexedDB. */
  hasPhoto?: boolean
}

export interface Prompt {
  q: string
  a: string
}

export type FilterId = 'none' | 'warm' | 'cool' | 'mono' | 'vivid' | 'vintage'
export type CaptionPos = 'top' | 'middle' | 'bottom'

export interface Clip {
  id: string
  ownerId: string
  title: string
  interest: Interest
  createdAt: number
  /** Key of an uploaded video in IndexedDB. Clips without one play a generated motion scene. */
  videoKey?: string
  /** Seconds [start, end] to play; the file itself is never re-encoded. */
  trim?: [number, number]
  caption?: string
  captionPos?: CaptionPos
  filter?: FilterId
}

export interface Message {
  from: 'me' | 'them'
  text: string
  at: number
  /** Emoji reaction you left on their message. */
  reaction?: string
}

export interface Prefs {
  ageMin: number
  ageMax: number
  gender: 'ALL' | Gender
  sameCity: boolean
}

export type Theme = 'system' | 'light' | 'dark'

export const REPORT_REASONS = ['부적절한 영상', '사칭·가짜 프로필', '스팸·광고', '불쾌한 메시지', '금전 요구', '기타'] as const
export type ReportReason = (typeof REPORT_REASONS)[number]

export interface Report {
  profileId: string
  reason: ReportReason
  detail: string
  at: number
}
