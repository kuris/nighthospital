# 기존 엔진 재활용 보고서 (REUSE REPORT)

## 1. 재활용 모듈 (`nightschool` 및 `please` 기반)
- `js/voice.js`: BGM 덕킹 및 우선순위 큐 기반 선택적 음성 매니저 재사용
- `js/rules.js`: 일차별 당직 수칙 및 위조 지침 검증 모듈 재사용
- `js/audio.js`: Web Audio API 컴프레서·리버브·앰비언트·페이드 엔진 재사용 + 병원 전용 효과음 6종(`callBell`, `xraySnap`, `monitorBeep`, `elevatorDing`, `wheelchairRoll`, `stethoscopeHeart`) 추가
- `tools/generate_voice.py`: Qwen3-TTS VoiceDesign + ffmpeg 후처리 파이프라인 재사용
- 정산 화면 AdSense 지연 로딩(`adBreak`) 및 쿠팡 파트너스 고지 구조 재사용

## 2. 신규 개발 모듈
- `data/hospitals.js`, `data/characters.js`, `data/anomalies.js`, `data/evidence.js`, `data/endings.js`, `data/days_phase1~3.js`: 3단계 의료기관 통합 데이터 구조
- `js/medtools.js`: X-Ray 드래그 조명판(이중 필름 비교), PACS 슬라이스·밝기·대비 분석기, 통합 EMR/중앙 모니터/수술·영안실 로그, 증거 보드
- `js/cctv.js`: 3/8/16채널(총 27개소) 의료기관별 CCTV 감시·확대·밝기·셔터 제어
- `js/phone.js`: 유선전화 + 병원 안내 방송 + 병실 호출벨 통합
- `js/storage.js`: `nighthospital-v1` 전용 저장소 (기관 해금, 자유 당직 모드, 인물·괴담·증거·엔딩 도감, 내보내기/초기화)
