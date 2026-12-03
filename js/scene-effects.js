/* =========================================================
 *  NIGHT SERIES 공통 공간 미세 연출 엔진 (SceneEffects)
 *  - 방문객이 없거나 대기 중일 때 살아 있는 공간감 부여
 *  - CCTV/전화/PACS 집중 시 방해하지 않도록 자동 억제
 *  - 일차/병원 전환 및 정산 시 타이머·효과 완전 정리
 * ========================================================= */
window.SceneEffects = (() => {
  const $ = s => document.querySelector(s);
  let timer = null;
  let active = false;
  let currentHospital = 'clinic';
  let mode = 'normal'; // 'off' | 'normal' | 'enhanced'

  function isReducedMotion() {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function isPlayerBusyInConsole() {
    const activeTab = $('.con-tab.active')?.dataset?.mode;
    return activeTab === 'cctv' || activeTab === 'pacs' || activeTab === 'phone';
  }

  function triggerGlint() {
    const gl = $('#scene-glass-glint');
    if (!gl) return;
    gl.classList.remove('active');
    void gl.offsetWidth;
    gl.classList.add('active');
  }

  function triggerCorridorShadow() {
    const sh = $('#scene-shadow-layer');
    if (!sh || sh.classList.contains('active')) return;
    sh.classList.remove('passing');
    void sh.offsetWidth;
    sh.classList.add('passing');
  }

  function triggerSubtleGlitch() {
    const sc = $('#scene');
    if (!sc) return;
    sc.classList.remove('horror-glitch');
    void sc.offsetWidth;
    sc.classList.add('horror-glitch');
    setTimeout(() => sc.classList.remove('horror-glitch'), 380);
  }

  function scheduleNext() {
    clearTimeout(timer);
    if (!active || mode === 'off' || isReducedMotion()) return;
    const profiles = (window.ANIMATION_PRESETS && window.ANIMATION_PRESETS.HOSPITAL_PROFILES) || {};
    const prof = profiles[currentHospital] || { ambientIntervalMs: [10000, 18000], ambientPool: ['clock', 'shadow'] };
    const [minMs, maxMs] = prof.ambientIntervalMs;
    const factor = mode === 'enhanced' ? 0.72 : 1.0;
    const waitMs = Math.round((minMs + Math.random() * (maxMs - minMs)) * factor);

    timer = setTimeout(() => {
      if (!active) return;
      if ($('#screen-game')?.classList.contains('active') && !isPlayerBusyInConsole()) {
        const pool = prof.ambientPool || ['clock'];
        const pick = pool[Math.floor(Math.random() * pool.length)];
        if (pick === 'shadow') {
          triggerCorridorShadow();
        } else {
          if (Math.random() < 0.35) triggerGlint();
          if (window.AmbientSfx) AmbientSfx.playAmbientEvent(pick, currentHospital);
        }
      }
      scheduleNext();
    }, waitMs);
  }

  function start(hospitalId, level = 'normal') {
    stop();
    currentHospital = hospitalId || 'clinic';
    mode = level || 'normal';
    if (mode === 'off') return;
    active = true;
    scheduleNext();
  }

  function setLevel(level) {
    mode = level || 'normal';
    if (mode === 'off') stop();
    else if (!active && $('#screen-game')?.classList.contains('active')) {
      active = true;
      scheduleNext();
    }
  }

  function stop() {
    active = false;
    clearTimeout(timer);
    timer = null;
    $('#scene-glass-glint')?.classList.remove('active');
    $('#scene-shadow-layer')?.classList.remove('passing', 'active');
    $('#scene')?.classList.remove('horror-glitch');
  }

  return {
    start,
    stop,
    setLevel,
    triggerGlint,
    triggerCorridorShadow,
    triggerSubtleGlitch
  };
})();
