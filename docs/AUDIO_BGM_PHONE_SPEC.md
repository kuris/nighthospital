# 심야 병동(NIGHT HOSPITAL) BGM & 전화 사운드 사양서

## 1. 날짜별 BGM (`bgm_day_01.mp3` ~ `bgm_day_15.mp3`)

- **파일 경로 규칙**: `assets/audio/bgm_day_01.mp3` ~ `assets/audio/bgm_day_15.mp3` (`DAY 1`~`DAY 15` 2자리 0패딩)
- **로딩 정책**: 15곡 선로딩 금지. 해당 일차의 `showIntro()` 진입 시 지연 로드하며, 같은 일차 내에서 브리핑 → 플레이 진입 또는 콘솔 탭 전환 시 곡을 처음부터 다시 시작하지 않습니다.
- **폴백 체인**:
  1. `assets/audio/bgm_day_XX.mp3` 재생 시도
  2. 파일 누락 또는 디코딩/재생 실패 시 해당 의료기관 기본 BGM(`bgm_clinic.mp3` / `bgm_general_hospital.mp3` / `bgm_university_hospital.mp3`)으로 자동 폴백
  3. 기관 BGM도 실패할 경우 무음 상태로 게임 진행을 차단하지 않고 유지

| 일차 | 파일명 | 의료기관 | 폴백 BGM | 음악적 연출 가이드 |
|---|---|---|---|---|
| DAY 01 | `bgm_day_01.mp3` | 1차 은목의원 | `bgm_clinic` | 조용하고 낡은 동네 의원 테마 |
| DAY 02 | `bgm_day_02.mp3` | 1차 은목의원 | `bgm_clinic` | DAY 01 테마 기반, 미세한 잔향 추가 |
| DAY 03 | `bgm_day_03.mp3` | 1차 은목의원 | `bgm_clinic` | 익숙한 선율의 음 하나가 미묘하게 어긋남 |
| DAY 04 | `bgm_day_04.mp3` | 2차 은목종합병원 | `bgm_general_hospital` | 차갑고 규칙적으로 반복되는 병동 스테이션 테마 |
| DAY 05 | `bgm_day_05.mp3` | 2차 은목종합병원 | `bgm_general_hospital` | 규칙적 펄스 유지, 저음부 긴장감 미세 증가 |
| DAY 06 | `bgm_day_06.mp3` | 2차 은목종합병원 | `bgm_general_hospital` | 반복 펄스가 간헐적으로 한 박자씩 비거나 끊김 |
| DAY 07 | `bgm_day_07.mp3` | 2차 은목종합병원 | `bgm_general_hospital` | 박자 어긋남 빈도 증가 |
| DAY 08 | `bgm_day_08.mp3` | 2차 은목종합병원 | `bgm_general_hospital` | 리듬 붕괴·불안정한 정적 구간 삽입 |
| DAY 09 | `bgm_day_09.mp3` | 3차 은목대학교 의료원 | `bgm_university_hospital` | 정돈된 중앙관제실 테마 |
| DAY 10 | `bgm_day_10.mp3` | 3차 은목대학교 의료원 | `bgm_university_hospital` | 고음부 보조 패드/악기 1개 소거 |
| DAY 11 | `bgm_day_11.mp3` | 3차 은목대학교 의료원 | `bgm_university_hospital` | 반복 펄스 레이어 축소 |
| DAY 12 | `bgm_day_12.mp3` | 3차 은목대학교 의료원 | `bgm_university_hospital` | 차가운 베이스 드론과 간헐적 잔향만 잔존 |
| DAY 13 | `bgm_day_13.mp3` | 3차 은목대학교 의료원 | `bgm_university_hospital` | 주요 멜로디 소거, 관제실 저주파 험 강조 |
| DAY 14 | `bgm_day_14.mp3` | 3차 은목대학교 의료원 | `bgm_university_hospital` | 정적에 가까운 긴장감, 1차 의원 모티프 암시 |
| DAY 15 | `bgm_day_15.mp3` | 3차 은목대학교 의료원 | `bgm_university_hospital` | 1차 은목의원의 짧은 선율이 변형되어 복귀 |

*(타이틀 `bgm_title.mp3` 및 엔딩 `bgm_ending_true.mp3`는 기존 유지)*

---

## 2. 전화 효과음 및 믹싱

- **현재 구현 방식**: `js/audio.js`의 Web Audio API 절차적 합성음(외부 파일 없이 즉시 재생, 음소거/볼륨/브라우저 오디오 차단 시에도 텍스트 및 판정 정상 진행)
- **병원별 음색 구분**:
  - `clinic` (은목의원): 묵직한 플라스틱 수화기 들기(`phonePickup`) + 오래된 이중 벨(`startPhoneRing`) + 펄스 다이얼(`phoneDial`)
  - `general` (은목종합병원): 2004년 구형 사내 교환기 전자음 벨 + 릴레이 접점음
  - `university` (은목대학교 의료원): 선명한 DTMF 키톤 + 절제된 디지털 호출음
- **상태 및 믹싱**:
  - 수신 중 → 수화기 들기(`통화 중: ...`) 시 벨 즉시 중단 + BGM 덕킹(`Sound.setDuck(true, 'phone')`)
  - 끊기(`phoneHangup`): 선 끊김(`툭`) + 수화기 내려놓기(`딸칵`) 후 해당 통화 보이스(`Voice.stopById`)만 정리(다른 안내방송은 유지)
  - 무시하기: 벨·타이머만 즉시 정지, 연결음 미재생
  - 다중 소스 덕킹: `Voice`와 `phone` 덕킹을 참조 카운트(`duckSources`)로 관리해 마지막 활성 소스가 끝난 뒤 BGM 볼륨을 복원
- **적용된 오픈소스 효과음 (`assets/audio/sfx/`, Wikimedia Commons)**:
  - `phone_ring_clinic.mp3` — *Model 500 Telephone British ring.ogg* (CC BY-SA 3.0)
  - `phone_ring_general.mp3` — *WWS AutomatictelephoneIskraEta80ringing.ogg* (CC BY 4.0)
  - `phone_ring_university.mp3` — *Telephone.ogg* (Public Domain)
  - `phone_pickup.mp3` — *Noise in a telephone line.ogg* (CC BY-SA 3.0)
  - `phone_dial_key.mp3` — *DTMF dialing.ogg* (Public Domain)
  - `phone_ringback.mp3` — *UK ringback tone.ogg* (CC BY-SA 3.0)
  - `phone_busy.mp3` — *NorthAmericanBusySignal.ogg* (Public Domain)
  - `phone_hangup.mp3` — *IOS phone disconnect tone.wav* (Public Domain)
