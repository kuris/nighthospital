# 에셋 출처 및 라이선스 기록 (ASSET LICENSES)

모든 에셋은 실존 인물 사진·음성·실제 환자 DICOM 영상 무단 도용 없이 창작 및 절차적 합성·로컬 AI 생성 파이프라인 기반으로 구성되었습니다.

- **절차적 인물 초상화 (`js/portraits.js`)**: 자체 제작 SVG 벡터 초상화 렌더러 (80명 성인 캐릭터별 복장·연령·헤어·안경·이상현상 폴백 지원)
- **절차적 CCTV·X-Ray·PACS (`js/cctv.js`, `js/medtools.js`)**: 자체 제작 SVG 가시화 및 인터랙티브 감식 레이어 (로컬 AI 실사 이미지 추가 시 자동 전환, 미존재 시 무중단 폴백)
- **효과음 및 배경음 (`js/audio.js`)**: Web Audio API 실시간 절차적 합성 (호출벨, 심전도 모니터, X-Ray 필름, 엘리베이터, 휠체어, 청진기 심박, 유선전화, 안내 방송)
- **로컬 AI 이미지 (`assets/img/`, 121종)**: Draw Things (`Z-Image Turbo`) 로컬 생성 창작 이미지 (배경·의료기관 4종, CCTV 27종, 성인 인물 80종, 엔딩 10종)
- **로컬 AI BGM (`assets/audio/bgm_*.mp3`, 5종)**: YuE Studio (`YuE2-3B`)로 생성한 병원 호러 BGM (`bgm_title`, `bgm_clinic`, `bgm_general_hospital`, `bgm_university_hospital`, `bgm_ending_true`)
- **로컬 AI 음성 (`assets/audio/voice/**/*.mp3`, 14종)**: `mlx-community/Qwen3-TTS-12Hz-1.7B-VoiceDesign-4bit` (Apache 2.0)로 생성한 전화·안내 방송 클립
- **웹 폰트**: Google Fonts (`Gowun Batang`, `Noto Serif KR`, `Noto Sans KR`, `IBM Plex Mono`) — SIL Open Font License (OFL)
