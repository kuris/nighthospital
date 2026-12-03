/* =========================================================
 *  유선전화 · 병원 안내 방송 · 병실 호출벨 시스템 (Comms)
 * ========================================================= */
window.Comms = (() => {
  let activeCall = null;
  let activePA = null;
  let activeBells = [];
  let currentHospital = 'clinic';
  let callHandler = null;
  let paHandler = null;
  let bellHandler = null;

  const $ = s => document.querySelector(s);

  function init(opts = {}) {
    callHandler = opts.onCallChoice || null;
    paHandler = opts.onPAAction || null;
    bellHandler = opts.onBellAction || null;

    $('#btn-call-office')?.addEventListener('click', () => dialInternal('office'));
    $('#btn-call-station')?.addEventListener('click', () => dialInternal('station'));
    $('#btn-call-record')?.addEventListener('click', () => dialInternal('record'));

    $('#btn-pa-curfew')?.addEventListener('click', () => triggerUserPA('curfew'));
    $('#btn-pa-cut')?.addEventListener('click', () => triggerUserPA('cut'));
  }

  function resetForDay(hospitalId) {
    currentHospital = hospitalId || 'clinic';
    if (Sound.stopPhoneAll) Sound.stopPhoneAll();
    activeCall = null;
    activePA = null;
    activeBells = [];
    const callbox = $('#callbell-box');
    if (callbox) callbox.hidden = currentHospital === 'clinic';
    renderPhone();
    renderPA();
    renderBells();
    updateBadges();
  }

  function incomingCall(callObj) {
    activeCall = Object.assign({ answered: false, _finishing: false }, callObj);
    if (Sound.startPhoneRing) Sound.startPhoneRing(currentHospital);
    else Sound.phoneRing(currentHospital);
    renderPhone();
    updateBadges();
  }

  function answerCall() {
    if (!activeCall || activeCall.answered || activeCall._finishing) return;
    Sound.resume();
    activeCall.answered = true;
    const callRef = activeCall;
    if (Sound.phonePickup) Sound.phonePickup(currentHospital);
    else Sound.click();
    if (Sound.setDuck) Sound.setDuck(true, 'phone');
    if (callRef.eerie) Sound.eerie();
    if (callRef.voice && window.Voice) {
      setTimeout(() => {
        if (activeCall === callRef && activeCall.answered && !activeCall._finishing) {
          Voice.play(callRef.id, callRef.voice, { priority: 3 });
        }
      }, 130);
    }
    renderPhone();
  }

  function finishCall(actionKey) {
    if (!activeCall || activeCall._finishing) return;
    activeCall._finishing = true;
    const c = activeCall;
    activeCall = null;
    if (actionKey === 'ignore') {
      if (Sound.stopPhoneAll) Sound.stopPhoneAll();
      else if (Sound.stopPhoneRing) Sound.stopPhoneRing();
    } else {
      if (Sound.phoneHangup) Sound.phoneHangup(currentHospital);
      else Sound.click();
    }
    if (Sound.setDuck) Sound.setDuck(false, 'phone');
    if (c.voice && window.Voice) {
      if (Voice.stopById) Voice.stopById(c.id);
      else Voice.stop(false);
    }
    renderPhone();
    updateBadges();
    if (callHandler) callHandler(c, actionKey);
  }

  function dialInternal(target) {
    Sound.resume();
    if (window.GameCommsDial) {
      const msg = window.GameCommsDial(target);
      const isBusy = /무응답|통화\s*중|연결.*실패|응답.*없/.test(String(msg));
      if (Sound.phoneDial) Sound.phoneDial(currentHospital, isBusy);
      else Sound.click();
      const disp = $('#phone-display');
      if (disp) disp.innerHTML = `<p><b>[내선 발신]</b> ${msg}</p>`;
    }
  }

  function incomingPA(paObj) {
    activePA = Object.assign({ cut: false }, paObj);
    Sound.paChime();
    if (paObj.voice && window.Voice) {
      setTimeout(() => {
        if (activePA && activePA.id === paObj.id) Voice.play(paObj.id, paObj.voice, { priority: 2 });
      }, 650);
    }
    renderPA();
    updateBadges();
  }

  function triggerUserPA(action) {
    Sound.resume();
    if (action === 'curfew') {
      Sound.paChime();
      const disp = $('#pa-display');
      if (disp) disp.innerHTML = `<p><b>[당직실 안내 방송]</b> "안내 말씀드립니다. 야간 면회 시간이 종료되었습니다. 미등록 방문객은 원무과로 이동해 주십시오."</p>`;
      if (paHandler) paHandler(activePA, 'curfew');
    } else if (action === 'cut') {
      Sound.cctvSwitch();
      if (window.Voice) Voice.stop(true);
      if (activePA) {
        const p = activePA;
        activePA = null;
        renderPA();
        updateBadges();
        if (paHandler) paHandler(p, 'cut');
      } else {
        const disp = $('#pa-display');
        if (disp) disp.innerHTML = `<p class="muted">병원 방송 장치 전원을 차단했습니다.</p>`;
      }
    }
  }

  function incomingBell(bellObj) {
    if (activeBells.some(b => b.id === bellObj.id)) return;
    activeBells.push(Object.assign({ resolved: false }, bellObj));
    Sound.callBell();
    renderBells();
    updateBadges();
  }

  function resolveBell(id, mode) {
    const b = activeBells.find(x => x.id === id);
    if (!b || b.resolved) return;
    b.resolved = true;
    b.mode = mode;
    Sound.click();
    renderBells();
    updateBadges();
    if (bellHandler) bellHandler(b, mode);
  }

  function renderPhone() {
    const box = $('#phone-box');
    const disp = $('#phone-display');
    const btns = $('#phone-btn-row');
    const status = $('#phone-line-status');
    const topBtn = $('#btn-phone-top');
    if (!disp || !btns) return;

    if (!activeCall) {
      box?.classList.remove('ringing');
      topBtn?.classList.remove('alert');
      if (status) status.textContent = '대기 중 (당직 내선 104)';
      disp.innerHTML = '<p class="muted">수신 중인 전화가 없습니다.</p>';
      btns.innerHTML = '';
      return;
    }

    box?.classList.add('ringing');
    topBtn?.classList.add('alert');
    if (status) status.textContent = activeCall.answered ? `통화 중: ${activeCall.caller}` : `수신 중: ${activeCall.caller}`;

    if (!activeCall.answered) {
      disp.innerHTML = `<p>📞 <b>발신: ${activeCall.caller}</b><br><small>전화벨이 울리고 있습니다...</small></p>`;
      btns.innerHTML = `
        <button class="btn small primary" id="p-ans">수화기 들기</button>
        <button class="btn small" id="p-ign">벨 무시하기</button>`;
      $('#p-ans').onclick = answerCall;
      $('#p-ign').onclick = () => finishCall('ignore');
    } else {
      disp.innerHTML = `<p><b>[${activeCall.caller}]</b><br>"${activeCall.text}"</p>`;
      btns.innerHTML = `<button class="btn small" id="p-end">통화 종료</button>`;
      $('#p-end').onclick = () => finishCall('answer');
    }
  }

  function renderPA() {
    const disp = $('#pa-display');
    const status = $('#pa-status');
    const topBtn = $('#btn-pa-top');
    if (!disp) return;

    if (!activePA) {
      topBtn?.classList.remove('alert');
      if (status) status.textContent = '대기';
      disp.innerHTML = '<p class="muted">현재 송출 중인 병원 안내 방송이 없습니다.</p>';
      return;
    }
    topBtn?.classList.add('alert');
    if (status) status.textContent = activePA.anomalous ? '비정상 송출!' : '방송 중';
    disp.innerHTML = `<p>📢 <b>${activePA.title}</b><br>"${activePA.text}"</p>`;
  }

  function renderBells() {
    const list = $('#callbell-list');
    if (!list) return;
    if (!activeBells.length) {
      list.innerHTML = '<p class="muted">현재 점등된 병실 호출벨이 없습니다.</p>';
      return;
    }
    list.innerHTML = activeBells.map(b => {
      const floorMatch = String(b.room || '').match(/^(\d)/);
      const zoneTag = floorMatch ? `${floorMatch[1]}층 병동` : '병동';
      if (b.resolved) {
        return `<div class="bell-item done">
          <div class="bell-meta">
            <span class="bell-loc">${zoneTag}</span>
            <b>🔔 ${b.room}</b> · <small>${b.patient}</small>
          </div>
          <span class="bell-status read">${b.mode === 'report' ? '확인됨 · 이상 보고' : '확인됨 · 정상 응답'}</span>
        </div>`;
      }
      return `<div class="bell-item ringing">
        <div class="bell-info">
          <div class="bell-meta">
            <span class="bell-loc">${zoneTag}</span>
            <b>🔔 ${b.room}</b> · <small>${b.patient}</small>
            <span class="bell-status unread">미확인</span>
          </div>
          <div class="muted">${b.text}</div>
        </div>
        <div class="bell-btns">
          <button class="btn small" data-bell-ok="${b.id}">정상 응답</button>
          <button class="btn small" data-bell-rep="${b.id}">⚠ 이상 보고</button>
        </div>
      </div>`;
    }).join('');
    list.querySelectorAll('[data-bell-ok]').forEach(btn => btn.addEventListener('click', () => resolveBell(btn.dataset.bellOk, 'ok')));
    list.querySelectorAll('[data-bell-rep]').forEach(btn => btn.addEventListener('click', () => resolveBell(btn.dataset.bellRep, 'report')));
  }

  function updateBadges() {
    const pendingBells = activeBells.filter(b => !b.resolved).length;
    const count = (activeCall ? 1 : 0) + (activePA && activePA.anomalous ? 1 : 0) + pendingBells;
    const badge = $('#badge-phone');
    if (badge) {
      badge.hidden = count === 0;
      badge.textContent = String(count);
    }
  }

  return { init, resetForDay, incomingCall, incomingPA, incomingBell };
})();
