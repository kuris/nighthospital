# 에셋 출처 및 라이선스 기록 (ASSET LICENSES)

모든 에셋은 실존 인물 사진·음성·실제 환자 DICOM 영상 무단 도용 없이 창작 및 절차적 합성·로컬 AI 생성 파이프라인 기반으로 구성되었습니다.

- **절차적 인물 초상화 (`js/portraits.js`)**: 자체 제작 SVG 벡터 초상화 렌더러 (80명 성인 캐릭터별 복장·연령·헤어·안경·이상현상 폴백 지원)
- **절차적 CCTV·X-Ray·PACS (`js/cctv.js`, `js/medtools.js`)**: 자체 제작 SVG 가시화 및 인터랙티브 감식 레이어 (로컬 AI 실사 이미지 추가 시 자동 전환, 미존재 시 무중단 폴백)
- **효과음 및 배경음 (`js/audio.js`)**: Web Audio API 실시간 절차적 합성 (호출벨, 심전도 모니터, X-Ray 필름, 엘리베이터, 휠체어, 청진기 심박, 유선전화, 안내 방송)
- **음성 생성 매니페스트 (`tools/voice_manifest.json`, `tools/generate_voice.py`)**: `mlx-community/Qwen3-TTS-12Hz-1.7B-VoiceDesign-4bit` (Apache 2.0)용 14개 핵심 전화·방송 클립 정의 (오프라인 환경·권한에 따라 추후 생성)
- **웹 폰트**: Google Fonts (`Gowun Batang`, `Noto Serif KR`, `Noto Sans KR`, `IBM Plex Mono`) — SIL Open Font License (OFL)
