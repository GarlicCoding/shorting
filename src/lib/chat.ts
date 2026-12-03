import type { Profile } from '../types'
import { sharedInterests } from './match'

// Things worth a second look before sending to someone you just met.
export const RISKY = [
  { re: /01[016789][-\s.]?\d{3,4}[-\s.]?\d{4}/, why: '전화번호' },
  { re: /계좌|송금|입금|이체|빌려|대출/, why: '돈 이야기' },
  { re: /투자|코인|비트코인|주식\s*리딩|수익\s*보장/, why: '투자 권유' },
  { re: /카톡\s*아이디|카카오톡\s*아이디|오픈\s*채팅|텔레그램|라인\s*아이디/, why: '다른 메신저로 옮기기' },
  { re: /\d{6}[-\s]?[1-4]\d{6}/, why: '주민등록번호' },
]


/** Returns why a message deserves a second look, or null. */
export const riskOf = (text: string) => RISKY.find((r) => r.re.test(text))?.why ?? null

/** Conversation starters from their question cards and the interests you share. */
export function icebreakers(p: Profile, me: Profile): string[] {
  const out: string[] = []
  const prompt = p.prompts?.[0]
  if (prompt) out.push(`"${prompt.q}" 답 보고 웃었어요 ㅎㅎ ${prompt.a.length > 18 ? '저도 비슷해요!' : `${prompt.a} 좋네요!`}`)
  const shared = sharedInterests(me, p)[0]
  out.push(shared ? `저도 ${shared} 좋아해요! 요즘은 어떤 걸 즐기세요?` : `${p.interests[0]} 좋아하신다니 궁금해요. 어떻게 시작하셨어요?`)
  out.push('영상 분위기가 너무 좋아요. 어디서 찍은 거예요?')
  return out
}
