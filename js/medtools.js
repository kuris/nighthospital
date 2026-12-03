/* =========================================================
 *  직접 조작형 의료 감식 도구 — 심야 병동 (NIGHT HOSPITAL)
 *  X-Ray 조명판 · PACS 영상 분석 · 통합 EMR/생체모니터 · 증거 보드
 * ========================================================= */
window.MedTools = (() => {
  const $ = s => document.querySelector(s);
  let onClueCb = null;
  let xrayOffset = { x: 0, y: 0 };
  let xrayDualOn = false;
  let xrayFound = new Set();
  let pacsFound = new Set();
  let connectedPairs = new Set();
  let selectedEv = null;

  function init(opts = {}) {
    onClueCb = opts.onClue || null;
  }

  function resetForDay() {
    xrayOffset = { x: 0, y: 0 };
    xrayDualOn = false;
  }

  /* ---------------- 1. X-Ray 조명판 (직접 드래그 & 이중 비교) ---------------- */
  function renderXray(visitor, hospitalId) {
    const box = $('#panel-xray');
    if (!box) return;
    const xr = visitor && visitor.xray;
    if (!xr) {
      box.innerHTML = `<div class="med-empty">
        <h3>🩻 X-Ray 판독 조명판</h3>
        <p class="muted">현재 방문객이 제출한 X-Ray 필름이 없습니다.<br>필름이 제출되면 조명판 위에 올려 직접 드래그하며 숨겨진 그림자를 확인할 수 있습니다.</p>
      </div>`;
      return;
    }

    const canDual = hospitalId !== 'clinic' && xr.dual;
    box.innerHTML = `
      <div class="xray-shell ${hospitalId === 'clinic' ? 'xray-basic' : 'xray-dual-mode'}">
        <div class="xray-head">
          <div><b>🩻 ${xr.label}</b> <small class="muted">${hospitalId === 'clinic' ? '기초 조명판 · 필름을 좌우로 밀어 확인' : '이중 필름 비교 · 드래그하여 중첩 확인'}</small></div>
          <div class="xray-btns">
            ${canDual ? `<button class="btn small ${xrayDualOn ? 'primary' : ''}" id="btn-xray-dual">${xrayDualOn ? '1994 필름: ON' : '1994 필름: OFF'}</button>` : ''}
            <button class="btn small" id="btn-xray-reset">위치 초기화</button>
          </div>
        </div>
        ${canDual ? `<div class="xray-slot-bar">
          <span class="xray-slot on">현재 필름: <b>ON</b></span>
          <span class="xray-slot ${xrayDualOn ? 'on' : 'off'}">1994 비교 필름: <b>${xrayDualOn ? 'ON' : 'OFF'}</b></span>
        </div>` : ''}
        <div class="xray-lightbox" id="xray-lightbox">
          <div class="xray-grid"></div>
          <div class="xray-film" id="xray-film" style="transform:translate(${xrayOffset.x}px,${xrayOffset.y}px)">
            <svg viewBox="0 0 260 260" class="xray-svg">
              <rect width="260" height="260" rx="8" fill="#061217" stroke="#38bdf8" stroke-opacity=".35"/>
              <ellipse cx="130" cy="118" rx="64" ry="76" fill="none" stroke="#bae6fd" stroke-width="5" opacity=".45"/>
              <line x1="130" y1="30" x2="130" y2="230" stroke="#e0f2fe" stroke-width="8" stroke-dasharray="10 6" opacity=".5"/>
              <path d="M72,82 Q130,68 188,82 M68,108 Q130,94 192,108 M70,134 Q130,120 190,134 M78,160 Q130,146 182,160" fill="none" stroke="#bae6fd" stroke-width="4" opacity=".45"/>
              ${xrayDualOn ? `<rect x="8" y="8" width="244" height="244" rx="6" fill="rgba(56,189,248,0.08)" stroke="#4ade80" stroke-width="1.5" stroke-dasharray="6 4"/>` : ''}
              ${xr.anomalous && (!canDual || xrayDualOn) ? `
                <g class="xray-anomaly-shape" opacity="${canDual ? '0.88' : '0.72'}">
                  <path d="M172,58 C186,52 198,66 194,96 C190,120 176,128 166,112 Z" fill="#38bdf8" opacity=".45"/>
                  <text x="148" y="142" fill="#e0f2fe" font-size="20" font-family="monospace" font-weight="700">${canDual ? '407' : 'SHADOW'}</text>
                </g>` : ''}
            </svg>
          </div>
          ${xrayDualOn ? `<div class="xray-dual-overlay">1994.11.21 과거 필름 중첩 활성</div>` : ''}
        </div>
        <div class="xray-foot">
          <span id="xray-status">${xrayFound.has(xr.id) ? `✅ 단서 확인: ${xr.hint}` : '필름을 좌우로 움직여 조명판 빛에 비추어 보세요.'}</span>
          ${xr.anomalous ? `<button class="btn small primary" id="btn-xray-report">⚠ 이상 형상 기록</button>` : ''}
        </div>
      </div>`;

    const film = $('#xray-film');
    const lb = $('#xray-lightbox');
    if (film && lb) {
      let dragging = false, sx = 0, sy = 0, bx = xrayOffset.x, by = xrayOffset.y;
      const onDown = e => {
        dragging = true;
        Sound.resume(); Sound.xraySnap();
        const pt = e.touches ? e.touches[0] : e;
        sx = pt.clientX; sy = pt.clientY; bx = xrayOffset.x; by = xrayOffset.y;
        e.preventDefault();
      };
      const onMove = e => {
        if (!dragging) return;
        const pt = e.touches ? e.touches[0] : e;
        xrayOffset.x = Math.max(-70, Math.min(70, bx + (pt.clientX - sx)));
        xrayOffset.y = Math.max(-45, Math.min(45, by + (pt.clientY - sy)));
        film.style.transform = `translate(${xrayOffset.x}px, ${xrayOffset.y}px)`;
        if (xr.anomalous && Math.abs(xrayOffset.x) > 20 && (!canDual || xrayDualOn) && !xrayFound.has(xr.id)) {
          xrayFound.add(xr.id);
          Sound.eerie();
          const st = $('#xray-status');
          if (st) st.textContent = `⚠ 이상 감지: ${xr.hint}`;
          if (onClueCb) onClueCb({ type: 'xray', item: xr });
        }
      };
      const onUp = () => { dragging = false; };
      film.addEventListener('mousedown', onDown);
      film.addEventListener('touchstart', onDown, { passive: false });
      window.addEventListener('mousemove', onMove);
      window.addEventListener('touchmove', onMove, { passive: false });
      window.addEventListener('mouseup', onUp);
      window.addEventListener('touchend', onUp);
    }

    $('#btn-xray-dual')?.addEventListener('click', () => {
      Sound.resume(); Sound.xraySnap();
      xrayDualOn = !xrayDualOn;
      renderXray(visitor, hospitalId);
    });
    $('#btn-xray-reset')?.addEventListener('click', () => {
      xrayOffset = { x: 0, y: 0 };
      renderXray(visitor, hospitalId);
    });
    $('#btn-xray-report')?.addEventListener('click', () => {
      Sound.resume(); Sound.good();
      xrayFound.add(xr.id);
      if (onClueCb) onClueCb({ type: 'xray', item: xr, reported: true });
    });
  }

  /* ---------------- 2. PACS 영상 분석 도구 (3차 대학병원) ---------------- */
  function renderPacs(dayData) {
    const box = $('#panel-pacs');
    if (!box) return;
    const study = dayData && dayData.pacsStudy;
    if (!study) {
      box.innerHTML = `<div class="med-empty">
        <h3>🧠 PACS 영상 분석 시스템</h3>
        <p class="muted">현재 조회할 특수 PACS CT 시리즈가 없습니다. 통합 EMR 및 중앙 모니터를 확인하세요.</p>
      </div>`;
      return;
    }

    let slice = 1, bright = 100, contrast = 100;
    box.innerHTML = `
      <div class="pacs-shell">
        <div class="pacs-head">
          <b>🧠 PACS · ${study.patient}</b>
          <span class="pacs-hud-readout" id="pacs-slice-lbl">SLICE 1 / ${study.slices} · B:100% C:100%</span>
        </div>
        <div class="pacs-workspace">
          <div class="pacs-viewport" id="pacs-viewport">
            <svg viewBox="0 0 280 220" class="pacs-svg" id="pacs-svg">
              <rect width="280" height="220" fill="#04080a"/>
              <ellipse cx="140" cy="110" rx="78" ry="86" fill="#0d1b22" stroke="#38bdf8" stroke-width="2" opacity=".55"/>
              <ellipse cx="140" cy="110" rx="52" ry="60" fill="#132a36" stroke="#7dd3fc" stroke-width="1.5" opacity=".4"/>
              <g id="pacs-secret" opacity="0">
                <rect x="75" y="70" width="130" height="80" fill="none" stroke="#4ade80" stroke-width="1.5" stroke-dasharray="4 3"/>
                <text x="140" y="106" text-anchor="middle" fill="#4ade80" font-size="13" font-family="monospace">1994 CLOSED WARD</text>
                <text x="140" y="126" text-anchor="middle" fill="#4ade80" font-size="11" font-family="monospace">407 · ICU-3 LINKED</text>
              </g>
            </svg>
          </div>
          <div class="pacs-controls">
            <label><span>슬라이스 <b id="pacs-val-slice">1/${study.slices}</b></span><input type="range" id="pacs-slice" min="1" max="${study.slices}" value="1"></label>
            <label><span>밝기 <b id="pacs-val-bright">100%</b></span><input type="range" id="pacs-bright" min="40" max="150" value="100"></label>
            <label><span>대비 <b id="pacs-val-contrast">100%</b></span><input type="range" id="pacs-contrast" min="40" max="160" value="100"></label>
          </div>
        </div>
        <div class="pacs-foot" id="pacs-status">슬라이스 이동 및 밝기·대비 조절로 숨겨진 레이어를 확인하세요.</div>
      </div>`;

    const updatePacs = () => {
      const svg = $('#pacs-svg');
      const sec = $('#pacs-secret');
      const lbl = $('#pacs-slice-lbl');
      if (lbl) lbl.textContent = `SLICE ${slice} / ${study.slices} · B:${bright}% C:${contrast}%`;
      const vs = $('#pacs-val-slice'); if (vs) vs.textContent = `${slice}/${study.slices}`;
      const vb = $('#pacs-val-bright'); if (vb) vb.textContent = `${bright}%`;
      const vc = $('#pacs-val-contrast'); if (vc) vc.textContent = `${contrast}%`;
      if (svg) svg.style.filter = `brightness(${bright}%) contrast(${contrast}%)`;
      const isTarget = slice === study.targetSlice && (bright <= 85 || contrast <= 85);
      if (sec) sec.setAttribute('opacity', isTarget ? '0.95' : '0');
      if (isTarget && !pacsFound.has(study.id)) {
        pacsFound.add(study.id);
        Sound.eerie();
        const st = $('#pacs-status');
        if (st) st.textContent = `✅ 발견: ${study.clue}`;
        if (onClueCb) onClueCb({ type: 'pacs', item: study });
      }
    };

    $('#pacs-slice')?.addEventListener('input', e => { slice = Number(e.target.value); Sound.click(); updatePacs(); });
    $('#pacs-bright')?.addEventListener('input', e => { bright = Number(e.target.value); updatePacs(); });
    $('#pacs-contrast')?.addEventListener('input', e => { contrast = Number(e.target.value); updatePacs(); });
  }

  /* ---------------- 3. 구형 OCS / 통합 EMR & 중앙 생체 모니터 ---------------- */
  function renderEmr(dayData, hospitalId) {
    const box = $('#panel-emr');
    if (!box) return;
    const records = (hospitalId === 'university' ? dayData.emrRecords : dayData.ocsRecords) || [];
    const vitals = dayData.vitals || [];
    const orLogs = dayData.orLogs || [];
    const morgueLogs = dayData.morgueLogs || [];

    const isUniv = hospitalId === 'university';
    box.innerHTML = `
      <div class="emr-shell ${isUniv ? 'emr-univ' : 'ocs-general'}">
        <div class="emr-section">
          <div class="emr-head">
            <b>${isUniv ? '💻 통합 EMR · 환자·직원 DB' : '🖥 [OCS-2004] 입퇴원·병실 단말'}</b>
            <input type="search" id="emr-search" placeholder="이름·등록번호·병실 검색..." class="emr-input">
          </div>
          <div class="emr-body" id="emr-list"></div>
        </div>
        ${vitals.length ? `<div class="emr-section emr-sub"><h4>📈 중앙 생체 신호 모니터 <span class="sec-cnt">${vitals.length}</span></h4>${vitals.map(v => `
          <div class="vital-row ${v.anomalous ? 'anom' : ''}">
            <span><b>${v.room}</b> · ${v.patient}</span>
            <span>${v.status} (${v.updated})</span>
            ${v.anomalous ? `<button class="btn small" data-vital-rep="${v.room}">⚠ 이상 보고</button>` : ''}
          </div>`).join('')}</div>` : ''}
        ${orLogs.length ? `<div class="emr-section emr-sub"><h4>🩺 수술실 출입 기록 <span class="sec-cnt">${orLogs.length}</span></h4>${orLogs.map(o => `
          <div class="vital-row ${o.anomalous ? 'anom' : ''}"><span><b>${o.room}</b> (${o.status})</span><span>${o.access}</span></div>`).join('')}</div>` : ''}
        ${morgueLogs.length ? `<div class="emr-section emr-sub"><h4>⚰️ 지하 영안실 대장 <span class="sec-cnt">${morgueLogs.length}</span></h4>${morgueLogs.map(m => `
          <div class="vital-row anom"><span><b>${m.slot}</b> ${m.name}</span><span>${m.status} · ${m.note}</span></div>`).join('')}</div>` : ''}
      </div>`;

    const drawList = q => {
      const term = (q || '').trim().toLowerCase();
      const filtered = records.filter(r => !term || JSON.stringify(r).toLowerCase().includes(term));
      const list = $('#emr-list');
      if (!list) return;
      if (!filtered.length) {
        list.innerHTML = '<p class="muted">일치하는 전산 기록이 없습니다.</p>';
        return;
      }
      list.innerHTML = `<table class="reg-table"><thead><tr><th>등록번호</th><th>성명</th><th>병실/부서</th><th>상태/이력</th></tr></thead><tbody>
        ${filtered.map(r => `<tr><td>${r.regNo}</td><td>${r.name}</td><td>${r.room || r.dept}</td><td>${r.status || r.note || r.discharge}</td></tr>`).join('')}
      </tbody></table>`;
    };

    drawList('');
    $('#emr-search')?.addEventListener('input', e => drawList(e.target.value));
    box.querySelectorAll('[data-vital-rep]').forEach(btn => {
      btn.addEventListener('click', () => {
        Sound.resume(); Sound.good();
        const v = vitals.find(x => x.room === btn.dataset.vitalRep);
        btn.disabled = true;
        btn.textContent = '보고 완료';
        if (v && onClueCb) onClueCb({ type: 'vital', item: v });
      });
    });
  }

  /* ---------------- 4. 증거 보드 (세 병원 통합 추리) ---------------- */
  function renderEvidenceBoard() {
    const box = $('#panel-evidence');
    if (!box) return;
    const allEv = (window.GAME_DATA && window.GAME_DATA.evidence) || [];
    const got = Store.getEvidence();
    const unlocked = allEv.filter(e => got.includes(e.id));

    box.innerHTML = `
      <div class="ev-shell">
        <div class="ev-head">
          <b>🔍 통합 증거 보드 (${unlocked.length}/${allEv.length})</b>
          <small class="muted">관련 증거 두 장을 차례로 눌러 사건의 연결고리를 찾으세요</small>
        </div>
        <div class="ev-grid" id="ev-grid">
          ${unlocked.length ? unlocked.map(e => `
            <button class="ev-card ${selectedEv === e.id ? 'selected' : ''}" data-ev="${e.id}">
              <div class="ev-cat">${e.category} · DAY ${e.day}</div>
              <div class="ev-title">${e.title}</div>
              <div class="ev-sum">${e.summary}</div>
            </button>`).join('') : '<p class="muted">아직 확보한 증거가 없습니다. 당직 중 이상현상과 문서를 조사하세요.</p>'}
        </div>
        <div class="ev-links">연결 완료된 단서: <b>${connectedPairs.size}</b>건</div>
      </div>`;

    box.querySelectorAll('[data-ev]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.ev;
        Sound.resume(); Sound.paperSoft();
        if (!selectedEv) {
          selectedEv = id;
          renderEvidenceBoard();
          return;
        }
        if (selectedEv === id) {
          selectedEv = null;
          renderEvidenceBoard();
          return;
        }
        const a = allEv.find(x => x.id === selectedEv);
        const b = allEv.find(x => x.id === id);
        const linked = (a && a.linksTo && a.linksTo.includes(id)) || (b && b.linksTo && b.linksTo.includes(selectedEv));
        if (linked) {
          const key = [selectedEv, id].sort().join('__');
          if (!connectedPairs.has(key)) {
            connectedPairs.add(key);
            Sound.good();
            if (onClueCb) onClueCb({ type: 'evidence_link', pair: key, count: connectedPairs.size });
          }
        } else {
          Sound.click();
        }
        selectedEv = null;
        renderEvidenceBoard();
      });
    });
  }

  return {
    init, resetForDay, renderXray, renderPacs, renderEmr, renderEvidenceBoard,
    getConnectedCount: () => connectedPairs.size
  };
})();
