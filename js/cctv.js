/* =========================================================
 *  통합 CCTV 감시 시스템 (3ch / 8ch / 16ch = 총 27개소)
 *  확대 · 밝기 조절 · 정지/비교 · 이상현상 기록 · 전원 차단 · 셔터 잠금
 * ========================================================= */
window.CCTV = (() => {
  let allChannels = [];
  let visibleChannels = [];
  let currentCam = '';
  let powerOn = true;
  let zoomed = false;
  let brightness = 100;
  let activeAnomalies = {};
  let resolvedIds = new Set();
  let lockedCams = new Set();
  let onResolveCb = null;
  let onPowerOffCb = null;
  let clockInterval = null;
  let currentDateStr = '2004-11-01';
  let currentHourMin = '22:00';

  const $ = s => document.querySelector(s);

  function svgFallback(cam) {
    const label = cam ? `${cam.code} · ${cam.name}` : 'CAM';
    return `<svg viewBox="0 0 640 360" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
      <defs>
        <radialGradient id="hg-${cam.id}" cx="50%" cy="35%" r="75%">
          <stop offset="0%" stop-color="#19342c"/><stop offset="65%" stop-color="#0a1612"/><stop offset="100%" stop-color="#030706"/>
        </radialGradient>
      </defs>
      <rect width="640" height="360" fill="url(#hg-${cam.id})"/>
      <polygon points="0,0 175,85 175,265 0,360" fill="#0d1c17" stroke="#1e3c32" stroke-width="1.5"/>
      <polygon points="640,0 465,85 465,265 640,360" fill="#0b1814" stroke="#1e3c32" stroke-width="1.5"/>
      <rect x="175" y="85" width="290" height="180" fill="#07110e" stroke="#224438" stroke-width="1.5"/>
      <rect x="275" y="112" width="90" height="153" fill="#050b09" stroke="#2f5e4d" stroke-width="2"/>
      <rect x="255" y="34" width="130" height="16" rx="4" fill="#a7f3d0" opacity=".28"/>
      <line x1="175" y1="265" x2="0" y2="360" stroke="#1d382f" stroke-width="1.5"/>
      <line x1="465" y1="265" x2="640" y2="360" stroke="#1d382f" stroke-width="1.5"/>
      <text x="20" y="340" fill="#4ade80" opacity=".4" font-size="14" font-family="monospace">${label}</text>
    </svg>`;
  }

  function init(opts = {}) {
    allChannels = (window.GAME_DATA && window.GAME_DATA.cctvChannels) || [];
    onResolveCb = opts.onResolve || null;
    onPowerOffCb = opts.onPowerOff || null;

    $('#btn-cctv-record')?.addEventListener('click', recordAnomaly);
    $('#btn-cctv-power')?.addEventListener('click', togglePower);
    $('#btn-cctv-lock')?.addEventListener('click', toggleLock);
    $('#btn-cctv-zoom')?.addEventListener('click', toggleZoom);
    $('#btn-cctv-map')?.addEventListener('click', openMap);
    $('#cctv-bright')?.addEventListener('input', e => {
      brightness = Number(e.target.value) || 108;
      const wrap = $('#cctv-img-wrap');
      if (wrap) wrap.style.filter = `brightness(${brightness}%) contrast(110%) saturate(82%)`;
    });
  }

  function setHospital(hospitalId) {
    visibleChannels = allChannels.filter(c => c.hospital === hospitalId);
    if (!visibleChannels.length) visibleChannels = allChannels.slice(0, 3);
    currentCam = visibleChannels[0].id;
    renderChannels();
    renderScreen();
  }

  function resetForDay(hospitalId, dateStr) {
    currentDateStr = (dateStr || '2004.11.01').split(' ')[0].replace(/\./g, '-');
    currentHourMin = '22:00';
    powerOn = true;
    zoomed = false;
    brightness = 108;
    const br = $('#cctv-bright'); if (br) br.value = '108';
    activeAnomalies = {};
    resolvedIds = new Set();
    lockedCams = new Set();
    setHospital(hospitalId || 'clinic');
    updateClock();
    clearInterval(clockInterval);
    clockInterval = setInterval(updateClock, 1000);
    const log = $('#cctv-log');
    if (log) log.innerHTML = `<div class="muted">CCTV 감시 시스템 정상 가동 중 (${visibleChannels.length}채널)</div>`;
    updateBadge();
  }

  function setTime(hm) { currentHourMin = hm || '22:00'; updateClock(); }

  function updateClock() {
    const ts = $('#cctv-timestamp');
    if (!ts) return;
    const sec = String(new Date().getSeconds()).padStart(2, '0');
    ts.textContent = `${currentDateStr} ${currentHourMin}:${sec}`;
  }

  const ZONE_GROUPS = {
    general: [
      { label: '외부 · 1층', ids: ['g_er', 'g_admin'] },
      { label: '입원 병동', ids: ['g_ward2', 'g_ward3', 'g_ward4'] },
      { label: '진단 · 이동', ids: ['g_xray', 'g_elev', 'g_base'] }
    ],
    university: [
      { label: '원내 공용 · 행정', ids: ['u_lobby', 'u_er', 'u_admin'] },
      { label: '진료 · 병동', ids: ['u_icu', 'u_or', 'u_rad', 'u_wardA', 'u_wardB'] },
      { label: '기록 · 연구', ids: ['u_mis', 'u_rec', 'u_lab'] },
      { label: '지하 · 통제구역', ids: ['u_tunnel', 'u_morgue', 'u_stelev', 'u_ctrl', 'u_closed'] }
    ]
  };

  function renderChannelBtn(ch) {
    const hasAnom = !!activeAnomalies[ch.id] && !resolvedIds.has(activeAnomalies[ch.id].id);
    const isActive = ch.id === currentCam;
    const isLocked = lockedCams.has(ch.id);
    return `<button class="cctv-ch ${isActive ? 'active' : ''} ${hasAnom ? 'alert' : ''} ${isLocked ? 'locked' : ''}" data-cam="${ch.id}" type="button">
      <span>${ch.code}</span><small>${ch.name}</small>${isLocked ? ' 🔒' : ''}
    </button>`;
  }

  function renderChannels() {
    const box = $('#cctv-channels');
    if (!box) return;
    const activeCam = visibleChannels.find(c => c.id === currentCam) || visibleChannels[0];
    const hospitalId = activeCam ? activeCam.hospital : 'clinic';
    const activeBanner = activeCam
      ? `<div class="cctv-active-bar" id="cctv-active-bar">현재 선택: <b>${activeCam.code} · ${activeCam.name}</b></div>`
      : '';
    const groups = ZONE_GROUPS[hospitalId];
    if (groups) {
      box.classList.add('grouped');
      box.innerHTML = activeBanner + groups.map(g => {
        const cams = g.ids.map(id => visibleChannels.find(c => c.id === id)).filter(Boolean);
        if (!cams.length) return '';
        return `<div class="cctv-zone">
          <div class="cctv-zone-title">${g.label}</div>
          <div class="cctv-zone-grid">${cams.map(renderChannelBtn).join('')}</div>
        </div>`;
      }).join('');
    } else {
      box.classList.remove('grouped');
      box.innerHTML = activeBanner + `<div class="cctv-zone-grid">${visibleChannels.map(renderChannelBtn).join('')}</div>`;
    }
    box.querySelectorAll('.cctv-ch').forEach(b => b.addEventListener('click', () => {
      Sound.resume(); Sound.cctvSwitch();
      currentCam = b.dataset.cam;
      renderChannels();
      renderScreen();
    }));
  }

  function renderScreen() {
    const cam = visibleChannels.find(c => c.id === currentCam) || visibleChannels[0];
    if (!cam) return;
    const wrap = $('#cctv-img-wrap');
    const lbl = $('#cctv-cam-label');
    const st = $('#cctv-status');
    const off = $('#cctv-off-overlay');
    const layer = $('#cctv-anomaly-layer');

    if (lbl) lbl.textContent = `${cam.code} : ${cam.name}`;
    if (off) off.hidden = powerOn;

    if (wrap) {
      wrap.classList.toggle('zoomed', zoomed);
      wrap.style.filter = `brightness(${brightness}%) contrast(110%) saturate(82%)`;
      wrap.innerHTML = svgFallback(cam);
      const im = new Image();
      im.onload = () => {
        if (currentCam === cam.id) {
          wrap.innerHTML = `<img src="${cam.img}" alt="${cam.name}" draggable="false">`;
        }
      };
      im.src = cam.img;
    }

    const anom = activeAnomalies[cam.id];
    const unresolved = anom && !resolvedIds.has(anom.id);
    if (layer) {
      layer.innerHTML = (powerOn && unresolved)
        ? `<div class="cctv-ghost-silhouette"></div><div class="cctv-anom-tag">⚠ ${anom.title}</div>`
        : '';
    }
    if (st) {
      st.textContent = !powerOn ? 'POWER OFF' : unresolved ? 'ANOMALY DETECTED' : 'NORMAL';
      st.className = unresolved ? 'anom' : '';
    }
  }

  function triggerAnomaly(anom) {
    if (!anom || !anom.cam) return;
    activeAnomalies[anom.cam] = anom;
    Sound.eerie();
    appendLog(`⚠ [${anom.cam}] ${anom.title} 감지`);
    renderChannels();
    renderScreen();
    updateBadge();
  }

  function recordAnomaly() {
    Sound.resume(); Sound.click();
    const anom = activeAnomalies[currentCam];
    if (!anom || resolvedIds.has(anom.id)) {
      appendLog('현재 채널에서 미기록 이상현상이 확인되지 않았습니다.');
      return;
    }
    resolvedIds.add(anom.id);
    Sound.good();
    appendLog(`✅ 기록 완료: ${anom.title}`);
    renderChannels();
    renderScreen();
    updateBadge();
    if (onResolveCb) onResolveCb(anom);
  }

  function togglePower() {
    Sound.resume(); Sound.cctvSwitch();
    powerOn = !powerOn;
    renderScreen();
    appendLog(powerOn ? '모니터 전원 ON' : '모니터 전원 차단 — 안전 확보');
    if (!powerOn && onPowerOffCb) onPowerOffCb(currentCam, activeAnomalies[currentCam]);
  }

  function toggleLock() {
    Sound.resume(); Sound.click();
    if (lockedCams.has(currentCam)) lockedCams.delete(currentCam);
    else lockedCams.add(currentCam);
    renderChannels();
    appendLog(`${currentCam} 구역 셔터 ${lockedCams.has(currentCam) ? '잠금' : '해제'}`);
  }

  function toggleZoom() {
    Sound.resume(); Sound.click();
    zoomed = !zoomed;
    renderScreen();
  }

  function openMap() {
    Sound.resume(); Sound.paper();
    if (!window.openGameModal) return;
    const list = visibleChannels.map(c => {
      const a = activeAnomalies[c.id];
      const bad = a && !resolvedIds.has(a.id);
      return `<div class="map-node ${bad ? 'alert' : ''}"><b>${c.code}</b> ${c.name} ${bad ? '⚠ 이상 감지' : '· 정상'}</div>`;
    }).join('');
    window.openGameModal(`<h2>🗺 의료기관 CCTV 배치도</h2><div class="map-grid">${list}</div>`);
  }

  function appendLog(msg) {
    const log = $('#cctv-log');
    if (!log) return;
    const row = document.createElement('div');
    row.textContent = `[${currentHourMin}] ${msg}`;
    log.prepend(row);
  }

  function updateBadge() {
    const count = Object.values(activeAnomalies).filter(a => !resolvedIds.has(a.id)).length;
    const b = $('#badge-cctv');
    if (b) { b.hidden = count === 0; b.textContent = String(count); }
  }

  return { init, setHospital, resetForDay, setTime, triggerAnomaly };
})();
