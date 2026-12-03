/* =========================================================
 *  NIGHT SERIES 공통 방문객 등장·퇴장 연출 엔진 (VisitorAnim)
 *  - 게임 판정/데이터/세이브와 완전히 분리된 비동기 연출 레이어
 *  - 토큰 기반 취소로 연타·일차 전환·빠른 진행 시 중복/누락 방지
 * ========================================================= */
window.VisitorAnim = (() => {
  const $ = s => document.querySelector(s);
  let runToken = 0;

  function wait(ms) {
    return new Promise(r => setTimeout(r, ms));
  }

  function reducedMotion() {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function getAnimLevel(settings = {}) {
    if (settings.fastMode || settings.visitorAnim === 'off' || reducedMotion()) return 'off';
    if (settings.visitorAnim === 'simple' || settings.lowSpec) return 'simple';
    return 'normal';
  }

  function setStatus(text, visible = true) {
    const el = $('#scene-approach-status');
    if (!el) return;
    el.textContent = text || '';
    el.classList.toggle('visible', !!visible && !!text);
  }

  function setShadow(active) {
    const sh = $('#scene-shadow-layer');
    if (!sh) return;
    sh.classList.remove('passing');
    sh.classList.toggle('active', !!active);
  }

  function clearClasses(el) {
    if (!el) return;
    el.classList.remove(
      'is-hidden', 'anim-idle-breathe',
      'anim-enter-normal', 'anim-enter-hurried', 'anim-enter-weak',
      'anim-enter-silent', 'anim-enter-shadow', 'anim-enter-sudden',
      'anim-exit-normal', 'anim-exit-hurried', 'anim-exit-vanish'
    );
  }

  function cancel() {
    runToken++;
    setStatus('', false);
    setShadow(false);
    if (window.AmbientSfx) AmbientSfx.stopAll();
  }

  /**
   * 이전 방문객 퇴장 연출
   */
  async function playExit(opts = {}) {
    const myToken = ++runToken;
    const level = getAnimLevel(opts.settings);
    const ph = $('#portrait-human');
    const pt = $('#portrait-true');
    if (!ph || !ph.innerHTML.trim() || level === 'off') {
      if (ph) { clearClasses(ph); ph.classList.add('is-hidden'); }
      if (pt) { clearClasses(pt); pt.classList.add('is-hidden'); }
      return;
    }

    const exitCls = (opts.pattern && opts.pattern.exitClass) || 'anim-exit-normal';
    [ph, pt].forEach(p => {
      clearClasses(p);
      p.classList.add(exitCls);
    });
    if (window.AmbientSfx && opts.pattern && opts.pattern.speed !== 'silent') {
      AmbientSfx.playFootsteps(opts.hospitalId || 'clinic', opts.pattern.speed, true);
    }
    await wait(level === 'simple' ? 140 : 260);
    if (myToken !== runToken) return;
    [ph, pt].forEach(p => {
      clearClasses(p);
      p.classList.add('is-hidden');
    });
  }

  /**
   * 방문객 단계형 등장 연출 (0.6~1.8s)
   * onRenderPortrait(), onRenderDocs(), onShowDialogue(), onReady()를 순서대로 호출
   */
  async function playEntrance(opts = {}) {
    const myToken = ++runToken;
    const isAlive = () => myToken === runToken;
    const level = getAnimLevel(opts.settings);
    const presets = window.ANIMATION_PRESETS;
    const pattern = opts.pattern || (presets ? presets.pickPattern(opts.visitor, opts.dayData, opts.index || 0) : null);
    const hospitalId = opts.hospitalId || 'clinic';
    const ph = $('#portrait-human');
    const pt = $('#portrait-true');

    setShadow(false);
    if (ph) { clearClasses(ph); ph.classList.add('is-hidden'); }
    if (pt) { clearClasses(pt); pt.classList.add('is-hidden'); }

    // 즉시 모드 (끄기 / 빠른 진행 / reduced-motion)
    if (level === 'off' || !pattern) {
      setStatus('', false);
      if (opts.onRenderPortrait) await opts.onRenderPortrait();
      if (!isAlive()) return;
      if (ph) clearClasses(ph);
      if (pt) clearClasses(pt);
      if (opts.onShowDialogue) opts.onShowDialogue();
      if (opts.onRenderDocs) opts.onRenderDocs(false);
      if (opts.onReady) opts.onReady();
      return;
    }

    const scale = level === 'simple' ? 0.38 : 1;
    const ms = v => Math.round(v * scale);

    // 1. 비어 있는 창구 + 짧은 정적 + 접근 상태 표시
    setStatus(pattern.statusApproach || '방문객이 다가오고 있습니다.', true);
    if (opts.onRenderPortrait) await opts.onRenderPortrait();
    if (!isAlive()) return;

    if (pattern.silenceMs > 0) {
      await wait(ms(pattern.silenceMs));
      if (!isAlive()) return;
    }

    // 2. 발소리 / 문 / 노크 / 그림자 선행
    if (window.AmbientSfx) {
      if (pattern.speed !== 'silent') {
        AmbientSfx.playFootsteps(hospitalId, pattern.speed, false);
      }
      if (pattern.knockCount > 0) {
        AmbientSfx.playKnock(hospitalId, pattern.knockCount);
      }
      if (pattern.id === 'NORMAL' || pattern.id === 'HURRIED') {
        scheduleDoorSound(hospitalId, ms(Math.max(80, pattern.approachMs - 140)), isAlive);
      }
    }

    if (pattern.shadowLeadMs > 0 && level === 'normal') {
      setShadow(true);
      await wait(ms(pattern.shadowLeadMs));
      if (!isAlive()) return;
    }

    if (pattern.approachMs > 0) {
      await wait(ms(pattern.approachMs));
      if (!isAlive()) return;
    }

    if (pattern.hesitateMs > 0) {
      setStatus(pattern.statusReady || '창구 앞에 누군가 서 있습니다.', true);
      await wait(ms(pattern.hesitateMs));
      if (!isAlive()) return;
    }

    // 3. 초상화 등장 (EMPTY 패턴은 초상화 없이 빈 창구 연출 후 정상 진행)
    setShadow(false);
    if (pattern.id !== 'EMPTY') {
      const enterCls = pattern.enterClass || 'anim-enter-normal';
      [ph, pt].forEach(p => {
        if (!p) return;
        clearClasses(p);
        void p.offsetWidth;
        p.classList.add(enterCls);
      });
    }

    if (opts.hesitationAction) {
      setStatus(opts.hesitationAction, true);
      await wait(ms(220));
      if (!isAlive()) return;
    }

    // 4. 첫 대사 표시
    setStatus('', false);
    if (opts.onShowDialogue) opts.onShowDialogue();

    await wait(ms(180));
    if (!isAlive()) return;

    // 5. 서류 제출 (슬라이드 인 + 종이 마찰음)
    if (opts.onRenderDocs) opts.onRenderDocs(true);
    if (window.AmbientSfx) AmbientSfx.playPaperSlide();

    // 대기 호흡 효과 (정상 모드 + 허용된 패턴만)
    if (level === 'normal' && pattern.breathe && pattern.id !== 'EMPTY' && ph && !opts.isStatic) {
      scheduleIdleBreathe(ph, 460, isAlive);
    }

    if (opts.onReady) opts.onReady();
  }

  function scheduleDoorSound(hospitalId, delayMs, isAlive) {
    setTimeout(() => {
      if (isAlive() && window.AmbientSfx) AmbientSfx.playDoor(hospitalId, 'open');
    }, delayMs);
  }

  function scheduleIdleBreathe(el, delayMs, isAlive) {
    setTimeout(() => {
      if (!isAlive() || !el || el.classList.contains('is-hidden')) return;
      clearClasses(el);
      el.classList.add('anim-idle-breathe');
    }, delayMs);
  }

  return {
    cancel,
    playExit,
    playEntrance
  };
})();
