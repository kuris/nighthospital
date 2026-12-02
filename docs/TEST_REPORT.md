# 테스트 및 검증 보고서 (TEST REPORT)

## 1. 자동화 검증
- `node tests/validate_scenarios.js`:
  - `PASS: 3 hospitals, 15 days, 55 visitors, 80 characters, 60 anomalies, 27 CCTV channels, 12 evidence items, 10 endings verified.`
- `node --check` 전체 JS/데이터 구문 검사:
  - `data/*.js`, `js/*.js`, `tests/*.js` 전 파일 구문 오류 없음 (`ALL JS SYNTAX OK`)

## 2. 미수행 / 로컬 생성 대기 항목
- **Draw Things (`http://127.0.0.1:7860`)**: 현재 로컬 서버가 실행 중이지 않아 실사 이미지 생성은 수행하지 않았으며, 모든 인물/CCTV/X-Ray/PACS 화면은 자체 SVG 폴백으로 즉시 플레이 가능하도록 구현됨.
- **YuE Studio / Qwen3-TTS**: `tools/voice_manifest.json` 14종 정의 완료; 샌드박스 외부 가상환경(`~/.venvs/qwen3-tts`) 접근 제한으로 오디오 파일 생성은 별도 터미널 실행 필요.
- **브라우저 E2E 및 Vercel 배포**: 정적 서버 브라우저 자동화 테스트 및 `hospital.chatgpts.kr` DNS/Vercel 연결은 배포 환경 권한에 따라 후속 확인 필요.
