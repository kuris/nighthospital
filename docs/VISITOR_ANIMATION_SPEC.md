# NIGHT SERIES 공통 방문객 등장 & 공간 연출 시스템 사양서

## 1. 목적 및 재사용 구조
정적인 이미지 교체를 벗어나 **발소리 → 노크/정적 → 그림자/접근 → 초상화 → 대사 → 서류 제출 → 판정 활성화**의 단계형 심리 공포 연출을 데이터 기반으로 제공합니다.

### 모듈 구성
| 파일 | 역할 | 재사용 범위 |
|---|---|---|
| `data/animation-presets.js` | 12종 등장 패턴(`PATTERNS`), 장소별 프로필(`HOSPITAL_PROFILES`), 행동 묘사(`HESITATION_ACTIONS`), 비스포일러 패턴 배정(`pickPattern`) | NIGHT SCHOOL, NIGHT APARTMENT, NIGHT HOTEL, NIGHT MILITARY, NIGHT CONVENIENCE STORE, NIGHT SUBWAY, NIGHT ELEVATOR, NIGHT TAXI 등 |
| `css/visitor-animation.css` | GPU 친화 `transform`/`opacity` 등장·대기·퇴장·서류 슬라이드·그림자/유리 반사·`prefers-reduced-motion` | 전 시리즈 공용 |
| `js/ambient-sfx.js` | 오픈소스 MP3 재생 + Web Audio 합성음 폴백, 개별 볼륨·음소거·중단 정리 | 전 시리즈 공용 |
| `js/visitor-animation.js` | 토큰 기반 비동기 등장/퇴장 시퀀스 러너 (`cancel()`, `playExit()`, `playEntrance()`) | 전 시리즈 공용 |
| `js/scene-effects.js` | 불규칙한 미세 공간 연출(유리 빛 반사, 복도 그림자, 환경음), 콘솔 집중 시 자동 억제 | 전 시리즈 공용 |

## 2. 12종 방문객 등장 패턴
- `NORMAL`, `KNOCK`, `HESITANT`, `HURRIED`, `SILENT`, `WEAK`, `DOUBLE_KNOCK`, `SHADOW`, `SUDDEN`, `DELAYED`, `RETURN`, `EMPTY`
- **핵심 원칙**: 정상 방문객에게도 `HESITANT`·`SILENT`·`SUDDEN`·`DELAYED` 등을 배정하며, 이상현상 방문객도 `NORMAL`·`KNOCK`으로 등장할 수 있어 **등장 패턴이 정답을 스포일러하지 않습니다.**
- **타이밍**: 기본 모드 기준 `0.6 ~ 1.8초` 내외로 유지하며, 간소화(`simple`)는 약 38% 길이, 끄기(`off`)/빠른 진행(`fastMode`)/`prefers-reduced-motion`에서는 `0ms` 즉시 표시됩니다.

## 3. 신규 차기작 적용 방법
1. `index.html`에 `css/visitor-animation.css`, `data/animation-presets.js`, `js/ambient-sfx.js`, `js/visitor-animation.js`, `js/scene-effects.js`를 순서대로 포함합니다.
2. `#scene` 내부에 `#scene-shadow-layer`, `#scene-glass-glint`, `#scene-approach-status` 요소를 배치합니다.
3. 방문객 데이터에 선택적으로 `animPattern: 'DOUBLE_KNOCK'`, `hesitationText: '...'`를 지정할 수 있으며, 미지정 시 `ANIMATION_PRESETS.pickPattern()`이 캐릭터 역할에 맞춰 자동 배정합니다.
4. `VisitorAnim.playEntrance({ ... })`는 게임 판정 로직과 분리되어 있어 효과음 누락·재생 차단 시에도 `onReady()`가 반드시 실행됩니다.
