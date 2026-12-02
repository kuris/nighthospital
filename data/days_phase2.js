/* =========================================================
 *  2차 의료기관 (은목종합병원) DAY 4~8 시나리오 — 심야 병동
 * ========================================================= */
window.DAYS_PHASE2 = [
  {
    id: 4,
    hospital: 'general',
    hanja: 'DAY 4',
    title: '4일차 — 첫 입원 환자',
    date: '2004.11.08 (월)',
    sub: '2차 은목종합병원 · 환자 팔찌 · 입퇴원 기록 · 호출벨',
    story: '1차 의원의 의뢰서 사건 이후, 당신은 지역 종합병원인 은목종합병원 원무·당직실로 발령받았습니다. 오늘부터 환자 인식 팔찌, 병실 호출벨, 구형 OCS 화면을 함께 관리합니다.',
    events: [
      '환자 인식 팔찌는 확대경(M)으로 세밀하게 대조할 수 있습니다.',
      '병실 호출벨이 울리면 공실 여부를 먼저 확인하세요.'
    ],
    rules: [
      { text: '환자 인식 팔찌의 등록번호와 OCS 입원 기록이 다르면 이상현상으로 보고하십시오.', isNew: true },
      { text: '퇴원 완료 상태이거나 존재하지 않는 병실(407호 등)의 호출벨은 즉시 이상현상으로 기록하십시오.', isNew: true },
      { text: 'CCTV 8채널과 응급실 출입 기록을 수시로 확인하십시오.', isNew: true }
    ],
    registry: [
      { name: '윤재혁', regNo: 'GH-DOC-102', dept: '응급의학과', status: '당직 근무' },
      { name: '강소영', regNo: 'GH-RES-204', dept: '전공의', status: '당직 근무' },
      { name: '김하은', regNo: 'GH-NUR-118', dept: '응급실 간호사', status: '근무 중' },
      { name: '차서연', regNo: 'GH-04-302', dept: '302호 입원', status: '정상 입원' }
    ],
    ocsRecords: [
      { regNo: 'GH-04-302', name: '차서연', room: '302호', admit: '2004.11.06', discharge: '-', note: '정상 입원 중' },
      { regNo: 'GH-94-0407', name: '임지혜', room: '407호(폐쇄)', admit: '1999.04.07', discharge: '미상', note: '퇴원 기록 없음' }
    ],
    callbellEvents: [
      { id: 'cb_d4_1', room: '302호', patient: '차서연', valid: true, triggerAtVisitor: 1, text: '수액 교체 문의 (정상 호출)' },
      { id: 'cb_d4_2', room: '407호', patient: '공실', valid: false, triggerAtVisitor: 3, text: '폐쇄 병실 호출벨 연속 점등', lore: 'a12' }
    ],
    cctvAnomalies: [
      { id: 'cctv_g_er_4', cam: 'g_er', triggerAtVisitor: 2, title: '체온 없는 응급실 방문자', desc: '구급차 없이 걸어 들어온 방문객이 자동문을 통과하지 않고 서 있습니다.', lore: 'a12' }
    ],
    phoneEvents: [
      { id: 'ph_d4_1', triggerAtVisitor: 2, caller: '박지현 간호사 (4층 스테이션)', text: '당직실이죠? 방금 4층 공실들에서 호출벨이 순서대로 울렸어요. 명부 먼저 확인해 주세요.', voice: 'general/ph_d4_1.mp3', eerie: false }
    ],
    paEvents: [],
    visitors: [
      {
        id: 'v_d4_1', charId: 'g_er_doc', name: '윤재혁', title: '응급실 의사 · 윤재혁',
        time: '22:10', verdict: 'pass', role: 'staff',
        doc: { regNo: 'GH-DOC-102', name: '윤재혁', dept: '응급의학과', date: '2004.11.08', seal: '은목종합병원' },
        wristband: { regNo: 'GH-DOC-102', name: '윤재혁', room: 'ER 당직실', valid: true },
        lines: ['새로 오신 당직자분이시죠? 오늘 밤 4층 호출벨이 예민하니 공실 기록 꼭 대조하세요.'],
        questions: [{ q: '407호도 입원실인가요?', a: '아니요, 수년 전에 폐쇄됐습니다. 거기서 울리는 벨은 정상이 아닙니다.' }]
      },
      {
        id: 'v_d4_2', charId: 'g_er_n', name: '김하은', title: '응급실 간호사 · 김하은',
        time: '22:45', verdict: 'pass', role: 'staff',
        doc: { regNo: 'GH-NUR-118', name: '김하은', dept: '응급실', date: '2004.11.08', seal: '은목종합병원' },
        wristband: { regNo: 'GH-NUR-118', name: '김하은', room: 'ER', valid: true },
        lines: ['응급실 야간 인계 서류입니다. 오늘 자정 이후엔 구급차 외 출입자 신원 꼭 확인해 주세요.'],
        questions: [{ q: '특이 환자가 있었나요?', a: '조금 전 팔찌 번호가 1차 의원 시절 번호로 찍힌 환자가 보여서 확인 중이에요.' }]
      },
      {
        id: 'v_d4_3', charId: 'g_pat_f1', name: '차서연', title: '302호 환자 · 차서연',
        time: '23:20', verdict: 'anomaly', anomaly: true, form: 'anomaly', lore: 'a17',
        doc: { regNo: 'GH-04-302', name: '차서연', dept: '302호', date: '2004.11.08', seal: '은목종합병원' },
        wristband: { regNo: '04-1101-09 (유나영)', name: '차서연', room: '302호', valid: false, hiddenText: '1차 은목의원 04-1101-09' },
        lines: ['목이 말라서 물 좀 받으러 나왔어요. 제 팔찌 확인하시면 되나요?'],
        questions: [{ q: '팔찌 번호가 다른 사람인데요?', a: '...이상하네요. 아까 간호사님이 채워주신 건데.' }]
      },
      {
        id: 'v_d4_4', charId: 'g_adm1', name: '신혜원', title: '원무과 직원 · 신혜원',
        time: '23:50', verdict: 'pass', role: 'staff',
        doc: { regNo: 'GH-ADM-005', name: '신혜원', dept: '원무과', date: '2004.11.08', seal: '은목종합병원' },
        wristband: { regNo: 'GH-ADM-005', name: '신혜원', room: '원무과', valid: true },
        lines: ['야간 수납 정산 끝났습니다. OCS 화면에서 1990년대 미종결 기록이 보이면 절대 삭제하지 마시고 보고해 주세요.'],
        questions: [{ q: '미종결 기록이 많나요?', a: '생각보다 많아요. 특히 407호 관련 기록들이요.' }]
      }
    ]
  },
  {
    id: 5,
    hospital: 'general',
    hanja: 'DAY 5',
    title: '5일차 — 비어 있는 407호',
    date: '2004.11.09 (화)',
    sub: '2차 은목종합병원 · 407호 호출벨 및 병동 감시',
    story: '입원 명부상 분명히 비어 있는 407호에서 호출벨이 멈추지 않습니다. 엘리베이터는 4층과 지하 사이를 혼자 오가고, 보호자의 전화가 반복해서 걸려옵니다.',
    events: [
      '407호 호출벨 발신 로그를 확인하세요.',
      '엘리베이터와 2층 병동 CCTV를 주시하세요.'
    ],
    rules: [
      { text: '비어 있는 407호 호출벨은 응답 후 즉시 이상현상으로 기록하십시오.', isNew: true },
      { text: '같은 내용으로 반복 걸려 오는 보호자 전화는 출입 기록 확인 후 차단하십시오.', isNew: true },
      { text: '혼자 움직이는 휠체어나 엘리베이터가 보이면 셔터를 잠그십시오.', isNew: true }
    ],
    registry: [
      { name: '유성민', regNo: 'GH-04-205', dept: '205호 입원', status: '정상 입원' },
      { name: '서준호', regNo: 'GH-04-310', dept: '310호 입원', status: '거울 이상 의심' },
      { name: '문영희', regNo: 'VIS-1109', dept: '보호자', status: '면회 제한' }
    ],
    ocsRecords: [
      { regNo: 'GH-04-205', name: '유성민', room: '205호', admit: '2004.11.07', discharge: '-', note: '정형외과 정상 입원' },
      { regNo: 'GH-94-0407', name: '407호 미상', room: '407호(폐쇄)', admit: '1994.11.21', discharge: '-', note: '출입 금지' }
    ],
    callbellEvents: [
      { id: 'cb_d5_407', room: '407호', patient: '공실 (비어 있음)', valid: false, triggerAtVisitor: 1, text: '407호에서 호출벨이 울립니다.', lore: 'a11', evidence: 'ev_407_bell' }
    ],
    cctvAnomalies: [
      { id: 'cctv_g_ward2_5', cam: 'g_ward2', triggerAtVisitor: 1, title: '빈 휠체어', desc: '2층 복도에서 아무도 타지 않은 휠체어가 굴러갑니다.', lore: 'a15' },
      { id: 'cctv_g_elev_5', cam: 'g_elev', triggerAtVisitor: 3, title: '혼자 움직이는 엘리베이터', desc: '운행 정지된 엘리베이터가 4층에서 열렸습니다.', lore: 'a16' }
    ],
    phoneEvents: [
      { id: 'ph_d5_1', triggerAtVisitor: 2, caller: '문영희 (보호자)', text: '407호 면회 왔는데 왜 문을 안 열어주시나요? 아까도 전화드렸잖아요.', voice: 'general/ph_d5_1.mp3', eerie: true, lore: 'a23' }
    ],
    paEvents: [],
    visitors: [
      {
        id: 'v_d5_1', charId: 'g_pat_m2', name: '유성민', title: '205호 환자 · 유성민',
        time: '22:15', verdict: 'pass', role: 'patient',
        doc: { regNo: 'GH-04-205', name: '유성민', dept: '205호', date: '2004.11.09', seal: '은목종합병원' },
        wristband: { regNo: 'GH-04-205', name: '유성민', room: '205호', valid: true },
        lines: ['바람 좀 쐬고 들어가는 길입니다. 그런데 4층 쪽에서 자꾸 벨 소리가 들리네요.'],
        questions: [{ q: '누구와 마주치셨나요?', a: '빈 휠체어가 복도 끝으로 굴러가는 걸 본 것 같아서 소름이 돋았습니다.' }]
      },
      {
        id: 'v_d5_2', charId: 'g_fac1', name: '오덕배', title: '시설관리 · 오덕배',
        time: '22:50', verdict: 'pass', role: 'staff',
        doc: { regNo: 'GH-FAC-012', name: '오덕배', dept: '시설관리', date: '2004.11.09', seal: '은목종합병원' },
        wristband: { regNo: 'GH-FAC-012', name: '오덕배', room: '기계실', valid: true },
        lines: ['엘리베이터 전원 확인했는데 4층 리미트 스위치가 혼자 눌려요. CCTV 보이면 셔터 잠그세요.'],
        questions: [{ q: '407호는 어떤 방이었죠?', a: '10년 전에 대학병원에서 옮겨 온 환자들 격리하던 방이에요.' }]
      },
      {
        id: 'v_d5_3', charId: 'g_guard_f', name: '문영희', title: '보호자 · 문영희',
        time: '23:25', verdict: 'deny', anomaly: true, form: 'anomaly', lore: 'a23',
        doc: { regNo: 'VIS-1109', name: '문영희', dept: '407호 면회', date: '2004.11.09', seal: '' },
        wristband: { regNo: 'VIS-94-407', name: '문영희', room: '407호 보호자', valid: false },
        lines: ['제 아들이 407호에 있어요. 조금 전에도 전화드렸는데 왜 출입을 막으시나요?'],
        questions: [{ q: '아드님 입원 연도가 언제인가요?', a: '1994년... 아뇨, 바로 지난주였어요.' }]
      },
      {
        id: 'v_d5_4', charId: 'g_n_m1', name: '송민재', title: '남성 간호사 · 송민재',
        time: '23:55', verdict: 'pass', role: 'staff',
        doc: { regNo: 'GH-NUR-140', name: '송민재', dept: '병동간호', date: '2004.11.09', seal: '은목종합병원' },
        wristband: { regNo: 'GH-NUR-140', name: '송민재', room: '3층 스테이션', valid: true },
        lines: ['3층 순찰 이상 없습니다. 내일 영상의학과 X-Ray 필름 대조가 예정되어 있으니 조명판 켜두세요.'],
        questions: [{ q: '수고 많으십니다.', a: '당직자님도 조심하세요. 새벽엔 복도 불이 가끔 나갑니다.' }]
      }
    ]
  },
  {
    id: 6,
    hospital: 'general',
    hanja: 'DAY 6',
    title: '6일차 — 엑스레이 속 그림자',
    date: '2004.11.10 (수)',
    sub: '2차 은목종합병원 · 이중 X-Ray 필름 감식 & OCS 퇴원 대조',
    story: '영상의학과 조명판 위에서 현재 필름과 1994년 필름을 겹쳐 보자 설명할 수 없는 두 번째 형체가 드러납니다. 한편 어제 퇴원한 환자가 다시 원무과 앞에 서 있습니다.',
    events: [
      'X-Ray 이중 조명판에서 과거 필름과 현재 필름을 겹쳐 비교하세요.',
      '전원이 꺼진 방송 장치에서 오래된 테이프 소리가 들리면 즉시 차단하세요.'
    ],
    rules: [
      { text: 'X-Ray 이중 필름 비교에서 두 번째 형체나 병실 번호가 보이면 이상현상으로 보고하십시오.', isNew: true },
      { text: 'OCS상 이미 퇴원 처리되었거나 입원일이 1994년인 방문객은 기록 보류 또는 보고하십시오.', isNew: true },
      { text: '비정상 병동 안내 방송은 즉시 방송 강제 차단 버튼으로 끄십시오.', isNew: true }
    ],
    registry: [
      { name: '남기훈', regNo: 'GH-RAD-033', dept: '영상의학과', status: '당직 근무' },
      { name: '권태영', regNo: 'GH-04-308', dept: '308호', status: '어제 퇴원 완료' },
      { name: '허진우', regNo: 'GH-94-407', dept: '폐쇄 병실', status: '사망/종결' },
      { name: '나윤서', regNo: 'VIS-1110', dept: '산부인과 보호자', status: '정상 출입' }
    ],
    ocsRecords: [
      { regNo: 'GH-04-308', name: '권태영', room: '308호', admit: '2004.11.03', discharge: '2004.11.09', note: '퇴원 수속 완료' },
      { regNo: 'GH-94-407', name: '허진우', room: '407호', admit: '1994.11.10', discharge: '2004.11.10(자동연장)', note: '수정 이력 이상' }
    ],
    callbellEvents: [],
    cctvAnomalies: [
      { id: 'cctv_g_xray_6', cam: 'g_xray', triggerAtVisitor: 2, title: '영상의학과 앞 그림자', desc: '조명판 불빛 너머로 문 앞에 서 있는 형체가 비칩니다.', lore: 'a18' }
    ],
    phoneEvents: [],
    paEvents: [
      { id: 'pa_d6_1', triggerAtVisitor: 2, title: '구형 병동 안내 방송', text: '407호 보호자께서는 지금 즉시 간호사실로 와 주시기 바랍니다.', voice: 'general/pa_d6_1.mp3', anomalous: true, lore: 'a26' }
    ],
    visitors: [
      {
        id: 'v_d6_1', charId: 'g_rad1', name: '남기훈', title: '영상의학과 · 남기훈',
        time: '22:15', verdict: 'pass', role: 'staff',
        doc: { regNo: 'GH-RAD-033', name: '남기훈', dept: '영상의학과', date: '2004.11.10', seal: '은목종합병원' },
        wristband: { regNo: 'GH-RAD-033', name: '남기훈', room: '영상의학과', valid: true },
        lines: ['조명판에 1994년 필름 세트를 올려뒀습니다. 현재 필름이랑 겹쳐 보시면 이상한 게 보일 겁니다.'],
        questions: [{ q: '무엇이 보이나요?', a: '사람 등 뒤에 누군가 한 명 더 서 있는 것처럼 찍혀 있어요.' }]
      },
      {
        id: 'v_d6_2', charId: 'g_pat_f2', name: '나윤서', title: '보호자 · 나윤서',
        time: '22:45', verdict: 'pass', role: 'patient',
        doc: { regNo: 'VIS-1110', name: '나윤서', dept: '산부인과 보호자', date: '2004.11.10', seal: '은목종합병원' },
        wristband: { regNo: 'VIS-1110', name: '나윤서', room: '210호 보호자', valid: true },
        lines: ['산모 물품만 두고 바로 내려가는 길입니다. 방금 방송 소리가 너무 무서웠어요.'],
        questions: [{ q: '정상 출입증 확인됐습니다.', a: '감사합니다. 빨리 집에 가야겠어요.' }]
      },
      {
        id: 'v_d6_3', charId: 'g_disch', name: '권태영', title: '퇴원 환자 · 권태영',
        time: '23:20', verdict: 'deny', anomaly: true, form: 'ghost', lore: 'a13',
        doc: { regNo: 'GH-04-308', name: '권태영', dept: '308호', date: '2004.11.09', seal: '' },
        wristband: { regNo: 'GH-04-308', name: '권태영', room: '퇴원 완료', valid: false },
        lines: ['분명 어제 퇴원했는데 정문을 나가면 다시 여기 로비로 돌아와 있어요.'],
        questions: [{ q: '퇴원 확인서에 서명하셨나요?', a: '글쎄요... 서명란이 자꾸 빈칸으로 돌아가요.' }]
      },
      {
        id: 'v_d6_4', charId: 'g_closed_p', name: '허진우', title: '폐쇄 병실 인물 · 허진우',
        time: '23:55', verdict: 'anomaly', anomaly: true, form: 'wonhon', lore: 'a18', evidence: 'ev_xray_shadow',
        doc: { regNo: 'GH-94-407', name: '허진우', dept: '407호', date: '1994.11.10', seal: '' },
        wristband: { regNo: 'GH-94-407', name: '허진우', room: '407호(폐쇄)', valid: false },
        xray: { id: 'xr_d6_dual', label: '허진우 이중 필름 비교', anomalous: true, dual: true, clueX: 52, clueY: 48, hint: '이중 필름 겹침 시 두 번째 형체 및 407 각인 확인', lore: 'a18' },
        lines: ['제 엑스레이 필름을 조명판에 겹쳐 보셨나요? 아직 병실 번호가 남아 있을 텐데요.'],
        questions: [{ q: '1994년 기록이 왜 아직 갱신되죠?', a: '누군가 자정마다 우리 기록을 되돌려 놓고 있으니까요.' }]
      }
    ]
  },
  {
    id: 7,
    hospital: 'general',
    hanja: 'DAY 7',
    title: '7일차 — 퇴원 기록이 없는 사람',
    date: '2004.11.11 (목)',
    sub: '2차 은목종합병원 · OCS 수정 이력 & 1차 의원 연계',
    story: '1차 은목의원에서 만났던 환자가 종합병원에 다시 나타나고, 직원 명부에 없는 간호사가 3층 복도를 순찰합니다. 감식기 속 거울에는 1994년의 모습이 비칩니다.',
    events: [
      '구형 OCS에서 수정 이력과 입원 기록을 확인하세요.',
      '빈 검사실에서 출력되는 라벨에 주의하세요.'
    ],
    rules: [
      { text: '직원 명부에 없는 의료진은 즉시 이상현상으로 보고하십시오.', isNew: true },
      { text: '감식기(M)로 비추었을 때 복장이나 시대가 다르면 이상현상으로 보고하십시오.', isNew: true }
    ],
    registry: [
      { name: '정우성', regNo: '04-1103-03', dept: '1차 의원 연계', status: '정상 내원' },
      { name: '조은숙', regNo: 'GH-NUR-001', dept: '수간호사', status: '당직' },
      { name: '이수빈', regNo: 'GH-LAB-019', dept: '임상병리사', status: '22:30 퇴근' }
    ],
    ocsRecords: [
      { regNo: '04-1103-03', name: '정우성', room: '외래 연계', admit: '1994.05.12', discharge: '2004.11.11', note: '은목의원 기록 연동' },
      { regNo: 'GH-99-0407', name: '임지혜', room: '407호', admit: '1999.04.07', discharge: '없음', note: '자정 자동 갱신 로그' }
    ],
    callbellEvents: [
      { id: 'cb_d7_1', room: '407호', patient: '임지혜', valid: false, triggerAtVisitor: 3, text: '407호 호출 — 퇴원 기록 없음', lore: 'a14' }
    ],
    cctvAnomalies: [
      { id: 'cctv_g_ward3_7', cam: 'g_ward3', triggerAtVisitor: 1, title: '움직이는 링거대', desc: '3층 복도에서 빈 링거대가 계단 쪽으로 이동합니다.', lore: 'a27' },
      { id: 'cctv_g_ward4_7', cam: 'g_ward4', triggerAtVisitor: 3, title: '병실 밖에 서 있는 사람', desc: '407호 문 앞에서 미동 없는 그림자가 서 있습니다.', lore: 'a24' }
    ],
    phoneEvents: [
      { id: 'ph_d7_1', triggerAtVisitor: 2, caller: '안재현 (전산실)', text: '새벽 3시마다 누군가 과거 입원 기록을 수정하고 있어요. 로그를 증거로 저장해 두세요.', voice: 'general/ph_d7_1.mp3', eerie: false, lore: 'a21', evidence: 'ev_ocs_edit' }
    ],
    paEvents: [],
    visitors: [
      {
        id: 'v_d7_1', charId: 'g_re_pat', name: '정우성', title: '1차 의원 연계 · 정우성',
        time: '22:20', verdict: 'pass', role: 'patient',
        doc: { regNo: '04-1103-03', name: '정우성', dept: '정형외과', date: '2004.11.11', seal: '은목의원' },
        wristband: { regNo: '04-1103-03', name: '정우성', room: '외래 확인', valid: true },
        lines: ['은목의원에서 보던 당직자분이네요? 저도 여기 기록 확인하러 왔어요.'],
        questions: [{ q: '의원 기록이 여기에도 있나요?', a: '네, 사실 두 병원이 예전부터 같은 전산망을 썼다더군요.' }]
      },
      {
        id: 'v_d7_2', charId: 'g_lab_f', name: '이수빈', title: '임상병리사 · 이수빈',
        time: '22:50', verdict: 'pass', role: 'staff',
        doc: { regNo: 'GH-LAB-019', name: '이수빈', dept: '진단검사의학과', date: '2004.11.11', seal: '은목종합병원' },
        wristband: { regNo: 'GH-LAB-019', name: '이수빈', room: '검사실', valid: true },
        lines: ['퇴근하기 전에 들렀어요. 제가 나간 뒤 검사실 프린터가 혼자 돌아가면 전원 뽑아 주세요.'],
        questions: [{ q: '무슨 라벨이 나오나요?', a: '407호라고 적힌 라벨이 계속 출력돼요.', lore: 'a20' }]
      },
      {
        id: 'v_d7_3', charId: 'g_pat_m1', name: '서준호', title: '310호 환자 · 서준호',
        time: '23:25', verdict: 'anomaly', anomaly: true, form: 'anomaly', lore: 'a25',
        doc: { regNo: 'GH-04-310', name: '서준호', dept: '310호', date: '2004.11.11', seal: '은목종합병원' },
        wristband: { regNo: 'GH-04-310', name: '서준호', room: '310호', valid: true },
        lines: ['복도 유리에 비친 제 모습이 왜 1994년 양복 차림으로 보일까요?'],
        questions: [{ q: '감식기로 확인해 보겠습니다.', a: '유리 너머에서는 제가 여기 없는 사람처럼 보이나요?' }]
      },
      {
        id: 'v_d7_4', charId: 'g_ghost_n', name: '미등록 간호사', title: '명부 외 간호사',
        time: '23:55', verdict: 'anomaly', anomaly: true, form: 'ghost', lore: 'a22',
        doc: { regNo: 'GH-94-NUR', name: '미등록 간호사', dept: '구관 병동', date: '1994.11.11', seal: '' },
        wristband: { regNo: 'GH-94-NUR', name: '미등록', room: '구관', valid: false },
        lines: ['4층 순찰 교대 시간입니다. 당직실 열쇠를 넘겨주시겠어요?'],
        questions: [{ q: '인사 명부에 성함이 없습니다.', a: '1994년 명부를 보시면 맨 위에 적혀 있을 텐데요.' }]
      }
    ]
  },
  {
    id: 8,
    hospital: 'general',
    hanja: 'DAY 8',
    title: '8일차 — 폐쇄된 병동',
    date: '2004.11.12 (금)',
    sub: '2차 은목종합병원 · 지하 연결 통로 & 대학병원 발령',
    story: '종합병원 마지막 밤. 단전된 폐쇄 병동 창문에 불이 켜지고, 지하 복도로 점검 나간 직원이 돌아오지 않습니다. 모든 흔적은 은목대학교 의료원으로 향합니다.',
    events: [
      '지하 복도(CAM 08)와 원무과(CAM 02)의 이상현상을 확인하세요.',
      '오늘 근무를 마치면 3차 은목대학교 의료원이 해금됩니다.'
    ],
    rules: [
      { text: '단전된 폐쇄 병실이나 원무과 빈 PC에서 이상현상이 보이면 즉시 기록하십시오.', isNew: true },
      { text: '사원증 소속이 은목대학교 의료원(1994)인 인물은 이상현상으로 보고하십시오.', isNew: true }
    ],
    registry: [
      { name: '강소영', regNo: 'GH-RES-204', dept: '전공의', status: '당직 근무' },
      { name: '장현우', regNo: 'GH-DOC-011', dept: '내과 과장', status: '야간 회진' },
      { name: '백승호', regNo: 'GH-VP-002', dept: '부원장', status: '발령 결재' },
      { name: '최영민', regNo: 'GH-FAC-021', dept: '시설관리', status: '지하 점검 후 미복귀' }
    ],
    ocsRecords: [
      { regNo: 'GH-TUNNEL-94', name: '지하 연결 통로', room: 'B2 -> 대학병원', admit: '1994.01.01', discharge: '폐쇄', note: '구관 연구동 직결' }
    ],
    callbellEvents: [
      { id: 'cb_d8_1', room: '407호', patient: '사라지는 번호', valid: false, triggerAtVisitor: 2, text: '407호 표시등이 깜빡이다 사라집니다.', lore: 'a28' }
    ],
    cctvAnomalies: [
      { id: 'cctv_g_admin_8', cam: 'g_admin', triggerAtVisitor: 1, title: '과거 기록을 수정하는 사람', desc: '빈 원무과 PC 모니터의 커서가 혼자 움직입니다.', lore: 'a29' },
      { id: 'cctv_g_base_8', cam: 'g_base', triggerAtVisitor: 3, title: '지하 복도에서 돌아오지 않는 직원', desc: '지하 통로 끝에서 실종된 직원의 작업복이 보입니다.', lore: 'a30', evidence: 'ev_tunnel_key' }
    ],
    phoneEvents: [],
    paEvents: [],
    visitors: [
      {
        id: 'v_d8_1', charId: 'g_res_f', name: '강소영', title: '전공의 · 강소영',
        time: '22:15', verdict: 'pass', role: 'staff',
        doc: { regNo: 'GH-RES-204', name: '강소영', dept: '내과 전공의', date: '2004.11.12', seal: '은목종합병원' },
        wristband: { regNo: 'GH-RES-204', name: '강소영', room: '의국', valid: true },
        lines: ['어제 확인한 X-Ray 데이터가 1994년 은목대학교 의료원 파일과 똑같아요. 그쪽도 뭔가 숨기고 있어요.'],
        questions: [{ q: '대학병원과 연결되어 있나요?', a: '지하 구관 통로로 예전엔 이어져 있었다고 들었습니다.' }]
      },
      {
        id: 'v_d8_2', charId: 'g_unk_med', name: '고아라', title: '미확인 의료진 · 고아라',
        time: '22:50', verdict: 'anomaly', anomaly: true, form: 'anomaly', lore: 'a19',
        doc: { regNo: 'UH-94-DOC09', name: '고아라', dept: '은목대학교 의료원', date: '1994.11.12', seal: '' },
        wristband: { regNo: 'UH-94-DOC09', name: '고아라', room: '폐쇄 병동', valid: false },
        lines: ['폐쇄 병동에 불이 켜져 있길래 올라왔습니다. 대학병원에서 오신 분인가요?'],
        questions: [{ q: '사원증 소속이 다른데요.', a: '어차피 다음 주엔 거기서 만나게 될 텐데요.' }]
      },
      {
        id: 'v_d8_3', charId: 'g_base_st', name: '최영민', title: '지하 실종 직원 · 최영민',
        time: '23:25', verdict: 'deny', anomaly: true, form: 'ghost', lore: 'a30',
        doc: { regNo: 'GH-FAC-021', name: '최영민', dept: '시설관리', date: '2004.11.12', seal: '은목종합병원' },
        wristband: { regNo: 'GH-FAC-021', name: '최영민', room: '지하 통로', valid: false },
        lines: ['...지하 통로 문이 열려 있어서 들어가 봤는데, 반대편이 은목대 의료원 영안실 옆이었습니다.'],
        questions: [{ q: '지금 밖에서 오신 건가요?', a: '글쎄요... 제가 아직 지하에 남아 있는 것 같기도 합니다.' }]
      },
      {
        id: 'v_d8_4', charId: 'g_dir', name: '백승호', title: '부원장 · 백승호',
        time: '23:55', verdict: 'pass', role: 'staff',
        doc: { regNo: 'GH-VP-002', name: '백승호', dept: '병원장실', date: '2004.11.12', seal: '은목종합병원' },
        wristband: { regNo: 'GH-VP-002', name: '백승호', room: '부원장실', valid: true },
        lines: ['고생 많았네. 다음 주부터는 은목대학교 의료원 중앙관제실 야간 당직으로 발령 났네. 거기서 마무리하게.'],
        questions: [{ q: '407호 문제는 어떻게 되죠?', a: '대학병원에 가면... 모든 기록의 원본을 보게 될 걸세.' }]
      }
    ]
  }
];
