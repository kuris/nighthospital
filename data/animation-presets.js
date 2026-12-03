/* =========================================================
 *  NIGHT SERIES 공통 방문객 등장·공간 연출 프리셋 (데이터 기반)
 *  - NIGHT HOSPITAL / NIGHT SCHOOL / NIGHT APARTMENT 등 공용 설계
 *  - 정답/이상현상 스포일러 없이 캐릭터 성격·상황에 맞는 연출 배정
 * ========================================================= */
window.ANIMATION_PRESETS = (() => {
  const PATTERNS = {
    NORMAL: {
      id: 'NORMAL',
      speed: 'normal',
      silenceMs: 140,
      approachMs: 420,
      knockCount: 0,
      hesitateMs: 0,
      shadowLeadMs: 0,
      enterClass: 'anim-enter-normal',
      exitClass: 'anim-exit-normal',
      breathe: true,
      statusApproach: '방문객이 다가오고 있습니다.',
      statusReady: '창구 앞에 누군가 서 있습니다.'
    },
    KNOCK: {
      id: 'KNOCK',
      speed: 'normal',
      silenceMs: 120,
      approachMs: 360,
      knockCount: 1,
      hesitateMs: 140,
      shadowLeadMs: 0,
      enterClass: 'anim-enter-normal',
      exitClass: 'anim-exit-normal',
      breathe: true,
      statusApproach: '문밖에서 노크 소리가 들립니다.',
      statusReady: '창구 앞에 방문객이 서 있습니다.'
    },
    HESITANT: {
      id: 'HESITANT',
      speed: 'slow',
      silenceMs: 220,
      approachMs: 460,
      knockCount: 0,
      hesitateMs: 440,
      shadowLeadMs: 240,
      enterClass: 'anim-enter-weak',
      exitClass: 'anim-exit-normal',
      breathe: true,
      statusApproach: '복도 끝에서 망설이는 발소리가 들립니다.',
      statusReady: '방문객이 말을 꺼내려 합니다.'
    },
    HURRIED: {
      id: 'HURRIED',
      speed: 'fast',
      silenceMs: 60,
      approachMs: 280,
      knockCount: 1,
      hesitateMs: 0,
      shadowLeadMs: 0,
      enterClass: 'anim-enter-hurried',
      exitClass: 'anim-exit-hurried',
      breathe: true,
      statusApproach: '급한 발소리가 가까워집니다.',
      statusReady: '방문객이 숨을 고르며 서 있습니다.'
    },
    SILENT: {
      id: 'SILENT',
      speed: 'silent',
      silenceMs: 320,
      approachMs: 260,
      knockCount: 0,
      hesitateMs: 160,
      shadowLeadMs: 160,
      enterClass: 'anim-enter-silent',
      exitClass: 'anim-exit-normal',
      breathe: false,
      statusApproach: '창구 너머가 조용합니다...',
      statusReady: '어느새 창구 앞에 누군가 서 있습니다.'
    },
    WEAK: {
      id: 'WEAK',
      speed: 'slow',
      silenceMs: 200,
      approachMs: 560,
      knockCount: 0,
      hesitateMs: 280,
      shadowLeadMs: 0,
      enterClass: 'anim-enter-weak',
      exitClass: 'anim-exit-normal',
      breathe: true,
      statusApproach: '느리고 무거운 발소리가 다가옵니다.',
      statusReady: '방문객이 천천히 창구 앞에 섰습니다.'
    },
    DOUBLE_KNOCK: {
      id: 'DOUBLE_KNOCK',
      speed: 'normal',
      silenceMs: 140,
      approachMs: 340,
      knockCount: 2,
      knockGapMs: 380,
      hesitateMs: 180,
      shadowLeadMs: 0,
      enterClass: 'anim-enter-normal',
      exitClass: 'anim-exit-normal',
      breathe: true,
      statusApproach: '짧은 노크 후 침묵이 흐릅니다...',
      statusReady: '다시 노크 소리가 울린 뒤 창구가 열립니다.'
    },
    SHADOW: {
      id: 'SHADOW',
      speed: 'slow',
      silenceMs: 180,
      approachMs: 380,
      knockCount: 0,
      hesitateMs: 260,
      shadowLeadMs: 420,
      enterClass: 'anim-enter-shadow',
      exitClass: 'anim-exit-normal',
      breathe: false,
      statusApproach: '창구 뒤 유리에 그림자가 먼저 어른거립니다.',
      statusReady: '그림자의 주인이 창구 앞으로 다가옵니다.'
    },
    SUDDEN: {
      id: 'SUDDEN',
      speed: 'silent',
      silenceMs: 240,
      approachMs: 120,
      knockCount: 0,
      hesitateMs: 80,
      shadowLeadMs: 0,
      enterClass: 'anim-enter-sudden',
      exitClass: 'anim-exit-vanish',
      breathe: false,
      statusApproach: '방문객이 다가오고 있습니다.',
      statusReady: '방문객이 예고 없이 창구 앞에 나타났습니다.'
    },
    DELAYED: {
      id: 'DELAYED',
      speed: 'normal',
      silenceMs: 180,
      approachMs: 360,
      knockCount: 1,
      hesitateMs: 520,
      shadowLeadMs: 220,
      enterClass: 'anim-enter-normal',
      exitClass: 'anim-exit-normal',
      breathe: true,
      statusApproach: '노크 소리가 들렸지만 아무도 보이지 않습니다...',
      statusReady: '잠시 후 방문객이 모습을 드러냅니다.'
    },
    RETURN: {
      id: 'RETURN',
      speed: 'slow',
      silenceMs: 160,
      approachMs: 420,
      knockCount: 1,
      hesitateMs: 200,
      shadowLeadMs: 180,
      enterClass: 'anim-enter-shadow',
      exitClass: 'anim-exit-normal',
      breathe: true,
      statusApproach: '멀어졌던 발소리가 다시 창구 쪽으로 돌아옵니다.',
      statusReady: '떠났던 방문객이 다시 서 있습니다.'
    },
    EMPTY: {
      id: 'EMPTY',
      speed: 'normal',
      silenceMs: 260,
      approachMs: 420,
      knockCount: 1,
      hesitateMs: 360,
      shadowLeadMs: 200,
      enterClass: 'anim-enter-silent',
      exitClass: 'anim-exit-vanish',
      breathe: false,
      statusApproach: '노크와 발소리가 들립니다...',
      statusReady: '창구 밖에는 아무도 서 있지 않습니다.'
    }
  };

  const HOSPITAL_PROFILES = {
    clinic: {
      knockType: 'wood',
      doorType: 'handle',
      ambientIntervalMs: [11000, 19000],
      ambientPool: ['clock', 'woodCreak', 'distantDoor', 'shadow'],
      docDelayMs: 90
    },
    general: {
      knockType: 'glass',
      doorType: 'ward',
      ambientIntervalMs: [9000, 16000],
      ambientPool: ['cart', 'distantBell', 'hvac', 'shadow', 'distantDoor'],
      docDelayMs: 70
    },
    university: {
      knockType: 'glass',
      doorType: 'auto',
      ambientIntervalMs: [10000, 18000],
      ambientPool: ['elevator', 'hvac', 'terminal', 'shadow', 'distantDoor'],
      docDelayMs: 60
    }
  };

  const HESITATION_ACTIONS = [
    '방문객이 잠시 머뭇거립니다.',
    '방문객이 접수창구 안쪽을 바라봅니다.',
    '방문객이 한동안 아무 말도 하지 않습니다.',
    '방문객이 무언가를 말하려다 멈춥니다.',
    '방문객이 조용히 서류를 내밉니다.'
  ];

  function hashStr(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  /**
   * 정상/이상현상 여부를 노출하지 않고 캐릭터 성격·상황에 맞는 등장 패턴을 선택
   */
  function pickPattern(visitor, dayData, index) {
    if (visitor && visitor.animPattern && PATTERNS[visitor.animPattern]) {
      return PATTERNS[visitor.animPattern];
    }
    const seed = hashStr(`${dayData ? dayData.id : 1}:${visitor ? visitor.id : index}`);
    const role = visitor && visitor.role;
    const isStaff = role === 'staff';
    const normalPool = isStaff
      ? ['NORMAL', 'HURRIED', 'KNOCK', 'SILENT', 'DOUBLE_KNOCK']
      : ['NORMAL', 'KNOCK', 'HESITANT', 'WEAK', 'DOUBLE_KNOCK', 'SILENT', 'DELAYED', 'SHADOW', 'SUDDEN'];
    const key = normalPool[seed % normalPool.length];
    return PATTERNS[key] || PATTERNS.NORMAL;
  }

  function pickHesitationAction(visitor, dayData) {
    if (visitor && visitor.hesitationText) return visitor.hesitationText;
    const seed = hashStr(`hes:${dayData ? dayData.id : 1}:${visitor ? visitor.id : ''}`);
    if (seed % 3 !== 0) return '';
    return HESITATION_ACTIONS[seed % HESITATION_ACTIONS.length];
  }

  return {
    PATTERNS,
    HOSPITAL_PROFILES,
    HESITATION_ACTIONS,
    pickPattern,
    pickHesitationAction
  };
})();
