/* =========================================================
 *  1차 의료기관 (은목의원) DAY 1~3 시나리오 — 심야 병동
 * ========================================================= */
window.DAYS_PHASE1 = [
  {
    id: 1,
    hospital: 'clinic',
    hanja: 'DAY 1',
    title: '1일차 — 마지막 접수 환자',
    date: '2004.11.01 (월)',
    sub: '1차 은목의원 · 기본 접수 및 종이 차트 대조',
    story: '2004년 11월 1일 밤 10시. 동네의 작은 은목의원에서 첫 야간 당직을 시작합니다. 원장과 직원들이 퇴근한 뒤, 남아 있는 환자 확인과 야간 접수 처리를 맡게 됩니다.',
    events: [
      '의원 내선 전화가 대기 중입니다.',
      '종이 차트와 당일 접수 명부를 나란히 놓고 대조하세요.'
    ],
    rules: [
      { text: '방문객의 성명과 등록번호는 당일 접수 명부와 반드시 대조하십시오.', isNew: true },
      { text: '접수번호 0번이거나 성명란이 공란인 접수증은 즉시 이상현상으로 보고하십시오.', isNew: true },
      { text: '종이 차트의 진료 날짜가 2004년이 아닌 경우 기록 보류 처리하십시오.', isNew: true }
    ],
    registry: [
      { name: '오만식', regNo: '04-1101-01', dept: '내과', status: '접수 완료' },
      { name: '이도현', regNo: '04-1101-02', dept: '정형외과', status: '접수 완료' },
      { name: '서윤아', regNo: 'STAFF-02', dept: '간호사', status: '22:00 퇴근' },
      { name: '강태섭', regNo: 'STAFF-01', dept: '원장', status: '22:10 퇴근' }
    ],
    cctvAnomalies: [
      { id: 'cctv_c_wait_1', cam: 'c_wait', triggerAtVisitor: 2, title: '진료가 끝나지 않는 환자', desc: '수납을 마친 환자가 대기실 구석 의자에 계속 앉아 있습니다.', lore: 'a03' }
    ],
    phoneEvents: [
      { id: 'ph_d1_1', triggerAtVisitor: 1, caller: '강태섭 원장 (외부)', text: '오늘 첫 당직이죠? 혹시 접수번호 0번을 들고 오는 사람이 있으면 절대 진료실로 들여보내지 마세요.', voice: 'clinic/ph_d1_1.mp3', eerie: false }
    ],
    paEvents: [],
    visitors: [
      {
        id: 'v_d1_1', charId: 'c_reg1', name: '오만식', title: '단골 환자 · 오만식',
        time: '22:10', verdict: 'pass', role: 'patient',
        doc: { regNo: '04-1101-01', name: '오만식', dept: '내과', date: '2004.11.01', seal: '은목의원' },
        chart: { pages: ['2004.11.01 혈압약 재처방 확인', '특이사항 없음. 귀가 예정.'], date: '2004.11.01' },
        lines: ['아이고, 처방전 하나만 받아 가면 돼요. 오늘 1번으로 접수했수다.'],
        questions: [{ q: '진료는 끝났나요?', a: '네, 원장님이 아까 다 봐주셨어요. 종이만 받아 가면 됩니다.' }]
      },
      {
        id: 'v_d1_2', charId: 'c_pat_m1', name: '이도현', title: '남성 환자 · 이도현',
        time: '22:35', verdict: 'pass', role: 'patient',
        doc: { regNo: '04-1101-02', name: '이도현', dept: '정형외과', date: '2004.11.01', seal: '은목의원' },
        chart: { pages: ['2004.11.01 발목 염좌 소견', '보호대 착용 후 귀가 안내.'], date: '2004.11.01' },
        lines: ['늦은 시간에 죄송합니다. 서류 확인만 부탁드립니다.'],
        questions: [{ q: '방문 시각이 늦었네요.', a: '퇴근길에 발을 접질려서 마지막으로 접수했습니다.' }]
      },
      {
        id: 'v_d1_3', charId: 'c_desk1', name: '한지민', title: '접수 직원 · 한지민',
        time: '22:50', verdict: 'pass', role: 'staff',
        doc: { regNo: 'STAFF-03', name: '한지민', dept: '원무접수', date: '2004.11.01', seal: '은목의원' },
        chart: { pages: ['야간 당직 인계 확인', '금일 정상 접수 총 12건 마감.'], date: '2004.11.01' },
        lines: ['당직자님, 오늘 마감 명부 넘기고 퇴근할게요. 0번 같은 이상한 표는 받지 마세요.'],
        questions: [{ q: '0번 표가 뭔가요?', a: '가끔 프린터에서 이름 없이 0번이 찍혀 나올 때가 있어서요...' }]
      },
      {
        id: 'v_d1_4', charId: 'c_pat_f1', name: '유나영', title: '여성 환자 · 유나영',
        time: '23:20', verdict: 'deny', anomaly: true, form: 'ghost', lore: 'a05', evidence: 'ev_chart_1994',
        doc: { regNo: '04-1101-09', name: '유나영', dept: '내과', date: '2004.11.01', seal: '은목의원' },
        chart: { pages: ['1994.11.01 은목의원 초진 기록', '특이사항: 날짜가 1994년에서 바뀌지 않음.'], date: '1994.11.01' },
        lines: ['진료 확인서를 떼러 왔어요. 오늘 날짜로 해 주시면 됩니다.'],
        questions: [{ q: '차트 날짜가 1994년인데요?', a: '...어머, 벌써 10년이 지났나요? 제 시계는 아직 94년인데.' }]
      },
      {
        id: 'v_d1_5', charId: 'c_noname', name: '미상 환자', title: '접수번호 0번 방문객',
        time: '23:55', verdict: 'anomaly', anomaly: true, form: 'wonhon', lore: 'a01',
        doc: { regNo: '00-0000-00', name: '(공란)', dept: '불명', date: '2004.11.01', seal: '' },
        chart: { pages: ['접수번호 0번', '성명 미상 · 진료실 대기 요청'], date: '1994.11.01' },
        lines: ['...저도 차례가 되었나요? 아직 진료를 받지 못했습니다.'],
        questions: [{ q: '성함이 어떻게 되시죠?', a: '명부 맨 위에... 0번으로 적혀 있을 텐데요.' }]
      }
    ]
  },
  {
    id: 2,
    hospital: 'clinic',
    hanja: 'DAY 2',
    title: '2일차 — 열세 번째 환자',
    date: '2004.11.02 (화)',
    sub: '1차 은목의원 · 전화 확인 및 접수 인원 대조',
    story: '둘째 날 밤. 접수 마감 명부에는 분명 12명의 이름만 적혀 있지만, 13번째 환자가 문을 두드립니다. 잠긴 진료실에서도 전화벨이 울리기 시작합니다.',
    events: [
      '감식기(확대경/청진)를 사용할 수 있습니다.',
      '빈 진료실의 전화에 주의하세요.'
    ],
    rules: [
      { text: '당일 접수 명부 인원(12명)을 초과하는 방문객은 이상현상으로 보고하십시오.', isNew: true },
      { text: '아무도 없는 진료실(내선 102)에서 걸려 온 전화의 지시는 따르지 마십시오.', isNew: true },
      { text: '감식기(M)로 방문객의 얼굴과 신분증을 대조하십시오.', isNew: false }
    ],
    registry: [
      { name: '박종수', regNo: '04-1102-04', dept: '보호자', status: '방문 예약' },
      { name: '김철민', regNo: 'STAFF-05', dept: '시설관리', status: '야간 점검' },
      { name: '배정훈', regNo: '94-0013-00', dept: '과거 차트', status: '전원(1994)' }
    ],
    cctvAnomalies: [
      { id: 'cctv_c_wait_2', cam: 'c_wait', triggerAtVisitor: 2, title: '혼자 움직이는 대기실 의자', desc: '대기실 의자 하나가 진료실 문 쪽으로 돌아섰습니다.', lore: 'a07' }
    ],
    phoneEvents: [
      { id: 'ph_d2_1', triggerAtVisitor: 2, caller: '진료실 내선 102 (원장실)', text: '당직자... 문 좀 열어줘. 13번째 환자가 밖에서 기다리고 있어.', voice: 'clinic/ph_d2_1.mp3', eerie: true, lore: 'a04' }
    ],
    paEvents: [
      { id: 'pa_d2_1', triggerAtVisitor: 4, title: '의원 대기실 안내', text: '마지막 13번째 환자분께서는 진료실로 들어오시기 바랍니다.', voice: 'clinic/pa_d2_1.mp3', anomalous: true }
    ],
    visitors: [
      {
        id: 'v_d2_1', charId: 'c_fac1', name: '김철민', title: '시설관리 · 김철민',
        time: '22:15', verdict: 'pass', role: 'staff',
        doc: { regNo: 'STAFF-05', name: '김철민', dept: '시설관리', date: '2004.11.02', seal: '은목의원' },
        chart: { pages: ['보일러실 배관 점검 완료', '특이사항: 진료실 전화선이 지하 구형 단자와 연결됨.'], date: '2004.11.02' },
        lines: ['보일러 점검 끝났습니다. 그런데 진료실 전화가 자꾸 혼자 울리네요.'],
        questions: [{ q: '진료실에 누가 있나요?', a: '열쇠는 내가 갖고 있는데 아무도 없어요. 절대 받지 마쇼.' }]
      },
      {
        id: 'v_d2_2', charId: 'c_guard1', name: '박종수', title: '보호자 · 박종수',
        time: '22:45', verdict: 'pass', role: 'patient',
        doc: { regNo: '04-1102-04', name: '박종수', dept: '보호자 확인', date: '2004.11.02', seal: '은목의원' },
        chart: { pages: ['아내 진료 사본 발급 요청', '본인 확인 완료.'], date: '2004.11.02' },
        lines: ['아내 예전 진료 사본을 받으러 왔습니다. 확인 부탁드립니다.'],
        questions: [{ q: '직접 오셨네요.', a: '낮에는 일하느라 도저히 시간이 안 나서요.' }]
      },
      {
        id: 'v_d2_3', charId: 'c_oldchart', name: '배정훈', title: '과거 차트 환자 · 배정훈',
        time: '23:10', verdict: 'deny', anomaly: true, form: 'anomaly', lore: 'a05',
        doc: { regNo: '94-0013-00', name: '배정훈', dept: '신경과', date: '1994.11.02', seal: '' },
        chart: { pages: ['1994년 은목대 의료원 전원 기록', '현재 미귀가 상태.'], date: '1994.11.02' },
        lines: ['제 차트 아직 여기 남아 있나요? 종합병원으로 가기 전에 들렀습니다.'],
        questions: [{ q: '언제 진료받으셨죠?', a: '1994년 11월... 바로 어제였던 것 같은데.' }]
      },
      {
        id: 'v_d2_4', charId: 'c_amnesia', name: '송미라', title: '13번째 방문객 · 송미라',
        time: '23:40', verdict: 'anomaly', anomaly: true, form: 'ghost', lore: 'a02', evidence: 'ev_13th_log',
        doc: { regNo: '04-1102-13', name: '송미라', dept: '내과', date: '2004.11.02', seal: '은목의원' },
        chart: { pages: ['접수번호 13번 (명부는 12번까지)', '필적이 1994년 기록과 일치.'], date: '2004.11.02' },
        lines: ['오늘 13번째로 접수했는데 왜 제 이름이 명부에 없나요?'],
        questions: [{ q: '어디가 불편하신가요?', a: '기억이 잘 안 나요... 그저 병원에 돌아와야 한다는 생각뿐.' }]
      }
    ]
  },
  {
    id: 3,
    hospital: 'clinic',
    hanja: 'DAY 3',
    title: '3일차 — 존재하지 않는 의뢰서',
    date: '2004.11.03 (수)',
    sub: '1차 은목의원 · X-Ray 조명판 기초 감식 & 종합병원 연계',
    story: '은목의원에서의 마지막 당직 날. X-Ray 조명판 위에 올려진 필름 속에서 설명할 수 없는 그림자가 보이고, 은목종합병원 407호로 보내는 의문의 의뢰서가 발견됩니다.',
    events: [
      'X-Ray 조명판 탭에서 필름을 직접 움직여 그림자를 확인하세요.',
      '오늘 근무를 마치면 2차 은목종합병원이 해금됩니다.'
    ],
    rules: [
      { text: 'X-Ray 조명판에서 두 번째 손이나 그림자가 보이면 즉시 이상현상으로 보고하십시오.', isNew: true },
      { text: '이미 퇴근한 직원이 복도 CCTV에 나타나면 전화를 통해 본인 여부를 확인하십시오.', isNew: true },
      { text: '타 병원 폐쇄 병동 직인이 찍힌 의뢰서는 증거로 보존하십시오.', isNew: true }
    ],
    registry: [
      { name: '정우성', regNo: '04-1103-03', dept: '정형외과', status: '정상 내원' },
      { name: '최수진', regNo: '04-1103-07', dept: '영상촬영', status: '신원 불일치 의심' },
      { name: '서윤아', regNo: 'STAFF-02', dept: '간호사', status: '22:00 퇴근 완료' },
      { name: '백하늘', regNo: '407-REF', dept: '타 병원 의뢰', status: '발행 불명' }
    ],
    cctvAnomalies: [
      { id: 'cctv_c_corr_3', cam: 'c_corridor', triggerAtVisitor: 2, title: '퇴근하지 않는 간호사', desc: '이미 퇴근한 서윤아 간호사가 진료실 앞 복도를 서성입니다.', lore: 'a09' }
    ],
    phoneEvents: [
      { id: 'ph_d3_1', triggerAtVisitor: 2, caller: '서윤아 간호사 (휴대전화)', text: '당직자님, 저 집에 도착했어요! 혹시 의원 안에 저랑 똑같은 사람이 보이면 절대 문 열어주지 마세요.', voice: 'clinic/ph_d3_1.mp3', eerie: false }
    ],
    paEvents: [],
    visitors: [
      {
        id: 'v_d3_1', charId: 'c_past1', name: '정우성', title: '과거 환자 · 정우성',
        time: '22:20', verdict: 'pass', role: 'patient',
        doc: { regNo: '04-1103-03', name: '정우성', dept: '정형외과', date: '2004.11.03', seal: '은목의원' },
        chart: { pages: ['정상 재진 환자', '은목종합병원 진료 기록 연동 확인.'], date: '2004.11.03' },
        xray: { id: 'xr_d3_norm', label: '정우성 흉부 필름', anomalous: false, hint: '정상 필름 — 특이 그림자 없음' },
        lines: ['예전 다쳤던 곳 확인하러 왔습니다. 종합병원 갈 때도 이 차트 쓰나요?'],
        questions: [{ q: '종합병원도 다니셨나요?', a: '네, 10년 전에 은목종합병원에도 잠깐 있었어요.' }]
      },
      {
        id: 'v_d3_2', charId: 'c_unk1', name: '최수진', title: '방문객 · 최수진',
        time: '22:55', verdict: 'anomaly', anomaly: true, form: 'anomaly', lore: 'a06',
        doc: { regNo: '04-1103-07', name: '최수진', dept: '영상촬영', date: '2004.11.03', seal: '은목의원' },
        chart: { pages: ['신분증 사진과 실제 안면 윤곽 불일치', 'X-Ray 필름 재확인 필요'], date: '2004.11.03' },
        xray: { id: 'xr_d3_hand', label: '최수진 필름 (조명판 확인)', anomalous: true, clueX: 68, clueY: 42, hint: '필름 우측 상단에서 두 번째 손 그림자 발견', lore: 'a08' },
        lines: ['제 엑스레이 필름만 받아 가면 됩니다. 얼굴은 왜 그렇게 쳐다보세요?'],
        questions: [{ q: '신분증 사진이 좀 다른데요.', a: '옛날에 찍은 거라 그래요. 필름이나 빨리 주세요.' }]
      },
      {
        id: 'v_d3_3', charId: 'c_nurse_stay', name: '임세희', title: '잔류 간호사 · 임세희',
        time: '23:25', verdict: 'deny', anomaly: true, form: 'ghost', lore: 'a09',
        doc: { regNo: 'STAFF-99', name: '임세희', dept: '간호과', date: '1994.11.03', seal: '' },
        chart: { pages: ['인사 명부 미등록 직원', '원장 확인 결과 해당 간호사 없음.'], date: '1994.11.03' },
        lines: ['수고하시네요. 저도 마저 정리하고 나갈게요.'],
        questions: [{ q: '성함이 명부에 없는데요?', a: '아직 전산에 안 올라갔나 보죠. 전 10년째 여기 있었는데.' }]
      },
      {
        id: 'v_d3_4', charId: 'c_ref1', name: '백하늘', title: '의뢰 환자 · 백하늘',
        time: '23:55', verdict: 'anomaly', anomaly: true, form: 'wonhon', lore: 'a10', evidence: 'ev_referral_407',
        doc: { regNo: '407-REF', name: '백하늘', dept: '은목종합병원 407호', date: '2004.11.08', seal: '폐쇄병동' },
        chart: { pages: ['은목종합병원 407호 전원 의뢰서', '발행일: 2004.11.08 (미래 날짜)'], date: '2004.11.08' },
        lines: ['이 의뢰서를 은목종합병원 407호에 전해 주세요. 다음 주부터 거기 계실 거잖아요.'],
        questions: [{ q: '제가 종합병원으로 간다는 걸 어떻게 아시죠?', a: '거기 407호에서 이미 기다리고 있거든요.' }]
      }
    ]
  }
];
