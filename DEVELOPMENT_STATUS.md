# NIGHT HOSPITAL — 개발 진행 상태 (DEVELOPMENT STATUS)

> 컨텍스트가 초기화되더라도 본 파일을 먼저 읽고 미완료 작업부터 이어서 진행합니다.

## 1. 완료된 단계
- [x] **Phase A — 기존 엔진 분석 및 저장소 초기화**: `nightschool`/`please` 분석 완료, `nighthospital` Git (`main`, `origin: https://github.com/kuris/nighthospital.git`) 초기화 및 Push (`833bc70`).
- [x] **Phase B — 공통 병원 엔진**: [index.html](index.html), [css/style.css](css/style.css), [js/game.js](js/game.js), [js/storage.js](js/storage.js), [js/audio.js](js/audio.js), [js/voice.js](js/voice.js), [js/portraits.js](js/portraits.js), [js/rules.js](js/rules.js), [js/cctv.js](js/cctv.js), [js/phone.js](js/phone.js), [js/medtools.js](js/medtools.js).
- [x] **Phase C — 1차 의료기관 (은목의원, DAY 1~3)**: 15명 인물, 10종 괴담, 3채널 CCTV, 종이 차트·접수 명부·기초 X-Ray 구현.
- [x] **Phase D — 2차 의료기관 (은목종합병원, DAY 4~8)**: 25명 인물, 20종 괴담, 8채널 CCTV, 환자 팔찌·호출벨·이중 X-Ray 조명판·구형 OCS 구현.
- [x] **Phase E — 3차 의료기관 (은목대학교 의료원, DAY 9~15)**: 40명 인물, 30종 괴담, 16채널 CCTV, 통합 EMR·PACS·중앙 모니터·출입/수술/영안실 기록·증거 보드·10종 엔딩 구현.
- [x] **Phase G-1 — 시나리오 및 구문 자동 검증**: `node tests/validate_scenarios.js` 통과 (3기관, 15일, 55방문, 80인물, 60괴담, 27 CCTV, 12증거, 10엔딩), `node --check` 전체 통과.

## 2. 미완료 단계 (다음 이어서 할 작업)
- [x] **Phase F-3 — 로컬 음성 생성 (Qwen3-TTS)**:
  - `tools/voice_manifest.json` 기준 14종 클립 생성 완료 (`python3 tools/validate_assets.py` -> `VOICE: 14 ok, 0 missing`).
- [x] **Phase F-1 — 로컬 이미지 생성 (Draw Things `http://127.0.0.1:7860`)**:
  - `tools/asset_manifest.json` 121종(배경·병원 4종 + CCTV 27종 + 인물 80종 + 엔딩 10종) 생성 및 검증 완료 (`IMAGES: 121 present, 0 corrupt`), 인물 80종 한국 드라마풍 프롬프트로 2차 재생성 완료.
  - (후속 폴리싱 메모: CCTV 일부 이미지의 깨진 간판 글씨 영역은 향후 글로벌화 대비 무문자 클린업 처리 예정)
- [x] **Phase F-2 — 로컬 BGM 생성 (YuE Studio)**:
  - `assets/audio/bgm_title.mp3`, `bgm_clinic.mp3`, `bgm_general_hospital.mp3`, `bgm_university_hospital.mp3`, `bgm_ending_true.mp3` 5종 생성 및 검증 완료 (`BGM: 5 ok, 0 missing`).
- [x] **Phase G-2 — UI 고급화 & 브라우저·배포 검증**:
  - `css/night-series.css` 공통 브랜드 시스템 및 영화 포스터형 메인 화면(`bg_title_clinic/general/university.jpg`) 적용, 타이틀 바이탈·심장소리 앰비언트 추가, 보컬 배제 순수 인스트루멘탈 BGM 5종 재생성, Chrome `1920×1080`·`1440×900`·`390×844` 스크린샷 검증 및 Vercel 배포 완료.
