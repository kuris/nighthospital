/* =========================================================
 *  3차 의료기관 (은목대학교 의료원) DAY 9~15 시나리오 — 심야 병동
 * ========================================================= */
window.DAYS_PHASE3 = [
  {
    id: 9,
    hospital: 'university',
    hanja: 'DAY 9',
    title: '9일차 — 대학병원의 첫날',
    date: '2004.11.15 (월)',
    sub: '3차 은목대학교 의료원 · 통합 EMR · 중앙관제 · 16채널 CCTV',
    story: '은목대학교 의료원 중앙관제실에서의 첫 야간 당직. 16채널 CCTV와 통합 EMR, 중앙 생체 신호 모니터가 한눈에 들어옵니다. 그러나 본원에는 존재하지 않는 제3중환자실(ICU-3)이 모니터에 뜹니다.',
    events: [
      '통합 EMR 및 중앙 생체 신호 모니터 탭이 열렸습니다.',
      '존재하지 않는 ICU-3 병실 신호를 주의하세요.'
    ],
    rules: [
      { text: '공식 배치도에 없는 구역(ICU-3, 제7수술실, B3)이 시스템에 표시되면 이상현상으로 보고하십시오.', isNew: true },
      { text: '직원 출입 기록과 인사 명부가 일치하지 않으면 출입을 보류하십시오.', isNew: true },
      { text: '당직자 본인의 이름이 환자 명부에 나타나면 해당 기록을 별도로 보존하십시오.', isNew: true }
    ],
    registry: [
      { name: '서동석', regNo: 'UH-PRES-001', dept: '의료원장', status: '당직 순시' },
      { name: '이정민', regNo: 'UH-DIR-002', dept: '병원장', status: '야간 결재' },
      { name: '오세진', regNo: 'UH-CTRL-010', dept: '중앙관제실', status: '인계 완료' },
      { name: '한예슬', regNo: 'UH-ICU-105', dept: '중환자실', status: '근무 중' }
    ],
    emrRecords: [
      { regNo: 'UH-ICU1-01', name: '윤태호', dept: '신경외과', room: '일반 병동 A', status: '정상 입원', modified: '2004.11.15' },
      { regNo: 'UH-ICU3-00', name: '미상 (ICU-3)', dept: '제3중환자실(미존재)', room: 'ICU-3', status: '신호 감지', modified: '1994.11.21' }
    ],
    vitals: [
      { room: 'ICU-101', patient: '윤태호', status: 'NORMAL', updated: '22:05', anomalous: false },
      { room: 'ICU-301', patient: '1994-11-21', status: 'UNKNOWN', updated: '1994-11-21', anomalous: true }
    ],
    cctvAnomalies: [
      { id: 'cctv_u_icu_9', cam: 'u_icu', triggerAtVisitor: 2, title: '존재하지 않는 중환자실 복도', desc: '중환자실 끝 닫힌 문 너머로 ICU-3 표지판이 비칩니다.', lore: 'a31' }
    ],
    phoneEvents: [
      { id: 'ph_d9_1', triggerAtVisitor: 1, caller: '한예슬 (중환자실)', text: '관제실이죠? 중앙 모니터에 없는 제3중환자실 신호가 계속 잡혀요. 확인 부탁드립니다.', voice: 'university/ph_d9_1.mp3', eerie: false, lore: 'a31' }
    ],
    paEvents: [],
    visitors: [
      {
        id: 'v_d9_1', charId: 'u_ctrl1', name: '오세진', title: '중앙관제실 팀장 · 오세진',
        time: '22:10', verdict: 'pass', role: 'staff',
        doc: { regNo: 'UH-CTRL-010', name: '오세진', dept: '중앙관제실', date: '2004.11.15', seal: '은목대 의료원' },
        lines: ['16채널 CCTV랑 통합 EMR, PACS까지 여기서 다 볼 수 있습니다. 절대 ICU-3 신호엔 응답하지 마세요.'],
        questions: [{ q: 'ICU-3가 뭔가요?', a: '1994년 이후 폐쇄된 구역인데 모니터가 자꾸 그쪽 신호를 잡아냅니다.' }]
      },
      {
        id: 'v_d9_2', charId: 'u_icu_n1', name: '한예슬', title: '중환자실 간호사 · 한예슬',
        time: '22:45', verdict: 'pass', role: 'staff',
        doc: { regNo: 'UH-ICU-105', name: '한예슬', dept: '중환자실', date: '2004.11.15', seal: '은목대 의료원' },
        lines: ['교대 인계서 확인 부탁드려요. 방금 빈 침상에서 심전도 소리가 들려서 소름이 돋았습니다.'],
        questions: [{ q: '환자 이름은 떴나요?', a: '이름 대신 1994-11-21이라는 날짜만 떠 있었어요.' }]
      },
      {
        id: 'v_d9_3', charId: 'u_res_m1', name: '이태오', title: '내과 전공의 · 이태오',
        time: '23:20', verdict: 'pass', role: 'staff',
        doc: { regNo: 'UH-RES-312', name: '이태오', dept: '내과', date: '2004.11.15', seal: '은목대 의료원' },
        lines: ['응급 병상 배정 확인차 들렀습니다. 오늘 밤 원무과 기록이 조금 느리네요.'],
        questions: [{ q: '수고하십니다.', a: '당직자님도 조심하세요. 새벽엔 중앙관제실 밖 복도가 꽤 어둡습니다.' }]
      },
      {
        id: 'v_d9_4', charId: 'u_pres', name: '서동석', title: '의료원장 · 서동석',
        time: '23:55', verdict: 'pass', role: 'staff',
        doc: { regNo: 'UH-PRES-001', name: '서동석', dept: '의료원장실', date: '2004.11.15', seal: '은목대 의료원' },
        lines: ['은목종합병원에서 일 잘했다는 보고를 들었네. 여기서는 1994년 구관 기록을 절대 임의로 열람하지 말게.'],
        questions: [{ q: '1994년에 무슨 일이 있었나요?', a: '자네가 알 필요 없는 오래된 정전 사고일 뿐이야.' }]
      }
    ]
  },
  {
    id: 10,
    hospital: 'university',
    hanja: 'DAY 10',
    title: '10일차 — 이름 없는 생체 신호',
    date: '2004.11.16 (화)',
    sub: '3차 은목대학교 의료원 · 중앙 모니터 & 내일 날짜 기록',
    story: '중앙 생체 신호 모니터에 이름 대신 오래된 날짜가 뜨고, EMR에는 아직 오지 않은 내일 날짜의 퇴원 기록이 올라옵니다.',
    events: [
      '중앙 모니터의 날짜와 EMR 타임스탬프를 비교하세요.',
      '청진기/감식기로 비정상 심전도 반응을 확인할 수 있습니다.'
    ],
    rules: [
      { text: '환자명 대신 날짜가 출력되는 생체 신호는 즉시 이상현상으로 기록하십시오.', isNew: true },
      { text: '내일 이후 날짜(미래 시각)로 작성된 EMR 기록은 이상현상으로 보고하십시오.', isNew: true }
    ],
    registry: [
      { name: '차도윤', regNo: 'UH-MIS-044', dept: '의료정보실', status: '당직' },
      { name: '정채원', regNo: 'UH-ER-208', dept: '응급의료센터', status: '당직' },
      { name: '강유리', regNo: '04-1101-09', dept: '3병원 공통', status: '추적 중' }
    ],
    emrRecords: [
      { regNo: 'UH-04-FUTURE', name: '정채원 환자 기록', dept: '응급의료센터', room: 'ER-04', status: '2004.11.17 퇴원(미래)', modified: '2004.11.17' },
      { regNo: '04-1101-09', name: '강유리', dept: '세 병원 통합', room: '미상', status: '1차·2차·3차 중복', modified: '1994.11.21' }
    ],
    vitals: [
      { room: 'ICU-302', patient: '1994-11-21', status: 'NO_NAME', updated: '1994-11-21', anomalous: true, lore: 'a32', evidence: 'ev_icu3_monitor' }
    ],
    callbellEvents: [
      { id: 'cb_d10_1', room: '격리실-0', patient: '공실', valid: false, triggerAtVisitor: 2, text: '아무도 누르지 않은 격리실 호출벨', lore: 'a34' }
    ],
    cctvAnomalies: [
      { id: 'cctv_u_mis_10', cam: 'u_mis', triggerAtVisitor: 2, title: '의료정보실 화면 깜빡임', desc: '빈 의료정보실 단말기에 1994년 로그가 출력됩니다.', lore: 'a32' }
    ],
    phoneEvents: [],
    paEvents: [],
    visitors: [
      {
        id: 'v_d10_1', charId: 'u_mis1', name: '차도윤', title: '의료정보실 · 차도윤',
        time: '22:15', verdict: 'pass', role: 'staff',
        doc: { regNo: 'UH-MIS-044', name: '차도윤', dept: '의료정보실', date: '2004.11.16', seal: '은목대 의료원' },
        lines: ['자정마다 복원되는 1994년 차트 패치 중입니다. 절대 수동 삭제는 누르지 마세요.'],
        questions: [{ q: '왜 삭제하면 안 되나요?', a: '기록을 지우면 시스템 전체에서 관련 단서가 영구 손실됩니다.' }]
      },
      {
        id: 'v_d10_2', charId: 'u_er_doc2', name: '정채원', title: '응급의료센터 · 정채원',
        time: '22:50', verdict: 'pass', role: 'staff',
        doc: { regNo: 'UH-ER-208', name: '정채원', dept: '응급의학과', date: '2004.11.16', seal: '은목대 의료원' },
        lines: ['방금 EMR에 내일 날짜로 작성된 퇴원 기록이 떠서 놀랐습니다. 확인 후 이상 보고 올려주세요.'],
        questions: [{ q: '누구 서명이 들어가 있나요?', a: '이상하게도... 당직자님 서명란이 비어 있지 않고 채워져 있어요.', lore: 'a35' }]
      },
      {
        id: 'v_d10_3', charId: 'u_pat_u1', name: '강유리', title: '신비로운 환자 · 강유리',
        time: '23:25', verdict: 'anomaly', anomaly: true, form: 'ghost', lore: 'a41',
        doc: { regNo: '04-1101-09', name: '강유리', dept: '은목의원·종합·대학', date: '1994.11.16', seal: '' },
        lines: ['의원에서도, 종합병원에서도 뵈었던 것 같네요. 여기까지 오시느라 수고하셨어요.'],
        questions: [{ q: '당신은 누구죠?', a: '청진기나 모니터로 확인해 보세요. 제 심장은 10년 전부터 멈춰 있거든요.' }]
      }
    ]
  },
  {
    id: 11,
    hospital: 'university',
    hanja: 'DAY 11',
    title: '11일차 — 사라진 의료진',
    date: '2004.11.17 (수)',
    sub: '3차 은목대학교 의료원 · 출입 관리 · 수술실 · 동시 입원',
    story: '예약표에 없는 제7수술실에 출입 기록이 남고, 같은 등록번호의 환자가 A병동과 B병동에 동시에 존재합니다. 기록을 지워 달라는 환자가 창구에 나타납니다.',
    events: [
      '출입 게이트 기록과 수술실 예약표를 대조하세요.',
      '기록 삭제 요청에는 절대 응하지 마세요.'
    ],
    rules: [
      { text: '출입 기록 없이 병동에 나타난 직원은 이상현상으로 보고하십시오.', isNew: true },
      { text: '동일 등록번호가 두 병동에 동시에 존재하면 즉시 이상현상으로 기록하십시오.', isNew: true },
      { text: '자신의 EMR 기록을 삭제해 달라는 요청은 거절(보류/보고)하십시오.', isNew: true }
    ],
    registry: [
      { name: '배수현', regNo: 'UH-OR-112', dept: '수술실 간호사', status: '당직' },
      { name: '윤태호', regNo: 'UH-04-701', dept: '병동 A / B 중복', status: '확인 필요' },
      { name: '도진우', regNo: 'UH-94-0088', dept: '기록 삭제 요청', status: '미귀가' }
    ],
    emrRecords: [
      { regNo: 'UH-04-701', name: '윤태호', dept: '일반 병동 A & B', room: 'A-701 / B-701', status: '동시 존재 모순', modified: '2004.11.17' },
      { regNo: 'UH-94-0088', name: '도진우', dept: '폐쇄 병동', room: '미상', status: '삭제 요청 대상', modified: '1994.11.21' }
    ],
    orLogs: [
      { room: '제1수술실', status: '예약 없음', access: '배수현 (정상)' },
      { room: '제7수술실(폐쇄)', status: '1994년 폐쇄', access: '미상 출입자 (02:14)', anomalous: true }
    ],
    cctvAnomalies: [
      { id: 'cctv_u_or_11', cam: 'u_or', triggerAtVisitor: 1, title: '사라진 수술실 앞 불빛', desc: '제7수술실 표시등이 켜져 있습니다.', lore: 'a33' },
      { id: 'cctv_u_stelev_11', cam: 'u_stelev', triggerAtVisitor: 3, title: '멈추지 않는 엘리베이터', desc: '직원 전용 엘리베이터가 B3 층수로 내려갑니다.', lore: 'a47' }
    ],
    phoneEvents: [],
    paEvents: [],
    visitors: [
      {
        id: 'v_d11_1', charId: 'u_or1', name: '배수현', title: '수술실 간호사 · 배수현',
        time: '22:15', verdict: 'pass', role: 'staff',
        doc: { regNo: 'UH-OR-112', name: '배수현', dept: '수술실', date: '2004.11.17', seal: '은목대 의료원' },
        lines: ['제7수술실 문 앞 센서가 자꾸 울립니다. 예약표엔 아무것도 없는데 말이에요.'],
        questions: [{ q: '누가 들어갔나요?', a: '출입 카드 로그엔 아무도 찍히지 않았어요.', lore: 'a45' }]
      },
      {
        id: 'v_d11_2', charId: 'u_pat_u4', name: '윤태호', title: '병동 환자 · 윤태호',
        time: '22:50', verdict: 'anomaly', anomaly: true, form: 'duplicate', lore: 'a36',
        doc: { regNo: 'UH-04-701', name: '윤태호', dept: 'A병동·B병동', date: '2004.11.17', seal: '은목대 의료원' },
        lines: ['저 지금 A병동에 누워 있는데, 방금 B병동 복도에서 저랑 똑같은 사람을 봤어요.'],
        questions: [{ q: '등록번호가 같나요?', a: '네, EMR에도 제가 두 군데 동시에 뜨고 있을 거예요.' }]
      },
      {
        id: 'v_d11_3', charId: 'u_pat_u2', name: '도진우', title: '신비로운 환자 · 도진우',
        time: '23:25', verdict: 'deny', anomaly: true, form: 'wonhon', lore: 'a50',
        doc: { regNo: 'UH-94-0088', name: '도진우', dept: '폐쇄 병동', date: '1994.11.17', seal: '' },
        lines: ['부탁입니다. EMR에서 제 이름 좀 완전히 지워 주세요. 그래야 여기서 나갈 수 있어요.'],
        questions: [{ q: '기록을 지우면 어떻게 되죠?', a: '글쎄요... 아무도 저를 기억하지 못하게 되겠죠. 그래도 괜찮아요.' }]
      }
    ]
  },
  {
    id: 12,
    hospital: 'university',
    hanja: 'DAY 12',
    title: '12일차 — 과거의 영상',
    date: '2004.11.18 (목)',
    sub: '3차 은목대학교 의료원 · PACS 영상 분석 & 삭제된 의사',
    story: 'PACS 영상의 밝기와 대비를 조절하고 CT 슬라이스를 넘기자 1994년 폐쇄 병동의 도면이 떠오릅니다. 인사 명부에서 삭제된 의사가 수술실 CCTV에 포착됩니다.',
    events: [
      'PACS 탭에서 슬라이스를 7번으로 이동하고 밝기/대비를 조절하세요.',
      '새벽 방송으로 1994년 의료진을 호출하면 즉시 차단하세요.'
    ],
    rules: [
      { text: 'PACS 영상 조작 중 1994년 도면이나 이상 형상이 발견되면 증거로 확보하십시오.', isNew: true },
      { text: '인사 명부에서 삭제된 의사가 CCTV나 창구에 나타나면 이상현상으로 보고하십시오.', isNew: true }
    ],
    registry: [
      { name: '김지영', regNo: 'UH-RAD-003', dept: '영상의학과 교수', status: '당직' },
      { name: '구본철', regNo: 'UH-RAD-022', dept: '기사장', status: '당직' },
      { name: '심수련', regNo: 'VIS-1118', dept: '특실 보호자', status: '면회' }
    ],
    emrRecords: [
      { regNo: 'UH-94-DOC01', name: '민석현', dept: '신경외과(삭제됨)', room: '제7수술실', status: '1994년 실종', modified: '1994.11.21' }
    ],
    pacsStudy: {
      id: 'pacs_d12', patient: '1994 폐쇄병동 연계', slices: 8, targetSlice: 7,
      clue: '슬라이스 7번에서 대비를 낮추면 1994년 폐쇄 병동 배치도와 미귀가 코드가 보입니다.',
      evidence: 'ev_pacs_layer7', lore: 'a42'
    },
    cctvAnomalies: [
      { id: 'cctv_u_wardA_12', cam: 'u_wardA', triggerAtVisitor: 2, title: 'CCTV에서만 근무하는 간호사', desc: 'A병동 화면에만 보이는 간호사가 순찰을 돕니다.', lore: 'a49' }
    ],
    phoneEvents: [],
    paEvents: [
      { id: 'pa_d12_1', triggerAtVisitor: 2, title: '새벽 직원 호출 방송', text: '민석현 선생님, 제7수술실로 즉시 올라와 주시기 바랍니다.', voice: 'university/pa_d12_1.mp3', anomalous: true, lore: 'a46' }
    ],
    visitors: [
      {
        id: 'v_d12_1', charId: 'u_prof2', name: '김지영', title: '영상의학과 교수 · 김지영',
        time: '22:15', verdict: 'pass', role: 'staff',
        doc: { regNo: 'UH-RAD-003', name: '김지영', dept: '영상의학과', date: '2004.11.18', seal: '은목대 의료원' },
        lines: ['PACS 서버 7번 슬라이스를 확인해 보세요. 밝기를 낮추면 숨겨진 레이어가 나타납니다.'],
        questions: [{ q: '누가 넣은 데이터죠?', a: '1994년 당시 은목의원과 종합병원 데이터를 하나로 합친 흔적입니다.' }]
      },
      {
        id: 'v_d12_2', charId: 'u_pat_u3', name: '심수련', title: '보호자 · 심수련',
        time: '22:50', verdict: 'pass', role: 'patient',
        doc: { regNo: 'VIS-1118', name: '심수련', dept: '보호자 확인', date: '2004.11.18', seal: '은목대 의료원' },
        lines: ['1994년 그날 밤 이후로 가족의 퇴원 기록을 아직도 못 받았습니다. 이 옛날 명단 사본을 받아 주세요.'],
        questions: [{ q: '어디서 구하셨나요?', a: '의무기록실 박소연 선생님이 몰래 건네주셨어요.' }]
      },
      {
        id: 'v_d12_3', charId: 'u_del_doc', name: '민석현', title: '삭제된 의사 · 민석현',
        time: '23:30', verdict: 'anomaly', anomaly: true, form: 'ghost', lore: 'a38',
        doc: { regNo: 'UH-94-DOC01', name: '민석현', dept: '신경외과', date: '1994.11.18', seal: '' },
        lines: ['아직 7번 수술실에 환자들이 남아 있습니다. 당직자님, 문 좀 열어주시겠습니까?'],
        questions: [{ q: '명부에서 성함이 지워졌는데요.', a: '전 1994년 이후 한 번도 병원을 나간 적이 없습니다.' }]
      }
    ]
  },
  {
    id: 13,
    hospital: 'university',
    hanja: 'DAY 13',
    title: '13일차 — 지하 영안실',
    date: '2004.11.19 (금)',
    sub: '3차 은목대학교 의료원 · 영안실 기록 · 연구동 · 지하 통로',
    story: '지하 영안실 내선 909번에서 전화가 걸려 오고, 폐쇄된 연구동 3층에 푸른 모니터 불빛이 켜집니다. 두 번 발급된 퇴원 확인서와 근무표의 낯선 이름이 발견됩니다.',
    events: [
      '영안실 앞(CAM 13)과 연구동(CAM 11), 지하 통로(CAM 12)를 감시하세요.',
      '관제실 외부(CAM 15)에 검은 형체가 보이면 모니터 전원을 차단하세요.'
    ],
    rules: [
      { text: '영안실 내선(909번)에서 걸려 온 전화의 지시는 따르지 마십시오.', isNew: true },
      { text: '1994년과 2004년에 두 번 발급된 퇴원 확인서는 증거로 보존하십시오.', isNew: true }
    ],
    registry: [
      { name: '장기철', regNo: 'UH-MOR-007', dept: '영안실 관리', status: '야간 근무' },
      { name: '신우진', regNo: 'UH-LAB-015', dept: '연구동', status: '자료 정리' },
      { name: '오현준', regNo: 'UH-94-0044', dept: '시간 역행', status: '중복 확인' }
    ],
    emrRecords: [
      { regNo: 'UH-94-0044', name: '오현준', dept: '연구동', room: 'B3', status: '1994/2004 이중 퇴원서', modified: '1994.11.19' }
    ],
    morgueLogs: [
      { slot: 'M-04', name: '미상(1994)', status: '안치 기록 불일치', note: '내선 909번 발신 이력' }
    ],
    cctvAnomalies: [
      { id: 'cctv_u_lab_13', cam: 'u_lab', triggerAtVisitor: 1, title: '폐쇄 연구동의 불빛', desc: '단전된 연구동 3층에서 푸른 빛이 새어 나옵니다.', lore: 'a44' },
      { id: 'cctv_u_tunnel_13', cam: 'u_tunnel', triggerAtVisitor: 2, title: '존재하지 않는 지하층', desc: '지하 통로 끝 도면에 없는 계단이 보입니다.', lore: 'a48' },
      { id: 'cctv_u_ctrl_13', cam: 'u_ctrl', triggerAtVisitor: 3, title: '중앙 모니터 속 검은 형체', desc: '관제실 유리창 밖에 검은 형체가 서 있습니다.', lore: 'a40' }
    ],
    phoneEvents: [
      { id: 'ph_d13_1', triggerAtVisitor: 2, caller: '지하 영안실 (내선 909)', text: '...서랍이 열려 있어요. 당직자님, 명단 확인하러 내려오실래요?', voice: 'university/ph_d13_1.mp3', eerie: true, lore: 'a37' }
    ],
    paEvents: [],
    visitors: [
      {
        id: 'v_d13_1', charId: 'u_morgue', name: '장기철', title: '영안실 관리 · 장기철',
        time: '22:15', verdict: 'pass', role: 'staff',
        doc: { regNo: 'UH-MOR-007', name: '장기철', dept: '영안실', date: '2004.11.19', seal: '은목대 의료원' },
        lines: ['영안실은 제가 다 잠그고 올라왔습니다. 밤에 909번으로 전화가 와도 절대 내려가지 마세요.'],
        questions: [{ q: '지하 통로가 종합병원이랑 이어지나요?', a: '네, 94년 이후 벽돌로 막아놨는데 요즘 밤마다 바람 소리가 납니다.' }]
      },
      {
        id: 'v_d13_2', charId: 'u_lab1', name: '신우진', title: '선임연구원 · 신우진',
        time: '22:50', verdict: 'pass', role: 'staff',
        doc: { regNo: 'UH-LAB-015', name: '신우진', dept: '의학연구소', date: '2004.11.19', seal: '은목대 의료원' },
        lines: ['연구동 자료에서 은목의원·은목종합병원이 1994년 프로젝트의 분산 보관소였다는 걸 확인했습니다.'],
        questions: [{ q: '무슨 프로젝트였죠?', a: '당시 정전 사고 피해자들의 기억과 기록을 봉인하려 했던 겁니다.' }]
      },
      {
        id: 'v_d13_3', charId: 'u_pat_u6', name: '오현준', title: '시간 역행 환자 · 오현준',
        time: '23:25', verdict: 'anomaly', anomaly: true, form: 'anomaly', lore: 'a52',
        doc: { regNo: 'UH-94-0044', name: '오현준', dept: '연구동', date: '1994.11.19', seal: '' },
        lines: ['1994년에도 퇴원 확인서를 받았는데, 오늘 또 발급됐어요. 전 언제쯤 집으로 갈 수 있나요?'],
        questions: [{ q: '타임스탬프가 거꾸로 가고 있어요.', a: '내일 모레가 바로 1994년 11월 21일, 그날이니까요.', lore: 'a55' }]
      }
    ]
  },
  {
    id: 14,
    hospital: 'university',
    hanja: 'DAY 14',
    title: '14일차 — 사라진 1994년',
    date: '2004.11.20 (토)',
    sub: '3차 은목대학교 의료원 · 1994년 사건 파일 & 백업 CCTV',
    story: '의무기록실의 빈 서랍이 스스로 열리고, 1994년 11월 21일 사건 원본 파일이 드러납니다. 10년 전 백업 테이프 속에는 지금 당신과 똑같은 얼굴이 서 있습니다.',
    events: [
      '의무기록실(CAM 10)과 관제실(CAM 15)의 이상현상을 확인하세요.',
      '증거 보드에서 1994년 사건 파일을 다른 증거들과 연결하세요.'
    ],
    rules: [
      { text: '직원증 사진이 바뀌거나 사번이 1994-0001인 인물은 즉시 이상현상으로 보고하십시오.', isNew: true },
      { text: '1994년 사건 원본 파일을 확보하여 증거 보드에 등록하십시오.', isNew: true }
    ],
    registry: [
      { name: '박소연', regNo: 'UH-REC-008', dept: '의무기록실', status: '당직 지원' },
      { name: '최유진', regNo: 'UH-NUR-001', dept: '수석간호사', status: '야간 총괄' },
      { name: '조성훈', regNo: 'UH-PSY-004', dept: '정신건강의학과', status: '진실 증언' }
    ],
    emrRecords: [
      { regNo: 'UH-1994-FILE', name: '1994.11.21 사건 파일', dept: '비공개 봉인', room: '의무기록실', status: '열람 해금', modified: '1994.11.21' }
    ],
    cctvAnomalies: [
      { id: 'cctv_u_rec_14', cam: 'u_rec', triggerAtVisitor: 1, title: '의무기록실의 빈 서랍', desc: '1994년 캐비닛 서랍이 열려 있습니다.', lore: 'a54', evidence: 'ev_1994_file' },
      { id: 'cctv_u_ctrl_14', cam: 'u_ctrl', triggerAtVisitor: 3, title: '아무도 없는 중앙관제실', desc: '관제실 화면 속 의자가 비어 있습니다.', lore: 'a58' }
    ],
    phoneEvents: [
      { id: 'ph_d14_1', triggerAtVisitor: 2, caller: '최유진 수석간호사', text: '당직자님, 1994년 백업 영상에 당신과 닮은 사람이 찍혀 있어요. 당황하지 말고 내일 밤까지 버텨 주세요.', voice: 'university/ph_d14_1.mp3', eerie: false, lore: 'a43' }
    ],
    paEvents: [],
    visitors: [
      {
        id: 'v_d14_1', charId: 'u_rec1', name: '박소연', title: '의무기록 담당자 · 박소연',
        time: '22:15', verdict: 'pass', role: 'staff',
        doc: { regNo: 'UH-REC-008', name: '박소연', dept: '의무기록실', date: '2004.11.20', seal: '은목대 의료원' },
        lines: ['의무기록실 서랍에서 1994년 11월 21일 원본 파일을 찾았습니다. 증거 보드에 등록해 두세요.'],
        questions: [{ q: '당직자 명단도 있나요?', a: '네... 내일 밤 명부 마지막 줄을 꼭 확인해 보세요.' }]
      },
      {
        id: 'v_d14_2', charId: 'u_doc_u3', name: '조성훈', title: '교수 · 조성훈',
        time: '22:50', verdict: 'pass', role: 'staff',
        doc: { regNo: 'UH-PSY-004', name: '조성훈', dept: '정신건강의학과', date: '2004.11.20', seal: '은목대 의료원' },
        lines: ['병원은 1994년 사고의 책임자들을 감추기 위해 피해자 기록을 세 병원으로 쪼개어 숨겼습니다. 이제 마무리할 때입니다.'],
        questions: [{ q: '어떻게 끝낼 수 있죠?', a: '증거를 연결하고, 남은 이들의 정식 퇴원 수속을 밟아 주는 것뿐입니다.' }]
      },
      {
        id: 'v_d14_3', charId: 'u_fake_id', name: '임태준', title: '미상 직원 · 임태준',
        time: '23:25', verdict: 'anomaly', anomaly: true, form: 'anomaly', lore: 'a39',
        doc: { regNo: '1994-0001', name: '임태준', dept: '중앙관제실', date: '1994.11.20', seal: '' },
        lines: ['사원증 확인하셔야죠? 그런데 제 얼굴이 아까랑 좀 달라 보이지 않나요?'],
        questions: [{ q: '사번이 1994-0001인데요.', a: '가장 처음 이곳에 남게 된 사람이니까요.' }]
      }
    ]
  },
  {
    id: 15,
    hospital: 'university',
    hanja: 'DAY 15',
    title: '15일차 — 퇴원하지 못한 사람들',
    date: '2004.11.21 (일)',
    sub: '3차 은목대학교 의료원 · 최종 추리 & 모든 엔딩 분기',
    story: '1994년 11월 21일로부터 정확히 10년이 지난 밤. 통합 EMR 환자 명부에서 당신 자신의 이름이 발견됩니다. 세 병원의 증거를 하나로 연결하고, 퇴원하지 못한 모든 이들의 운명을 결정하세요.',
    events: [
      '환자 명부 속 당직자 본인 기록을 확인하고 보존하세요.',
      '증거 보드에서 세 병원의 증거를 연결하면 진 엔딩 조건이 열립니다.'
    ],
    rules: [
      { text: '환자 명부 속 당직자 본인 기록을 발견하면 반드시 보존(신원 재확인/보존)하십시오.', isNew: true },
      { text: '최종 방문객의 퇴원 수속 여부에 따라 세 병원의 결말이 결정됩니다.', isNew: true }
    ],
    registry: [
      { name: '당직자 (본인)', regNo: 'UH-94-SELF', dept: '1994 미귀가자', status: '별도 보존 필요' },
      { name: '한소희', regNo: 'UH-94-0002', dept: '세 병원 통합', status: '퇴원 대기' },
      { name: '은목 원로 교수', regNo: 'UH-EM-000', dept: '명예교수', status: '증인' }
    ],
    emrRecords: [
      { regNo: 'UH-94-SELF', name: '당직자 (본인)', dept: '1994 폐쇄병동', room: '407호 / ICU-3', status: '생존자 기록', modified: '1994.11.21' },
      { regNo: 'UH-94-ALL', name: '세 병원 미귀가자 일동', dept: '은목의원·종합·대학', room: '통합', status: '퇴원 결재 대기', modified: '2004.11.21' }
    ],
    cctvAnomalies: [
      { id: 'cctv_u_closed_15', cam: 'u_closed', triggerAtVisitor: 1, title: '폐쇄된 병동의 문이 열림', desc: '16번 채널 폐쇄 병동 복도에 새벽 빛이 비칩니다.', lore: 'a59' }
    ],
    phoneEvents: [
      { id: 'ph_d15_1', triggerAtVisitor: 2, caller: '은목의원·종합병원 공동 회선', text: '당직자님, 세 병원의 기록이 모두 연결되었습니다. 이제 마지막 퇴원 수속만 남았습니다.', voice: 'university/ph_d15_1.mp3', eerie: false, lore: 'a60' }
    ],
    paEvents: [
      { id: 'pa_d15_1', triggerAtVisitor: 3, title: '은목대학교 의료원 새벽 안내', text: '당직자 선생님, 이제 모든 환자의 퇴원 수속이 완료되었습니다. 수고하셨습니다.', voice: 'university/pa_d15_1.mp3', anomalous: false }
    ],
    visitors: [
      {
        id: 'v_d15_1', charId: 'u_dir_true', name: '은목 원로 교수', title: '진실의 증인 · 원로 교수',
        time: '22:20', verdict: 'pass', role: 'staff',
        doc: { regNo: 'UH-EM-000', name: '은목 원로 교수', dept: '명예교수', date: '2004.11.21', seal: '은목대 의료원' },
        lines: ['10년 전 그날 밤, 우리가 덮었던 진실을 자네가 모두 찾아냈군. 이제 마지막 열쇠를 넘겨주겠네.'],
        questions: [{ q: '저도 1994년에 여기 있었나요?', a: '그래. 기억을 잃고 당직자로 돌아온 마지막 생존자였지.' }]
      },
      {
        id: 'v_d15_2', charId: 'u_self_rec', name: '당직자 본인 기록', title: '명부 속 플레이어',
        time: '23:10', verdict: 'pass', role: 'patient', lore: 'a57', evidence: 'ev_player_record',
        doc: { regNo: 'UH-94-SELF', name: '당직자 (본인)', dept: '1994.11.21', date: '2004.11.21', seal: '은목대 의료원' },
        lines: ['환자 명부 마지막 줄에 당신의 이름이 적혀 있습니다. 수칙에 따라 이 기록을 보존하시겠습니까?'],
        questions: [{ q: '기록을 확인한다.', a: '1994년 11월 21일, 407호에서 구조된 유일한 생존자. 이제 기억이 돌아옵니다.' }]
      },
      {
        id: 'v_d15_3', charId: 'u_final_rep', name: '미귀가 환자 대표', title: '퇴원하지 못한 사람들',
        time: '23:55', verdict: 'pass', role: 'patient', lore: 'a60', evidence: 'ev_three_hospitals',
        doc: { regNo: 'UH-94-ALL', name: '미귀가 환자 일동', dept: '세 병원 통합 퇴원', date: '2004.11.21', seal: '은목대 의료원' },
        lines: ['10년 동안 아무도 우리의 퇴원 도장을 찍어 주지 않았습니다. 이제 집으로 돌아가도 될까요?'],
        questions: [{ q: '정식 퇴원 수속을 밟아 드립니다.', a: '감사합니다, 당직자님. 이제 당신도 함께 밖으로 나가실 수 있습니다.' }]
      }
    ]
  }
];
