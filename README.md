# 숏팅 (Shorting) — 짧은 영상 소개팅 앱 데모

60초 이하의 짧은 영상으로 나를 소개하고, 마음에 드는 사람과 매칭되어 대화하는 **모바일 소개팅 앱 데모**입니다.
서버 없이 브라우저만으로 돌아가서 GitHub Pages 같은 정적 호스팅에 무료로 올릴 수 있고, 휴대폰 홈 화면에 앱처럼 설치할 수 있습니다.

> A mobile-first short-video dating app demo built with React + Vite. No backend: everything runs and is stored in the browser. Installable (PWA) and works offline.

**바로 둘러보기**: 주소 끝에 `?demo=1`을 붙이면 대화·매칭이 미리 채워진 체험 계정으로 시작합니다. 첫 화면의 "체험 계정으로 둘러보기" 버튼도 같은 일을 합니다.

| 피드 | 탐색 | 매칭 |
|:-:|:-:|:-:|
| <img src="docs/screen-feed.png" width="220" alt="피드"> | <img src="docs/screen-explore.png" width="220" alt="탐색"> | <img src="docs/screen-match.png" width="220" alt="매칭"> |
| **대화** | **프로필** | **마이** |
| <img src="docs/screen-chat.png" width="220" alt="대화"> | <img src="docs/screen-profile.png" width="220" alt="프로필"> | <img src="docs/screen-me.png" width="220" alt="마이"> |

## 기능

**영상**
- **앱 안에서 촬영**: 앞/뒤 카메라 전환, 15·30·60초 길이 제한, 3초 타이머. 앨범에서 고를 수도 있습니다
- **편집**: 구간 자르기(최대 60초), 필터 6종, 자막(위·가운데·아래). 원본 파일은 그대로 두고 재생할 때 적용합니다
- **피드**: 위아래로 넘기는 세로 영상. 보이는 영상만 재생하고, 근처 영상만 불러옵니다

**추천·탐색**
- **궁합 점수**: 관심사·지역·나이로 계산한 재미용 점수
- **추천 설정**: 나이 범위, 보고 싶은 성별, 같은 지역만
- **피드 탭**: 추천(궁합순, 한 사람씩 먼저) · 우리동네 · 최신, 관심사 필터
- **탐색**: 검색(닉네임·지역·관심사·영상 제목), 매일 바뀌는 오늘의 추천 3명, 나와 잘 맞는 사람, 관심사별 영상

**매칭**
- 하트 버튼이나 영상 두 번 탭으로 좋아요
- **매칭 탭**: 받은 좋아요(수락하면 바로 매칭) · 보낸 좋아요 · 대화
- **메시지**: 매칭된 사람과 대화, 안 읽은 수와 읽음 표시, 메시지에 이모지 반응 (데모에서는 예시 상대가 정해 둔 문장으로 자동 답장)
- **대화 주제 추천**: 첫 대화가 어려울 때 공통 관심사와 질문 카드로 말 걸 거리를 제안
- **알림**: 받은 좋아요·매칭·새 메시지 모아 보기. 가입 뒤 받은 좋아요가 시간차로 도착합니다

**안전**
- 신고(사유 선택·내용 작성, 차단 함께하기), 차단·차단 풀기
- 대화방 첫 화면의 안전 수칙 안내
- 전화번호·계좌·투자 권유·다른 메신저 이동 같은 내용을 보내기 전에 한 번 더 확인

**프로필**
- 프로필 사진(정사각형으로 잘라 작게 저장), 자기소개, 관심사
- **질문 카드**: "완벽한 주말은?" 같은 질문 10개 중 골라 답하기. 프로필에 카드로 보입니다
- 프로필 완성도와 다음에 할 일 안내

**그 밖에**
- **체험 계정**: 가입 없이 대화·매칭이 채워진 상태로 둘러보기 (`?demo=1`)
- **백업·복원**: 내 데이터(원하면 영상까지)를 JSON 파일로 내보내고 다시 불러오기
- 다크 모드(자동·밝게·어둡게)
- 앱 설치(PWA)와 오프라인 실행
- 휴대폰에서는 전체 화면, 데스크톱에서는 가운데 휴대폰 크기 카드
- 화면별로 나눠 불러오기(첫 화면이 빠르게 뜨고, 나머지는 쉬는 시간에 미리 받기)

## 데이터에 대해

- 예시 프로필 12명과 영상은 **모두 가상**입니다. 예시 영상은 파일이 아니라 코드(캔버스 애니메이션)로 그때그때 만들어집니다.
- 내 프로필·좋아요·메시지·신고·설정은 `localStorage`에, 올린 영상은 `IndexedDB`에 저장됩니다. **서버로 아무것도 보내지 않습니다.**
- 카메라는 https 주소나 localhost에서만 켜집니다.

## 실행

```bash
npm install
npm run dev      # 개발 서버
npm run build    # dist/ 에 정적 파일 생성
npm test         # 테스트 (vitest)
```

`main` 브랜치에 푸시하면 `.github/workflows/deploy.yml`이 테스트를 돌린 뒤 GitHub Pages에 자동 배포합니다.
(처음 한 번: 저장소 Settings → Pages → Source를 "GitHub Actions"로)

앱 아이콘을 바꾸려면 `scripts/make-icons.mjs`를 고친 뒤 `node scripts/make-icons.mjs`를 실행하세요.
배포 후 오프라인 캐시를 새로 받게 하려면 `public/sw.js`의 `VERSION`을 올리세요.

## 구조

```
src/
  App.tsx                화면 전환(해시 라우팅), 다크 모드, 좋아요 도착 알림
  store.ts               상태 (zustand + localStorage, 저장 형식 버전 관리)
  data/                  가상 예시 프로필·영상, 관심사·지역, 필터, 자동 답장 문장
  lib/
    match.ts             궁합 점수, 추천 설정 적용, 오늘의 추천
    alarms.ts            알림 목록 (상태에서 계산)
    media.ts             영상 길이 읽기, 녹화 형식 고르기
    videoDb.ts           업로드 영상 저장 (IndexedDB)
    install.ts           앱 설치 버튼
    demo.ts              체험 계정 데이터
    backup.ts            백업 내보내기·복원
    chat.ts              위험 메시지 확인, 대화 주제 추천
    photo.ts             프로필 사진 자르기
  test/                  테스트 (vitest + jsdom)
  components/            카메라, 편집기, 플레이어, 시트(추천 설정·신고), 공통 UI
  pages/                 피드, 탐색, 매칭, 대화, 알림, 프로필, 마이, 촬영·편집, 시작
docs/                    README 스크린샷
public/
  manifest.webmanifest   앱 설치 정보
  sw.js                  오프라인 캐시
  icons/                 앱 아이콘 (scripts/make-icons.mjs로 생성)
```

## 실제 서비스로 키우려면

지금은 데모라서 계정·서버가 없습니다. 실제 서비스로 만들려면 로그인, 영상 저장소, 실시간 채팅, 신고 처리, 연령·본인 확인 등이 필요합니다.
`store.ts`와 `lib/videoDb.ts`를 서버 API로 바꾸는 것이 출발점입니다.

## 기술

React 19 · TypeScript · Vite · zustand · MediaRecorder · IndexedDB · Service Worker · Vitest

## 라이선스

MIT
