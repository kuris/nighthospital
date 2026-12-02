/* =========================================================
 *  의료기관 및 27채널 CCTV 정의 — 심야 병동 (NIGHT HOSPITAL)
 *  모든 기관명·시스템은 2004년 대한민국 배경의 가상 창작 설정입니다.
 * ========================================================= */
window.HOSPITAL_DATA = {
  config: {
    title: '심야 병동',
    englishTitle: 'NIGHT HOSPITAL',
    tagline: '퇴원한 환자가 모두 병원을 떠난 것은 아니다.',
    startScore: 100000,
    shareUrl: 'https://hospital.chatgpts.kr/',
    disclaimer: '본 게임은 가상의 의료기관을 배경으로 한 심리 공포 및 추리게임입니다. 등장인물, 의료기관, 사건 및 의료정보 시스템은 허구이며 실제 의료행위, 의학적 판단 또는 의료기관 운영 지침을 제공하지 않습니다.'
  },
  hospitals: [
    {
      id: 'clinic',
      phase: 1,
      tier: '1차 의료기관',
      name: '은목의원',
      subtitle: '작은 동네 의원 · 야간 접수 및 종이 차트 관리',
      period: '2004.11.01 ~ 11.03 (3일)',
      days: [1, 2, 3],
      difficulty: '입문',
      targetCharacters: 15,
      targetAnomalies: 10,
      cctvCount: 3,
      bgm: 'bgm_clinic',
      img: 'assets/img/hospitals/clinic.jpg',
      bgImg: 'assets/img/backgrounds/clinic_desk.jpg',
      systems: ['종이 차트', '접수 명부', '기초 X-Ray 조명판', '유선전화', 'CCTV 3채널'],
      description: '진료가 끝난 늦은 밤, 낡은 형광등 아래 종이 차트와 접수 명부를 대조하며 당직을 서는 작은 동네 의원입니다.'
    },
    {
      id: 'general',
      phase: 2,
      tier: '2차 의료기관',
      name: '은목종합병원',
      subtitle: '지역 종합병원 · 병동 호출벨 및 X-Ray 필름 감식',
      period: '2004.11.08 ~ 11.12 (5일)',
      days: [4, 5, 6, 7, 8],
      difficulty: '중급',
      targetCharacters: 25,
      targetAnomalies: 20,
      cctvCount: 8,
      bgm: 'bgm_general_hospital',
      img: 'assets/img/hospitals/general.jpg',
      bgImg: 'assets/img/backgrounds/general_desk.jpg',
      systems: ['환자 인식 팔찌', '병실 호출벨', 'X-Ray 이중 조명판', '구형 OCS/EMR', 'CCTV 8채널'],
      description: '응급실과 입원 병동, 영상의학과를 갖춘 지역 종합병원. 비어 있어야 할 407호에서 호출벨이 울리기 시작합니다.'
    },
    {
      id: 'university',
      phase: 3,
      tier: '3차 의료기관',
      name: '은목대학교 의료원',
      subtitle: '대형 대학병원 · 통합 EMR · PACS · 중앙관제',
      period: '2004.11.15 ~ 11.21 (7일)',
      days: [9, 10, 11, 12, 13, 14, 15],
      difficulty: '고급',
      targetCharacters: 40,
      targetAnomalies: 30,
      cctvCount: 16,
      bgm: 'bgm_university_hospital',
      img: 'assets/img/hospitals/university.jpg',
      bgImg: 'assets/img/backgrounds/university_desk.jpg',
      systems: ['통합 EMR', 'PACS 영상 분석', '중앙 생체 모니터', '출입·수술·영안실 기록', '증거 보드', 'CCTV 16채널'],
      description: '1994년 사라진 사건 파일과 세 병원을 관통하는 진실이 잠들어 있는 거대한 대학병원. 마지막 7일간의 야간 당직이 시작됩니다.'
    }
  ],
  cctvChannels: [
    // 1차 은목의원 (3채널)
    { id: 'c_gate', hospital: 'clinic', code: 'CAM 01', name: '의원 정문', img: 'assets/img/cctv/c_gate.jpg' },
    { id: 'c_wait', hospital: 'clinic', code: 'CAM 02', name: '대기실', img: 'assets/img/cctv/c_wait.jpg' },
    { id: 'c_corridor', hospital: 'clinic', code: 'CAM 03', name: '진료실 앞 복도', img: 'assets/img/cctv/c_corridor.jpg' },
    // 2차 은목종합병원 (8채널)
    { id: 'g_er', hospital: 'general', code: 'CAM 01', name: '응급실 입구', img: 'assets/img/cctv/g_er.jpg' },
    { id: 'g_admin', hospital: 'general', code: 'CAM 02', name: '원무과', img: 'assets/img/cctv/g_admin.jpg' },
    { id: 'g_ward2', hospital: 'general', code: 'CAM 03', name: '2층 병동', img: 'assets/img/cctv/g_ward2.jpg' },
    { id: 'g_ward3', hospital: 'general', code: 'CAM 04', name: '3층 병동', img: 'assets/img/cctv/g_ward3.jpg' },
    { id: 'g_ward4', hospital: 'general', code: 'CAM 05', name: '4층 병동 (407호)', img: 'assets/img/cctv/g_ward4.jpg' },
    { id: 'g_xray', hospital: 'general', code: 'CAM 06', name: '영상의학과 앞', img: 'assets/img/cctv/g_xray.jpg' },
    { id: 'g_elev', hospital: 'general', code: 'CAM 07', name: '엘리베이터', img: 'assets/img/cctv/g_elev.jpg' },
    { id: 'g_base', hospital: 'general', code: 'CAM 08', name: '지하 복도', img: 'assets/img/cctv/g_base.jpg' },
    // 3차 은목대학교 의료원 (16채널)
    { id: 'u_lobby', hospital: 'university', code: 'CAM 01', name: '중앙 현관', img: 'assets/img/cctv/u_lobby.jpg' },
    { id: 'u_er', hospital: 'university', code: 'CAM 02', name: '응급실 입구', img: 'assets/img/cctv/u_er.jpg' },
    { id: 'u_admin', hospital: 'university', code: 'CAM 03', name: '중앙 원무과', img: 'assets/img/cctv/u_admin.jpg' },
    { id: 'u_icu', hospital: 'university', code: 'CAM 04', name: '중환자실 복도', img: 'assets/img/cctv/u_icu.jpg' },
    { id: 'u_or', hospital: 'university', code: 'CAM 05', name: '수술실 앞', img: 'assets/img/cctv/u_or.jpg' },
    { id: 'u_rad', hospital: 'university', code: 'CAM 06', name: '영상의학과', img: 'assets/img/cctv/u_rad.jpg' },
    { id: 'u_wardA', hospital: 'university', code: 'CAM 07', name: '일반 병동 A', img: 'assets/img/cctv/u_wardA.jpg' },
    { id: 'u_wardB', hospital: 'university', code: 'CAM 08', name: '일반 병동 B', img: 'assets/img/cctv/u_wardB.jpg' },
    { id: 'u_mis', hospital: 'university', code: 'CAM 09', name: '의료정보실', img: 'assets/img/cctv/u_mis.jpg' },
    { id: 'u_rec', hospital: 'university', code: 'CAM 10', name: '의무기록실', img: 'assets/img/cctv/u_rec.jpg' },
    { id: 'u_lab', hospital: 'university', code: 'CAM 11', name: '연구동', img: 'assets/img/cctv/u_lab.jpg' },
    { id: 'u_tunnel', hospital: 'university', code: 'CAM 12', name: '지하 통로', img: 'assets/img/cctv/u_tunnel.jpg' },
    { id: 'u_morgue', hospital: 'university', code: 'CAM 13', name: '영안실 앞', img: 'assets/img/cctv/u_morgue.jpg' },
    { id: 'u_stelev', hospital: 'university', code: 'CAM 14', name: '직원 전용 엘리베이터', img: 'assets/img/cctv/u_stelev.jpg' },
    { id: 'u_ctrl', hospital: 'university', code: 'CAM 15', name: '중앙관제실 외부', img: 'assets/img/cctv/u_ctrl.jpg' },
    { id: 'u_closed', hospital: 'university', code: 'CAM 16', name: '폐쇄된 병동', img: 'assets/img/cctv/u_closed.jpg' }
  ]
};
