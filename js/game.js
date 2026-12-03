/* =========================================================
 *  심야 병동 (NIGHT HOSPITAL) — 메인 게임 엔진
 *  1차 은목의원(3일) · 2차 은목종합병원(5일) · 3차 은목대학교 의료원(7일)
 * ========================================================= */
(() => {
  'use strict';
  const D = window.GAME_DATA;
  const CFG = D.config;
  const IMG_DIR = 'assets/img/';
  const $ = (s, r = document) => r.querySelector(s);
  const el = (tag, cls, html) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    return n;
  };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const isMobile = () => window.matchMedia('(max-width: 768px)').matches;

  const FORM_NAMES = {
    wonhon: '미귀가 잔류 기록 — 비정상 반응 감지',
    ghost: '1994년 시차 왜곡 — 이상 반응 감지',
    anomaly: '신원·문서 불일치 — 감식기 반응',
    duplicate: '이중 등록(동시 존재) 이상 감지'
  };

  let S = null;
  let cur = null;
  let busy = false;
  let zTop = 20;
  let mirrorActive = false;
  let compareMode = true;
  let settleTransitioning = false;
  let settleIsLast = false;
  let storageWarned = false;
  const ENABLE_SETTLE_INTERSTITIAL = false;
  const docs = {};

  function notifyStorageUnavailable() {
    if (storageWarned || (Store.isWritable && Store.isWritable())) return;
    storageWarned = true;
    toast('브라우저 저장이 제한되어 새로고침 시 이어하기가 불가능합니다. 현재 플레이는 계속할 수 있습니다.', '', 4200);
  }

  const newState = (startDayIdx = 0) => ({
    dayIdx: startDayIdx,
    score: CFG.startScore,
    warnings: 0,
    risk: 0,
    flags: {},
    stats: { correct: 0, wrong: 0, total: 0, anomaliesFound: 0 },
    dayLog: null,
    visitorIdx: 0
  });
  const day = () => D.days[S.dayIdx];
  const hospitalOf = id => D.hospitals.find(h => h.id === id) || D.hospitals[0];

  /* ---------------- 이미지 탐색 (폴백 포함) ---------------- */
  const imgCache = {};
  function findImage(srcPath) {
    if (!srcPath) return Promise.resolve(null);
    if (imgCache[srcPath] !== undefined) return Promise.resolve(imgCache[srcPath]);
    return new Promise(resolve => {
      const im = new Image();
      im.onload = () => { imgCache[srcPath] = srcPath; resolve(srcPath); };
      im.onerror = () => { imgCache[srcPath] = null; resolve(null); };
      im.src = srcPath;
    });
  }

  async function portraitHTML(v, form) {
    const char = D.characters.find(c => c.id === v.charId) || {};
    const look = v.look || char.look || {};
    const pSrc = `${IMG_DIR}portraits/${v.charId || v.id}.jpg`;
    const human = await findImage(pSrc);
    if (!form) {
      return human
        ? { html: `<img src="${human}" alt="${v.name}" draggable="false">`, img: true }
        : { html: Portraits.render(look, null), img: false };
    }
    const tSrc = `${IMG_DIR}portraits/${v.charId || v.id}_true.jpg`;
    const tImg = await findImage(tSrc);
    if (tImg) return { html: `<img src="${tImg}" alt="" draggable="false">`, img: true };
    if (human) return { html: `<img class="morph-${form}" src="${human}" alt="" draggable="false">`, img: true };
    return { html: Portraits.render(look, form), img: false };
  }

  /* ---------------- 화면 전환 / 모달 / 토스트 ---------------- */
  function show(id) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    const target = $('#' + id);
    if (target) target.classList.add('active');
  }
  function toast(msg, type = '', ms = 3200) {
    const t = el('div', 'toast ' + type, msg);
    $('#toast-layer').appendChild(t);
    setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 350); }, ms);
  }
  function openModal(html) {
    $('#modal-body').innerHTML = html;
    $('#modal').classList.add('open');
    $('#modal').setAttribute('aria-hidden', 'false');
  }
  window.openGameModal = openModal;
  function closeModal() {
    $('#modal').classList.remove('open');
    $('#modal').setAttribute('aria-hidden', 'true');
  }
  function flash(type) {
    const f = $('#fx-flash');
    f.className = ''; void f.offsetWidth; f.className = type;
  }

  /* ---------------- 사운드 & 접근성 ---------------- */
  function applyAccessibility() {
    const st = Store.getSettings();
    document.body.classList.toggle('no-flicker', !!st.noFlicker);
    document.body.classList.toggle('no-shake', !!st.noShake);
    document.body.classList.toggle('large-text', !!st.largeText);
    document.body.classList.toggle('low-spec', !!st.lowSpec);
    const app = $('#app');
    if (app) {
      const animOff = st.fastMode || st.visitorAnim === 'off';
      const animSimple = !animOff && (st.visitorAnim === 'simple' || !!st.lowSpec);
      app.classList.toggle('anim-off', animOff);
      app.classList.toggle('anim-simple', animSimple);
    }
    if (window.AmbientSfx) AmbientSfx.setVolume(st.ambientSfxVolume ?? 0.8);
    if (window.SceneEffects) SceneEffects.setLevel(st.sceneFx || 'normal');
  }
  function syncSoundButtons() {
    const m = Sound.muted;
    ['#btn-mute', '#btn-mute-title'].forEach(sel => {
      const b = $(sel);
      if (b) b.textContent = m ? '🔇' : '🔊';
    });
    const amb = $('#btn-ambient');
    if (amb) amb.style.opacity = Sound.ambientOn ? '1' : '0.45';
  }
  function toggleMute() {
    Sound.resume();
    Sound.setMuted(!Sound.muted);
    Store.setSettings({ muted: Sound.muted });
    syncSoundButtons();
  }
  function toggleAmbient() {
    Sound.resume();
    Sound.setAmbient(!Sound.ambientOn);
    Store.setSettings({ ambient: Sound.ambientOn });
    syncSoundButtons();
  }

  /* ---------------- 타이틀 & 의료기관 선택 ---------------- */
  function refreshTitle() {
    const save = Store.getSave();
    const cont = $('#btn-continue');
    const contSub = $('#continue-sub');
    if (cont) {
      cont.disabled = !save;
      if (contSub) {
        contSub.textContent = save ? `DAY ${save.dayIdx + 1} 이어서 당직` : '저장된 당직 기록 없음';
      }
    }

    // 진행 상황에 따른 타이틀 배경 전환 (1차 의원 -> 2차 종합병원 -> 3차 대학병원)
    const unlocked = Store.getUnlockedHospitals();
    let bgPath = `${IMG_DIR}backgrounds/bg_title_clinic.jpg`;
    if (unlocked.includes('university')) bgPath = `${IMG_DIR}backgrounds/bg_title_university.jpg`;
    else if (unlocked.includes('general')) bgPath = `${IMG_DIR}backgrounds/bg_title_general.jpg`;
    const bgEl = $('#title-bg-img');
    if (bgEl) {
      findImage(bgPath).then(src => {
        const useSrc = src || `${IMG_DIR}backgrounds/title.jpg`;
        bgEl.style.backgroundImage = `url("${useSrc}")`;
      });
    }

    const loreLen = Store.getLore().length;
    const charLen = Store.getCharacters().length;
    const evLen = Store.getEvidence().length;
    const endLen = Store.getEndings().length;

    const cc = $('#codex-count'); if (cc) cc.textContent = `${loreLen}/${D.lore.length}`;
    const cp = $('#codex-prog'); if (cp) cp.style.width = `${Math.round((loreLen / D.lore.length) * 100)}%`;

    const ch = $('#chars-count'); if (ch) ch.textContent = `${charLen}/${D.characters.length}`;
    const chp = $('#chars-prog'); if (chp) chp.style.width = `${Math.round((charLen / D.characters.length) * 100)}%`;

    const ev = $('#evidence-count'); if (ev) ev.textContent = `${evLen}/${D.evidence.length}`;
    const evp = $('#evidence-prog'); if (evp) evp.style.width = `${Math.round((evLen / D.evidence.length) * 100)}%`;

    const ec = $('#endings-count'); if (ec) ec.textContent = `${endLen}/${D.endings.length}`;
    const ep = $('#endings-prog'); if (ep) ep.style.width = `${Math.round((endLen / D.endings.length) * 100)}%`;
  }

  function openHospitalsScreen() {
    Sound.resume(); Sound.paper();
    const unlocked = Store.getUnlockedHospitals();
    const free = Store.isFreeDutyUnlocked();
    const completed = Store.getCompletedDays();
    const gotLore = Store.getLore();
    const gotChars = Store.getCharacters();

    const CHAPTER_LABELS = {
      clinic: { chap: 'CHAPTER 01 — 은목의원', tag: '작은 동네 의원. 모든 사건이 시작된 곳.' },
      general: { chap: 'CHAPTER 02 — 종합병원', tag: '늘어나는 환자와 기록. 서로 맞지 않는 증언들.' },
      university: { chap: 'CHAPTER 03 — 대학병원', tag: '거대한 의료 시스템. 1994년의 진실이 잠들어 있는 곳.' }
    };

    const grid = $('#hospitals-grid');
    if (!grid) return;
    grid.innerHTML = D.hospitals.map(h => {
      const isOpen = free || unlocked.includes(h.id);
      const hDays = D.days.filter(d => d.hospital === h.id);
      const doneDays = hDays.filter(d => completed.includes(d.id)).length;
      const pct = Math.round((doneDays / hDays.length) * 100);
      const hLore = D.lore.filter(l => l.hospital === h.id);
      const gotHLore = hLore.filter(l => gotLore.includes(l.id)).length;
      const hChars = D.characters.filter(c => c.hospital === h.id);
      const gotHChars = hChars.filter(c => gotChars.includes(c.id)).length;
      const startDayIdx = D.days.findIndex(d => d.hospital === h.id);
      const meta = CHAPTER_LABELS[h.id] || { chap: h.name, tag: h.subtitle };

      const dayChips = isOpen ? `<div class="hosp-days">${hDays.map(d => {
        const idx = D.days.findIndex(x => x.id === d.id);
        const canReplay = free || idx === startDayIdx || completed.includes(d.id - 1) || completed.includes(d.id);
        return `<button class="q-chip" data-start-day="${idx}" ${canReplay ? '' : 'disabled'}>DAY ${d.id}${completed.includes(d.id) ? ' ✓' : ''}</button>`;
      }).join('')}</div>` : '';

      return `<article class="ns-chapter-card hosp-card ${isOpen ? 'open' : 'locked'} phase-${h.phase}">
        <div class="ns-chapter-thumb">
          <img src="${h.img}" alt="${h.name}" loading="lazy">
          <span class="ns-chapter-badge">${h.tier} · ${h.difficulty}</span>
        </div>
        <div class="ns-chapter-body">
          <h3>${meta.chap}</h3>
          <p class="hosp-sub">${meta.tag}</p>
          <p class="hosp-desc">${h.description}</p>
          <div class="hosp-stats">
            <span>근무 진행률: <b>${pct}%</b> (${doneDays}/${hDays.length}일)</span>
            <div class="ns-col-prog"><i style="width:${pct}%"></i></div>
            <span>괴담: <b>${gotHLore}/${hLore.length}</b> · 인물: <b>${gotHChars}/${hChars.length}</b></span>
          </div>
          <div class="hosp-sys">${h.systems.map(s => `<span class="sys-tag">${s}</span>`).join('')}</div>
          ${isOpen ? `<button class="btn primary" data-start-day="${startDayIdx}">${h.name} 당직 시작</button>${dayChips}`
                   : `<div class="hosp-lock-msg">🔒 이전 의료기관 근무 완료 후 해금됩니다</div>`}
        </div>
      </article>`;
    }).join('');

    grid.querySelectorAll('[data-start-day]').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.startDay);
        startAtDay(idx);
      });
    });
    show('screen-hospitals');
  }

  /* ---------------- 게임 시작 / 일차 진행 ---------------- */
  function startNew() {
    startAtDay(0);
  }
  function startAtDay(dayIdx) {
    Sound.resume(); Sound.click();
    S = newState(clamp(dayIdx, 0, D.days.length - 1));
    Store.setSave(S);
    notifyStorageUnavailable();
    showIntro();
  }
  function continueGame() {
    Sound.resume(); Sound.click();
    const save = Store.getSave();
    if (!save) return;
    S = Object.assign(newState(), save);
    showIntro();
  }

  function showIntro() {
    const d = day();
    const h = hospitalOf(d.hospital);
    if (Sound.stopPhoneAll) Sound.stopPhoneAll();
    if (Sound.playDayBGM) Sound.playDayBGM(d.id, h.bgm || 'bgm_clinic');
    else Sound.playBGM(h.bgm || 'bgm_clinic');
    $('#intro-hanja').textContent = `${h.name} · ${d.hanja}`;
    $('#intro-title').textContent = d.title;
    $('#intro-sub').textContent = `${d.date} · ${d.sub}`;
    $('#intro-story').textContent = d.story;
    $('#intro-events').innerHTML = (d.events || []).map(e => `<li>${e}</li>`).join('');
    $('#intro-bang').innerHTML = `<h3>📋 당직 수칙</h3>${Rules.listHTML(d, false)}`;
    show('screen-intro');
  }

  const HOSP_BG = {
    clinic: 'assets/img/backgrounds/bg_title_clinic.jpg',
    general: 'assets/img/backgrounds/bg_title_general.jpg',
    university: 'assets/img/backgrounds/bg_title_university.jpg'
  };

  function startDay() {
    Sound.resume(); Sound.click();
    const d = day();
    const h = hospitalOf(d.hospital);
    const scr = $('#screen-game');
    if (scr) {
      scr.dataset.hospital = d.hospital;
      scr.classList.remove('hospital-clinic', 'hospital-general', 'hospital-university');
      scr.classList.add('hospital-' + d.hospital);
      const bgPath = HOSP_BG[d.hospital];
      if (bgPath) {
        const resolved = new URL(bgPath, document.baseURI).href;
        const im = new Image();
        im.onload = () => { if (scr.dataset.hospital === d.hospital) scr.style.setProperty('--hosp-bg-img', `url("${resolved}")`); };
        im.onerror = () => { scr.style.removeProperty('--hosp-bg-img'); };
        im.src = resolved;
      } else {
        scr.style.removeProperty('--hosp-bg-img');
      }
    }
    S.dayLog = { correct: 0, wrong: 0, anomalies: 0, newLore: [], newChars: [], newEvidence: [] };
    Rules.resetForDay();
    CCTV.resetForDay(d.hospital, d.date);
    Comms.resetForDay(d.hospital);
    MedTools.resetForDay();
    Sound.stopTitleAmbient();
    Sound.startAmbient(d.id);
    if (window.VisitorAnim) VisitorAnim.cancel();
    if (window.SceneEffects) SceneEffects.start(d.hospital, Store.getSettings().sceneFx || 'normal');

    // 의료기관별 탭 표시 제어
    const tabXray = $('[data-mode="xray"]');
    const tabPacs = $('[data-mode="pacs"]');
    const tabEmr = $('[data-mode="emr"]');
    if (tabXray) tabXray.hidden = d.hospital === 'university';
    if (tabPacs) tabPacs.hidden = d.hospital !== 'university';
    if (tabEmr) tabEmr.hidden = d.hospital === 'clinic';

    $('#tb-hosp').textContent = h.name;
    $('#tb-day').textContent = d.hanja;
    $('#tb-date').textContent = d.date;
    $('#rules-panel').innerHTML = `<h4>📋 당직 수칙</h4>${Rules.listHTML(d, true)}`;
    switchMode('desk');
    updateTopbar();
    lockStamps(true);
    $('#speech-name').textContent = '당직 창구';
    $('#speech-text').textContent = '방문객이 다가오는 중…';
    show('screen-game');
    loadVisitor();
  }

  function updateTopbar() {
    const d = day();
    $('#tb-visitor').textContent = `방문 ${Math.min(S.visitorIdx + 1, d.visitors.length)} / ${d.visitors.length}`;
    $('#tb-score').textContent = S.score.toLocaleString();
    $('#tb-risk').textContent = `${S.risk}%`;
    $('#tb-warn').textContent = String(S.warnings);
  }

  function switchMode(mode) {
    document.querySelectorAll('.con-tab').forEach(b => b.classList.toggle('active', b.dataset.mode === mode));
    document.querySelectorAll('.mode-panel').forEach(p => p.classList.remove('active'));
    const panel = $('#panel-' + mode);
    if (panel) panel.classList.add('active');
    const d = day();
    if (mode === 'xray') MedTools.renderXray(cur && cur.v, d.hospital);
    if (mode === 'pacs') MedTools.renderPacs(d);
    if (mode === 'emr') MedTools.renderEmr(d, d.hospital);
    if (mode === 'evidence') MedTools.renderEvidenceBoard();
  }

  /* ---------------- 방문객 로드 & 서류 ---------------- */
  async function loadVisitor() {
    const d = day();
    if (S.visitorIdx >= d.visitors.length) {
      finishDay();
      return;
    }
    const v = d.visitors[S.visitorIdx];
    const presets = window.ANIMATION_PRESETS;
    const pattern = presets ? presets.pickPattern(v, d, S.visitorIdx) : null;
    const hesitationAction = presets ? presets.pickHesitationAction(v, d) : '';
    cur = { v, pattern, asked: new Set(), decided: false, ready: false, checked: false };
    lockStamps(true);
    $('#speech-name').textContent = '당직 창구';
    $('#speech-text').textContent = '방문객이 다가오는 중…';
    $('#question-list').innerHTML = '';
    Object.keys(docs).forEach(k => { docs[k]?.remove(); delete docs[k]; });
    mirrorActive = false;
    $('#btn-mirror')?.classList.remove('active');
    $('#scene')?.classList.remove('mirror-on');

    $('#tb-clock').textContent = v.time || '22:00';
    CCTV.setTime(v.time || '22:00');
    updateTopbar();

    // 인물 도감 해금
    if (v.charId && Store.unlockCharacter(v.charId)) {
      S.dayLog.newChars.push(v.charId);
    }

    const triggerEventsAndUnlock = () => {
      if (!cur || cur.v.id !== v.id || cur.decided) return;
      renderQuestions();
      const activeTab = $('.con-tab.active')?.dataset.mode;
      if (activeTab === 'xray') MedTools.renderXray(v, d.hospital);

      const vNum = S.visitorIdx + 1;
      (d.cctvAnomalies || []).filter(a => a.triggerAtVisitor === vNum).forEach(a => CCTV.triggerAnomaly(a));
      (d.phoneEvents || []).filter(p => p.triggerAtVisitor === vNum).forEach(p => Comms.incomingCall(p));
      (d.paEvents || []).filter(p => p.triggerAtVisitor === vNum).forEach(p => Comms.incomingPA(p));
      (d.callbellEvents || []).filter(b => b.triggerAtVisitor === vNum).forEach(b => Comms.incomingBell(b));

      cur.ready = true;
      lockStamps(false);
    };

    if (window.VisitorAnim) {
      await VisitorAnim.playEntrance({
        visitor: v,
        dayData: d,
        index: S.visitorIdx,
        hospitalId: d.hospital,
        pattern,
        hesitationAction,
        isStatic: !!(v.anomaly && v.form === 'shadow'),
        settings: Store.getSettings(),
        onRenderPortrait: async () => {
          const pHuman = await portraitHTML(v, null);
          if (!cur || cur.v.id !== v.id) return;
          $('#portrait-human').innerHTML = pHuman.html;
          const pTrue = await portraitHTML(v, v.form || (v.anomaly ? 'anomaly' : null));
          if (!cur || cur.v.id !== v.id) return;
          $('#portrait-true').innerHTML = pTrue.html;
        },
        onShowDialogue: () => {
          if (!cur || cur.v.id !== v.id) return;
          say(v.title || v.name, v.lines || ['...']);
          if (v.voice && window.Voice) Voice.play(v.id, v.voice, { priority: 2 });
        },
        onRenderDocs: animateSlide => {
          if (!cur || cur.v.id !== v.id) return;
          renderDeskDocs(v, animateSlide);
        },
        onReady: triggerEventsAndUnlock
      });
    } else {
      const pHuman = await portraitHTML(v, null);
      if (!cur || cur.v.id !== v.id) return;
      $('#portrait-human').innerHTML = pHuman.html;
      const pTrue = await portraitHTML(v, v.form || (v.anomaly ? 'anomaly' : null));
      if (!cur || cur.v.id !== v.id) return;
      $('#portrait-true').innerHTML = pTrue.html;
      say(v.title || v.name, v.lines || ['...']);
      renderDeskDocs(v, false);
      triggerEventsAndUnlock();
    }
  }

  function applyDeskLayout(surf) {
    surf.classList.toggle('compare-grid', compareMode);
    const cards = Object.values(docs);
    if (compareMode) {
      cards.forEach(node => {
        node.style.left = '';
        node.style.top = '';
      });
    } else {
      const colW = Math.max(265, Math.floor((surf.clientWidth - 36) / 2));
      cards.forEach((node, i) => {
        const col = i % 2;
        const row = Math.floor(i / 2);
        node.style.left = `${16 + col * colW}px`;
        node.style.top = `${14 + row * 210}px`;
      });
    }
    const hint = $('#desk-hint');
    if (hint) {
      hint.textContent = compareMode
        ? '나란히 비교 모드 · [자유 배치]를 누르면 서류를 직접 끌어 놓을 수 있습니다'
        : '서류를 끌어 나란히 놓고 대조하십시오 (탭 클릭 시 맨 앞으로)';
    }
  }

  function renderDeskDocs(v, animateSlide = false) {
    const surf = $('#desk-surface');
    const tabs = $('#desk-tabs');
    if (!surf || !tabs) return;
    Object.keys(docs).forEach(k => { docs[k]?.remove(); delete docs[k]; });

    const d = day();
    const docDefs = [
      { id: 'doc-id', label: '🪪 접수·신분증', html: makeDocCard(v) },
      { id: 'doc-reg', label: '📒 당일 명부', html: makeRegistryCard(d) }
    ];
    if (v.chart) docDefs.push({ id: 'doc-chart', label: '📄 종이 차트', html: makeChartCard(v.chart) });
    if (v.wristband) docDefs.push({ id: 'doc-band', label: '📿 환자 팔찌', html: makeWristbandCard(v.wristband) });

    tabs.innerHTML =
      `<button class="desk-tab compare-toggle ${compareMode ? 'active' : ''}" id="btn-compare-mode" type="button">${compareMode ? '📋 나란히 고정 ON' : '🖐 자유 배치'}</button>` +
      docDefs.map((dd, i) => `<button class="desk-tab ${i === 0 ? 'active' : ''}" data-doc="${dd.id}" type="button">${dd.label}</button>`).join('');

    docDefs.forEach((dd, i) => {
      const node = el('div', 'doc-card school-paper' + (animateSlide ? ' doc-slide-in' : ''), dd.html);
      node.id = dd.id;
      if (animateSlide) node.style.animationDelay = `${i * 55}ms`;
      node.style.zIndex = String(++zTop);
      makeDraggable(node);
      surf.appendChild(node);
      docs[dd.id] = node;
    });
    applyDeskLayout(surf);

    $('#btn-compare-mode')?.addEventListener('click', () => {
      Sound.resume(); Sound.click();
      compareMode = !compareMode;
      const btn = $('#btn-compare-mode');
      if (btn) {
        btn.classList.toggle('active', compareMode);
        btn.textContent = compareMode ? '📋 나란히 고정 ON' : '🖐 자유 배치';
      }
      applyDeskLayout(surf);
    });

    tabs.querySelectorAll('.desk-tab[data-doc]').forEach(b => b.addEventListener('click', () => {
      Sound.resume(); Sound.paperSoft();
      const target = docs[b.dataset.doc];
      if (target) {
        target.style.zIndex = String(++zTop);
        target.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      }
      tabs.querySelectorAll('.desk-tab[data-doc]').forEach(x => x.classList.remove('active'));
      b.classList.add('active');
    }));

    // 종이 차트 페이지 넘기기 바인딩
    surf.querySelectorAll('[data-chart-next]').forEach(btn => {
      btn.addEventListener('click', e => {
        e.stopPropagation();
        Sound.bookFlip();
        const card = btn.closest('.chart-box');
        const pages = JSON.parse(card.dataset.pages || '[]');
        let idx = (Number(card.dataset.pidx || 0) + 1) % pages.length;
        card.dataset.pidx = String(idx);
        card.querySelector('.chart-page-txt').textContent = pages[idx];
        card.querySelector('.chart-page-num').textContent = `${idx + 1} / ${pages.length}`;
      });
    });
  }

  function makeDocCard(v) {
    const doc = v.doc || {};
    return `<div class="doc-title">${v.role === 'staff' ? '의료진 신분증' : '환자 접수증'}</div>
      <div class="field"><span class="lbl">등록번호</span><span class="val">${doc.regNo || '-'}</span></div>
      <div class="field"><span class="lbl">성명</span><span class="val">${doc.name || v.name}</span></div>
      <div class="field"><span class="lbl">부서/병실</span><span class="val">${doc.dept || '-'}</span></div>
      <div class="field"><span class="lbl">확인일자</span><span class="val">${doc.date || '-'}</span></div>
      <div class="seal-row"><span>${hospitalOf(day().hospital).name}</span>${doc.seal ? `<span class="seal-mark">${doc.seal}</span>` : '<span class="seal-none">직인 없음</span>'}</div>`;
  }

  function makeChartCard(chart) {
    const pages = chart.pages || ['기록 없음'];
    return `<div class="doc-title">종이 진료 차트 <small>${chart.date}</small></div>
      <div class="chart-box" data-pages='${JSON.stringify(pages).replace(/'/g, '&#39;')}' data-pidx="0">
        <div class="chart-page-txt">${pages[0]}</div>
        <div class="chart-nav"><small class="chart-page-num">1 / ${pages.length}</small><button class="q-chip" data-chart-next="1">페이지 넘기기 ▶</button></div>
      </div>`;
  }

  function makeWristbandCard(wb) {
    return `<div class="doc-title">환자 인식 팔찌</div>
      <div class="wb-strip ${wb.valid ? '' : 'suspect'}">
        <div><b>${wb.name}</b> · <small>${wb.room}</small></div>
        <div class="wb-code">NO. ${wb.regNo}</div>
        ${wb.hiddenText ? `<div class="wb-hidden">🔍 확대 확인: ${wb.hiddenText}</div>` : ''}
      </div>`;
  }

  function makeRegistryCard(d) {
    const rows = (d.registry || []).map(r => `<tr><td>${r.name}</td><td>${r.regNo}</td><td>${r.status}</td></tr>`).join('');
    return `<div class="doc-title">당일 당직·접수 명부</div>
      <div class="reg-scroll"><table class="reg-table"><thead><tr><th>성명</th><th>등록번호</th><th>상태</th></tr></thead><tbody>${rows}</tbody></table></div>`;
  }

  function makeDraggable(node) {
    let dragging = false, sx = 0, sy = 0, ox = 0, oy = 0;
    const down = e => {
      if (e.target.closest('button')) return;
      dragging = true;
      node.style.zIndex = String(++zTop);
      Sound.paperSoft();
      const pt = e.touches ? e.touches[0] : e;
      sx = pt.clientX; sy = pt.clientY;
      ox = parseFloat(node.style.left || 0);
      oy = parseFloat(node.style.top || 0);
    };
    const move = e => {
      if (!dragging) return;
      const pt = e.touches ? e.touches[0] : e;
      node.style.left = `${clamp(ox + pt.clientX - sx, -40, 320)}px`;
      node.style.top = `${clamp(oy + pt.clientY - sy, -10, 260)}px`;
    };
    const up = () => { dragging = false; };
    node.addEventListener('mousedown', down);
    node.addEventListener('touchstart', down, { passive: true });
    window.addEventListener('mousemove', move);
    window.addEventListener('touchmove', move, { passive: true });
    window.addEventListener('mouseup', up);
    window.addEventListener('touchend', up);
  }

  /* ---------------- 대사 & 질문 ---------------- */
  let typeTimer = null, sayQueue = [], typing = false, fullText = '';
  function say(name, lines) {
    $('#speech-name').textContent = name;
    sayQueue = Array.isArray(lines) ? lines.slice() : [lines];
    nextLine();
  }
  function nextLine() {
    const txt = sayQueue.shift();
    if (txt == null) return;
    clearInterval(typeTimer);
    const box = $('#speech-text');
    fullText = txt;
    const st = Store.getSettings();
    const speedMode = st.fastMode ? 'instant' : (st.typeSpeed || 'normal');
    if (speedMode === 'instant') {
      finishTyping();
      return;
    }
    const stepMs = speedMode === 'fast' ? 9 : 18;
    box.textContent = ''; typing = true;
    $('#speech').classList.remove('has-more');
    let i = 0;
    typeTimer = setInterval(() => {
      i++;
      box.textContent = fullText.slice(0, i);
      if (i % 3 === 0) Sound.voiceBlip(cur && cur.v);
      if (i >= fullText.length) finishTyping();
    }, stepMs);
  }
  function finishTyping() {
    clearInterval(typeTimer); typing = false;
    $('#speech-text').textContent = fullText;
    $('#speech').classList.toggle('has-more', sayQueue.length > 0);
  }
  function renderQuestions() {
    const box = $('#question-list'); box.innerHTML = '';
    (cur.v.questions || []).forEach((q, i) => {
      const b = el('button', 'q-chip', '💬 ' + q.q);
      b.addEventListener('click', () => {
        if (!cur || cur.decided) return;
        Sound.click();
        cur.asked.add(i); b.classList.add('asked');
        if (q.lore) unlockLoreItem(q.lore);
        say(cur.v.title || cur.v.name, [q.a]);
      });
      box.appendChild(b);
    });
  }

  /* ---------------- 감식기(확대경/청진) ---------------- */
  function toggleMirror() {
    Sound.resume(); Sound.click();
    mirrorActive = !mirrorActive;
    $('#btn-mirror')?.classList.toggle('active', mirrorActive);
    $('#scene')?.classList.toggle('mirror-on', mirrorActive);
    if (!mirrorActive) Sound.stopMirrorHum();
    else {
      Sound.startMirrorHum();
      const cap = $('#lens-caption');
      if (cap && cur && cur.v) {
        cap.textContent = cur.v.anomaly ? (FORM_NAMES[cur.v.form] || '이상 반응 감지') : '정상 신원 반응';
      }
    }
  }

  /* ---------------- 판정 처리 ---------------- */
  function lockStamps(locked) {
    busy = locked;
    document.querySelectorAll('.stamp-btn').forEach(b => { b.disabled = locked; });
  }

  function unlockLoreItem(id) {
    if (id && Store.unlockLore(id)) {
      S.dayLog.newLore.push(id);
      Sound.loreUnlock();
      const l = D.lore.find(x => x.id === id);
      if (l) toast(`📓 괴담 도감 해금: ${l.title}`, 'good');
    }
  }
  function unlockEvidenceItem(id) {
    if (id && Store.unlockEvidence(id)) {
      S.dayLog.newEvidence.push(id);
      Sound.coin();
      const ev = D.evidence.find(x => x.id === id);
      if (ev) toast(`🔍 증거 확보: ${ev.title}`, 'good');
    }
  }

  async function judge(choice) {
    if (busy || !cur || !cur.ready || cur.decided) return;
    Sound.resume();
    if (choice === 'check') {
      Sound.click();
      cur.checked = true;
      const v = cur.v;
      const doc = v.doc || {};
      const reg = (day().registry || []).find(r => r.name === (doc.name || v.name) || (doc.regNo && r.regNo === doc.regNo));
      const regSummary = reg
        ? `명부 대조: ${reg.name} (${reg.regNo}) · ${reg.status}`
        : '명부 대조: 당일 명부에서 일치하는 기록을 찾지 못했습니다.';
      const wbSummary = v.wristband ? ` / 팔찌 NO.${v.wristband.regNo}` : '';
      say('신원 재확인 결과', [
        `${regSummary}${wbSummary}`,
        '이제 하단의 [출입 허용], [출입 보류], [이상 징후 보고] 중 최종 판정을 선택하세요.'
      ]);
      toast(`🔍 ${regSummary} — 최종 판정 버튼을 눌러 진행하세요.`, reg ? '' : 'bad', 4200);
      if (v.id === 'v_d15_2') {
        S.flags.preservedSelfRecord = true;
        unlockEvidenceItem(v.evidence);
        toast('📁 당직자 본인 기록을 별도로 보존했습니다!', 'good');
      }
      return;
    }

    cur.decided = true;
    lockStamps(true);
    Sound.stamp();

    const v = cur.v;
    const isAnom = !!v.anomaly || v.verdict === 'deny' || v.verdict === 'anomaly';
    const ok = (choice === 'pass' && !isAnom) || ((choice === 'deny' || choice === 'anomaly') && isAnom);

    S.stats.total++;
    if (ok) {
      S.stats.correct++;
      S.dayLog.correct++;
      S.score += 15000;
      if (isAnom) S.stats.anomaliesFound++;
      flash('good');
      Sound.good();
      toast('✓ 정확한 당직 판정입니다.', 'good');
    } else {
      S.stats.wrong++;
      S.dayLog.wrong++;
      S.warnings++;
      S.risk = clamp(S.risk + 15, 0, 100);
      flash('bad');
      Sound.wrong();
      toast('✕ 수칙 위반 또는 오판입니다. 위험도가 상승했습니다.', 'bad');
    }

    if (v.lore) unlockLoreItem(v.lore);
    if (v.evidence) unlockEvidenceItem(v.evidence);
    if (v.id === 'v_d11_3' && choice === 'pass') S.flags.deletedRecord = true;
    if (v.id === 'v_d15_3' && choice === 'pass') S.flags.dischargedAll = true;

    Store.setSave(S);
    updateTopbar();
    const surf = $('#desk-surface');
    if (surf) {
      surf.classList.remove('judge-pulse');
      void surf.offsetWidth;
      surf.classList.add('judge-pulse');
    }
    if (window.AmbientSfx) AmbientSfx.playTerminalCheck(day().hospital);
    const st = Store.getSettings();
    await wait(st.fastMode ? 120 : 520);
    if (window.VisitorAnim) {
      await VisitorAnim.playExit({ pattern: cur.pattern, hospitalId: day().hospital, settings: st });
    }
    S.visitorIdx++;
    loadVisitor();
  }

  /* ---------------- 일차 종료 & 정산 & 광고 ---------------- */
  function finishDay() {
    Sound.stopAmbient();
    if (window.VisitorAnim) VisitorAnim.cancel();
    if (window.SceneEffects) SceneEffects.stop();
    const d = day();
    Store.markDayCompleted(d.id);

    // 다음 의료기관 해금 체크
    let unlockMsg = '';
    if (d.id === 3) {
      Store.unlockHospital('general');
      unlockMsg = '🏥 2차 의료기관 「은목종합병원」이 해금되었습니다!';
    } else if (d.id === 8) {
      Store.unlockHospital('university');
      unlockMsg = '🏥 3차 의료기관 「은목대학교 의료원」이 해금되었습니다!';
    }

    $('#settle-title').textContent = `야간 당직일지 — ${d.hanja} (${hospitalOf(d.hospital).name})`;
    $('#settle-sub').textContent = d.title;
    $('#ledger').innerHTML = `
      <div class="led-row"><span>정확한 판정</span><b>${S.dayLog.correct}건</b></div>
      <div class="led-row"><span>오판 / 경고</span><b>${S.dayLog.wrong}건</b></div>
      <div class="led-row"><span>누적 당직 수당</span><b>₩ ${S.score.toLocaleString()}</b></div>
      <div class="led-row"><span>병원 위험도</span><b>${S.risk}%</b></div>
      <div class="led-row"><span>신규 해금 괴담·증거</span><b>${S.dayLog.newLore.length}종 / ${S.dayLog.newEvidence.length}건</b></div>`;
    const isLast = S.dayIdx + 1 >= D.days.length;
    settleIsLast = isLast;
    settleTransitioning = false;
    $('#settle-total').textContent = unlockMsg || (isLast ? '모든 당직 근무가 완료되었습니다.' : '다음 야간 당직으로 이동할 수 있습니다.');
    const nextBtn = $('#btn-next-day');
    if (nextBtn) {
      nextBtn.disabled = false;
      nextBtn.textContent = isLast ? '최종 결말 확인' : '다음 날 밤으로';
    }

    renderPartnerWidget();
    show('screen-settle');
    Store.setSave(S);
  }

  function renderPartnerWidget() {
    const sp = $('#settle-partner');
    if (!sp) return;
    sp.hidden = false;
    sp.innerHTML = `<div class="partner-box">
      <div class="partner-head">🎧 야간 당직 추천 아이템 (제휴)</div>
      <p class="partner-desc">심야 공포게임 몰입을 높여주는 헤드셋·추리소설을 쿠팡에서 찾아보세요.</p>
      <a class="btn small" href="https://www.coupang.com/np/search?q=%EA%B2%8C%EC%9D%B4%EB%B0%8D+%ED%97%A4%EB%93%9C%EC%85%8B" target="_blank" rel="noopener noreferrer">추천 상품 보기 ↗</a>
      <small class="partner-notice">이 사이트는 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.</small>
    </div>`;
  }

  function nextDayOrEnding() {
    if (settleTransitioning) return;
    settleTransitioning = true;
    Sound.resume(); Sound.click();
    const btn = $('#btn-next-day');
    if (btn) btn.disabled = true;

    const goNext = () => {
      if (btn) btn.disabled = false;
      if (settleIsLast || S.dayIdx + 1 >= D.days.length) {
        triggerEnding();
      } else {
        S.dayIdx++;
        S.visitorIdx = 0;
        Store.setSave(S);
        showIntro();
      }
    };

    // SPA 내 전역 AdSense Auto Ads(앵커/전면) 누수 및 2일차 CCTV 판정 버튼 가림을 막기 위해
    // 전면 광고 스크립트 주입은 비활성화한다.
    const allowAd = ENABLE_SETTLE_INTERSTITIAL || !!window.__TEST_AD_BREAK__;
    if (!allowAd || typeof window.adBreak !== 'function') return goNext();

    let done = false;
    let adStarted = false;
    let adClosed = false;
    const finish = () => { if (!done) { done = true; goNext(); } };
    const preTimer = setTimeout(() => { if (!adStarted) finish(); }, 1800);
    const postSafety = setTimeout(() => { finish(); }, 12000);
    try {
      window.adBreak({
        type: 'next',
        name: 'nighthospital_day_settle',
        beforeAd: () => { adStarted = true; clearTimeout(preTimer); },
        afterAd: () => { adClosed = true; setTimeout(() => { clearTimeout(postSafety); finish(); }, 50); },
        adBreakDone: () => {
          clearTimeout(preTimer);
          clearTimeout(postSafety);
          if (!adStarted || adClosed) finish();
          else setTimeout(finish, 0);
        }
      });
    } catch (e) {
      clearTimeout(preTimer);
      clearTimeout(postSafety);
      finish();
    }
  }

  /* ---------------- 10종 멀티 엔딩 판정 ---------------- */
  function decideEnding() {
    const evCount = Store.getEvidence().length;
    const links = MedTools.getConnectedCount();
    const acc = S.stats.total ? S.stats.correct / S.stats.total : 1;

    if (S.flags.preservedSelfRecord && S.flags.dischargedAll && evCount >= 5 && links >= 1) return 'end_true_discharge';
    if (S.flags.dischargedAll && acc >= 0.75) return 'end_all_home';
    if (evCount >= 5 && acc >= 0.7) return 'end_three_secrets';
    if (S.flags.deletedRecord) return 'end_deleted_record';
    if (S.risk >= 85) return 'end_endless_shift';
    if (S.warnings >= 5) return 'end_missing_guard';
    if (S.stats.anomaliesFound === 0 && S.stats.total > 0) return 'end_new_inpatient';
    if (acc < 0.5) return 'end_empty_ward';
    if (S.dayIdx < 3) return 'end_clinic_last';
    return 'end_safe_leave';
  }

  function triggerEnding() {
    const eid = decideEnding();
    const e = D.endings.find(x => x.id === eid) || D.endings[0];
    S.endingId = e.id;
    Store.unlockEnding(e.id);
    if (e.id === 'end_true_discharge' || e.id === 'end_all_home' || e.id === 'end_three_secrets') {
      Store.unlockFreeDuty();
    }
    Store.clearSave();

    Sound.playBGM('bgm_ending_true');
    $('#ending-seal').textContent = e.hanja;
    $('#ending-title').textContent = e.title;
    $('#ending-text').innerHTML = e.text.map(p => `<p>${p}</p>`).join('');
    const acc = S.stats.total ? Math.round((S.stats.correct / S.stats.total) * 100) : 100;
    $('#ending-stats').innerHTML = `
      <div>정확도: <b>${acc}%</b> (${S.stats.correct}/${S.stats.total}) · 위험도 <b>${S.risk}%</b></div>
      <div>괴담 도감: <b>${Store.getLore().length}/${D.lore.length}</b> · 인물 도감: <b>${Store.getCharacters().length}/${D.characters.length}</b> · 증거: <b>${Store.getEvidence().length}/${D.evidence.length}</b></div>`;
    show('screen-ending');
    refreshTitle();
  }

  /* ---------------- 도감 / 모달 ---------------- */
  function openCodex() {
    Sound.resume(); Sound.paper();
    const got = Store.getLore();
    const cards = D.lore.map(l => got.includes(l.id)
      ? `<button class="codex-card" data-lore="${l.id}"><div class="ico">${l.icon}</div><div class="nm">${l.title}</div><div class="sb">${l.sub}</div></button>`
      : `<div class="codex-card locked"><div class="ico">？</div><div class="nm">미해금</div><div class="sb">${l.sub}</div></div>`).join('');
    openModal(`<h2>📓 병원 괴담 도감 (${got.length}/${D.lore.length})</h2><div class="codex-grid">${cards}</div>`);
    document.querySelectorAll('[data-lore]').forEach(b => b.addEventListener('click', () => {
      const l = D.lore.find(x => x.id === b.dataset.lore);
      if (!l) return;
      openModal(`<div style="text-align:center;font-size:2.4rem">${l.icon}</div><h2 style="text-align:center">${l.title}</h2>
        <p style="text-align:center;opacity:.7">${l.sub}</p>
        <p><b>단서:</b> ${l.clue}</p><p><b>대응:</b> ${l.countermeasure}</p>
        ${l.story.map(p => `<p>${p}</p>`).join('')}
        <p style="text-align:center"><button class="btn" id="lore-back">← 도감으로</button></p>`);
      $('#lore-back').onclick = openCodex;
    }));
  }

  function openCharactersModal() {
    Sound.resume(); Sound.paper();
    const got = Store.getCharacters();
    const cards = D.characters.map(c => {
      const unlocked = got.includes(c.id);
      return `<div class="char-card ${unlocked ? '' : 'locked'}">
        <div class="char-nm">${unlocked ? `${c.name} (${c.age})` : '？？？'}</div>
        <div class="char-role">${unlocked ? `${c.role} · ${hospitalOf(c.hospital).name}` : `DAY ${c.firstDay} 등장`}</div>
        <div class="char-bio">${unlocked ? `${c.bio}<br><small style="color:#4ade80">비밀: ${c.secret}</small>` : '당직 근무 중 만나면 해금됩니다.'}</div>
      </div>`;
    }).join('');
    openModal(`<h2>👥 인물 도감 (${got.length}/${D.characters.length})</h2><div class="char-grid">${cards}</div>`);
  }

  function openEvidenceModal() {
    Sound.resume(); Sound.paper();
    const got = Store.getEvidence();
    const cards = D.evidence.map(e => {
      const ok = got.includes(e.id);
      return `<div class="char-card ${ok ? '' : 'locked'}">
        <div class="char-nm">${ok ? e.title : '미확보 증거'}</div>
        <div class="char-role">${e.category} · DAY ${e.day}</div>
        <div class="char-bio">${ok ? e.summary : '조사 및 감식을 통해 확보할 수 있습니다.'}</div>
      </div>`;
    }).join('');
    openModal(`<h2>🗂 증거 기록 (${got.length}/${D.evidence.length})</h2><div class="char-grid">${cards}</div>`);
  }

  function openEndingsModal() {
    Sound.resume(); Sound.paper();
    const ends = Store.getEndings();
    openModal(`<h2>🎞 수집한 엔딩 (${ends.length}/${D.endings.length})</h2>` + D.endings.map(e => `
      <div style="padding:10px;border:1px solid #3c544a;border-radius:6px;margin-bottom:8px;opacity:${ends.includes(e.id) ? 1 : .55}">
        <b>${ends.includes(e.id) ? `${e.hanja} · ${e.title}` : '？ · 미해금 엔딩'}</b>
        <div style="font-size:.82rem;margin-top:4px">${ends.includes(e.id) ? e.text[0] : e.sub}</div>
      </div>`).join(''));
  }

  function openHelp() {
    Sound.resume(); Sound.paper();
    openModal(`<h2>📋 심야 병동 당직 매뉴얼</h2>
      <p>${CFG.disclaimer}</p>
      <ul>
        <li><b>서류 책상</b>: 접수증·종이 차트·환자 팔찌·당일 명부를 드래그해 대조하세요.</li>
        <li><b>X-Ray / PACS</b>: 필름을 드래그하거나 슬라이스·밝기·대비를 조절해 숨겨진 단서를 찾으세요.</li>
        <li><b>CCTV · 전화 · 호출벨</b>: 이상현상을 기록하고, 공실 호출벨과 비정상 방송에 대응하세요.</li>
        <li><b>감식기 (M)</b>: 방문객 얼굴 위에서 감식기를 켜 이상 반응을 확인하세요.</li>
      </ul>`);
  }

  function openSettingsModal() {
    Sound.resume(); Sound.click();
    const st = Store.getSettings();
    openModal(`<h2>⚙ 환경 설정</h2>
      <div class="sound-box">
        <div class="sound-row"><label>🔊 전체 음량</label><input type="range" id="m-vol" min="0" max="100" value="${Math.round(Sound.volume * 100)}"></div>
        <div class="sound-row"><label>🎵 BGM 음량</label><input type="range" id="m-bgm" min="0" max="100" value="${Math.round((st.bgmVolume ?? 0.85) * 100)}"></div>
        <div class="sound-row"><label>🔔 효과음 음량</label><input type="range" id="m-sfx" min="0" max="100" value="${Math.round((st.sfxVolume ?? 0.85) * 100)}"></div>
        <div class="sound-row"><label>🚪 환경 효과음 음량</label><input type="range" id="m-ambsfx" min="0" max="100" value="${Math.round((st.ambientSfxVolume ?? 0.8) * 100)}"></div>
        <div class="sound-row"><label>🎙 음성 음량</label><input type="range" id="m-voice" min="0" max="100" value="${Math.round((st.voiceVolume ?? 0.9) * 100)}"></div>
        <div class="sound-row"><label>🚶 방문객 애니메이션</label>
          <select id="opt-vanim">
            <option value="off" ${st.visitorAnim === 'off' ? 'selected' : ''}>끄기</option>
            <option value="simple" ${st.visitorAnim === 'simple' ? 'selected' : ''}>간소화</option>
            <option value="normal" ${!st.visitorAnim || st.visitorAnim === 'normal' ? 'selected' : ''}>기본</option>
          </select>
        </div>
        <div class="sound-row"><label>🏥 환경 연출</label>
          <select id="opt-scenefx">
            <option value="off" ${st.sceneFx === 'off' ? 'selected' : ''}>끄기</option>
            <option value="normal" ${!st.sceneFx || st.sceneFx === 'normal' ? 'selected' : ''}>기본</option>
            <option value="enhanced" ${st.sceneFx === 'enhanced' ? 'selected' : ''}>강화</option>
          </select>
        </div>
        <div class="sound-row"><label>⌨ 대사 타이핑 효과</label>
          <select id="opt-typespeed">
            <option value="instant" ${st.typeSpeed === 'instant' ? 'selected' : ''}>즉시 표시</option>
            <option value="fast" ${st.typeSpeed === 'fast' ? 'selected' : ''}>빠르게</option>
            <option value="normal" ${!st.typeSpeed || st.typeSpeed === 'normal' ? 'selected' : ''}>기본</option>
          </select>
        </div>
        <div class="sound-row"><label><input type="checkbox" id="opt-fastmode" ${st.fastMode ? 'checked' : ''}> 빠른 진행 모드 (등장 연출 생략)</label></div>
        <div class="sound-row"><label><input type="checkbox" id="opt-voice" ${st.voiceEnabled !== false ? 'checked' : ''}> 선택적 AI 음성 연출</label></div>
        <div class="sound-row"><label><input type="checkbox" id="opt-flicker" ${st.noFlicker ? 'checked' : ''}> 화면 깜빡임 비활성화</label></div>
        <div class="sound-row"><label><input type="checkbox" id="opt-shake" ${st.noShake ? 'checked' : ''}> 화면 흔들림 비활성화</label></div>
        <div class="sound-row"><label><input type="checkbox" id="opt-large" ${st.largeText ? 'checked' : ''}> 큰 글씨 모드</label></div>
        <div class="sound-row"><label><input type="checkbox" id="opt-lowspec" ${st.lowSpec ? 'checked' : ''}> 저사양 모드</label></div>
      </div>
      <div class="menu-list" style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">
        <button class="btn small" id="m-export">저장 내보내기</button>
        <button class="btn small" id="m-reset" style="color:#f87171">모든 데이터 초기화</button>
      </div>`);
    $('#m-vol').oninput = e => { const v = Number(e.target.value) / 100; Sound.setVolume(v); Store.setSettings({ volume: v }); };
    $('#m-bgm').oninput = e => { const v = Number(e.target.value) / 100; Sound.setBgmVolume(v); Store.setSettings({ bgmVolume: v }); };
    $('#m-sfx').oninput = e => { const v = Number(e.target.value) / 100; Sound.setSfxVolume(v); Store.setSettings({ sfxVolume: v }); };
    $('#m-ambsfx').oninput = e => { const v = Number(e.target.value) / 100; if (window.AmbientSfx) AmbientSfx.setVolume(v); Store.setSettings({ ambientSfxVolume: v }); };
    $('#m-voice').oninput = e => { const v = Number(e.target.value) / 100; Voice.setVolume(v); Store.setSettings({ voiceVolume: v }); };
    $('#opt-vanim').onchange = e => { Store.setSettings({ visitorAnim: e.target.value }); applyAccessibility(); };
    $('#opt-scenefx').onchange = e => { Store.setSettings({ sceneFx: e.target.value }); applyAccessibility(); };
    $('#opt-typespeed').onchange = e => { Store.setSettings({ typeSpeed: e.target.value }); };
    $('#opt-fastmode').onchange = e => { Store.setSettings({ fastMode: e.target.checked }); applyAccessibility(); };
    $('#opt-voice').onchange = e => { Voice.setEnabled(e.target.checked); Store.setSettings({ voiceEnabled: e.target.checked }); };
    $('#opt-flicker').onchange = e => { Store.setSettings({ noFlicker: e.target.checked }); applyAccessibility(); };
    $('#opt-shake').onchange = e => { Store.setSettings({ noShake: e.target.checked }); applyAccessibility(); };
    $('#opt-large').onchange = e => { Store.setSettings({ largeText: e.target.checked }); applyAccessibility(); };
    $('#opt-lowspec').onchange = e => { Store.setSettings({ lowSpec: e.target.checked }); applyAccessibility(); };
    $('#m-export').onclick = () => {
      navigator.clipboard?.writeText(Store.exportData()).catch(() => {});
      toast('저장 데이터가 클립보드에 복사되었습니다.', 'good');
    };
    $('#m-reset').onclick = () => {
      if (confirm('모든 진행 상황, 도감, 엔딩 기록을 초기화할까요?')) {
        Store.resetAll(); closeModal(); Sound.stopAmbient(); if (window.VisitorAnim) VisitorAnim.cancel(); if (window.SceneEffects) SceneEffects.stop(); refreshTitle(); show('screen-title'); toast('초기화 완료');
      }
    };
  }

  function openCredits() {
    Sound.resume(); Sound.click();
    openModal(`<h2>🏥 제작 정보</h2>
      <p><b>심야 병동 (NIGHT HOSPITAL)</b> — 2004년 대한민국 1차·2차·3차 의료기관 통합 공포 시뮬레이션</p>
      <p style="font-size:.86rem;opacity:.85">${CFG.disclaimer}</p>
      <hr>
      <h3>🌙 NIGHT SERIES</h3>
      <ul>
        <li><a href="https://please.chatgpts.kr/" target="_blank" rel="noopener">야간 검문소: 전설의 고향 (please.chatgpts.kr)</a></li>
        <li><a href="https://nightschool.chatgpts.kr/" target="_blank" rel="noopener">야간 당직실: NIGHT SCHOOL (nightschool.chatgpts.kr)</a></li>
        <li><b>심야 병동: NIGHT HOSPITAL (hospital.chatgpts.kr)</b></li>
      </ul>
      <hr>
      <h3>🔊 오픈소스 효과음 라이선스</h3>
      <ul style="font-size:.82rem;opacity:.88">
        <li>Gravity Sound — Footsteps / Door Handle (CC BY 4.0, Wikimedia Commons)</li>
        <li>Asud / stephan / leonmire — Door Knock, Squeaky Door, Auto Door, DTMF, Busy Signal (CC0 / Public Domain, Wikimedia Commons)</li>
        <li>Wikimedia Commons — Telephone Ring, Line Noise, UK Ringback Tone (CC BY-SA 3.0 / CC BY 4.0 / Public Domain)</li>
      </ul>`);
  }

  /* ---------------- 초기화 ---------------- */
  function init() {
    const st = Store.getSettings();
    Sound.setVolume(st.volume ?? 0.85);
    Sound.setBgmVolume(st.bgmVolume ?? 0.85);
    Sound.setSfxVolume(st.sfxVolume ?? 0.85);
    Sound.setMuted(!!st.muted);
    Sound.setAmbient(st.ambient !== false);
    if (window.Voice) {
      Voice.setEnabled(st.voiceEnabled !== false);
      Voice.setVolume(st.voiceVolume ?? 0.9);
      Voice.setMuted(!!st.muted);
    }
    applyAccessibility();
    syncSoundButtons();
    refreshTitle();

    // 첫 사용자 입력 시 타이틀 배경음(BGM + 바이탈 사인 + 심장소리) 자동 시작
    const unlockTitleAudio = () => {
      Sound.resume();
      if ($('#screen-title')?.classList.contains('active')) {
        Sound.playBGM('bgm_title');
        Sound.startTitleAmbient();
      }
    };
    document.addEventListener('pointerdown', unlockTitleAudio, { once: true });
    document.addEventListener('keydown', unlockTitleAudio, { once: true });

    CCTV.init({
      onResolve: anom => {
        S.score += 10000;
        if (anom.lore) unlockLoreItem(anom.lore);
        if (anom.evidence) unlockEvidenceItem(anom.evidence);
        updateTopbar();
      }
    });

    Comms.init({
      onCallChoice: (c, action) => {
        if (c.lore && action === 'answer') unlockLoreItem(c.lore);
        if (c.evidence) unlockEvidenceItem(c.evidence);
      },
      onPAAction: (p, action) => {
        if (p && p.anomalous && action === 'cut') {
          Sound.good();
          if (p.lore) unlockLoreItem(p.lore);
          toast('🔇 비정상 안내 방송을 차단했습니다.', 'good');
        }
      },
      onBellAction: (b, mode) => {
        if ((!b.valid && mode === 'report') || (b.valid && mode === 'ok')) {
          Sound.good();
          S.score += 8000;
          if (b.lore) unlockLoreItem(b.lore);
          if (b.evidence) unlockEvidenceItem(b.evidence);
          toast(`✓ ${b.room} 호출벨 처리 완료`, 'good');
        } else {
          Sound.wrong();
          S.risk = clamp(S.risk + 10, 0, 100);
          toast(`⚠ ${b.room} 호출벨 처리 오류`, 'bad');
        }
        updateTopbar();
      }
    });

    MedTools.init({
      onClue: res => {
        if (res.item && res.item.lore) unlockLoreItem(res.item.lore);
        if (res.item && res.item.evidence) unlockEvidenceItem(res.item.evidence);
        if (res.type === 'evidence_link') toast(`🔗 증거 연결 완료 (${res.count}건)`, 'good');
      }
    });

    window.GameCommsDial = target => {
      if (target === 'office') return '원무과 당직선: 현재 정상 등록자 외 추가 예약은 없습니다.';
      if (target === 'station') return '병동 간호사실: 407호는 폐쇄된 공실입니다. 호출에 주의하세요.';
      return '의무기록실: 1994년 11월 21일 기록은 별도 보존 대상입니다.';
    };

    $('#btn-new')?.addEventListener('click', startNew);
    document.querySelectorAll('.menu-cta, .sec-link, .ns-col-item').forEach(b => {
      b.addEventListener('mouseenter', () => { if (!b.disabled) Sound.hover(); });
    });
    $('#btn-continue')?.addEventListener('click', continueGame);
    $('#btn-hospitals')?.addEventListener('click', openHospitalsScreen);
    $('#btn-hosp-back')?.addEventListener('click', () => { Sound.click(); show('screen-title'); });
    $('#btn-codex')?.addEventListener('click', openCodex);
    $('#btn-chars')?.addEventListener('click', openCharactersModal);
    $('#btn-evidence')?.addEventListener('click', openEvidenceModal);
    $('#btn-endings-list')?.addEventListener('click', openEndingsModal);
    $('#btn-help')?.addEventListener('click', openHelp);
    $('#btn-settings')?.addEventListener('click', openSettingsModal);
    $('#btn-credits')?.addEventListener('click', openCredits);
    $('#btn-start-day')?.addEventListener('click', startDay);
    $('#btn-next-day')?.addEventListener('click', nextDayOrEnding);

    $('#btn-pass')?.addEventListener('click', () => judge('pass'));
    $('#btn-check')?.addEventListener('click', () => judge('check'));
    $('#btn-deny')?.addEventListener('click', () => judge('deny'));
    $('#btn-anomaly')?.addEventListener('click', () => judge('anomaly'));
    $('#btn-mirror')?.addEventListener('click', toggleMirror);

    $('#btn-mute')?.addEventListener('click', toggleMute);
    $('#btn-mute-title')?.addEventListener('click', toggleMute);
    $('#btn-ambient')?.addEventListener('click', toggleAmbient);
    $('#btn-menu')?.addEventListener('click', () => openModal(`<h2>⏸ 일시 정지</h2>
      <div class="menu-list" style="display:flex;flex-direction:column;gap:8px">
        <button class="btn" id="p-resume">계속 근무하기</button>
        <button class="btn" id="p-hospitals">의료기관 선택 화면</button>
        <button class="btn" id="p-title">타이틀 화면으로</button>
      </div>`));

    document.addEventListener('click', e => {
      if (e.target.id === 'p-resume') closeModal();
      if (e.target.id === 'p-hospitals') { closeModal(); Sound.stopAmbient(); if (window.VisitorAnim) VisitorAnim.cancel(); if (window.SceneEffects) SceneEffects.stop(); openHospitalsScreen(); }
      if (e.target.id === 'p-title') { closeModal(); Sound.stopAmbient(); if (window.VisitorAnim) VisitorAnim.cancel(); if (window.SceneEffects) SceneEffects.stop(); show('screen-title'); refreshTitle(); }
    });

    $('#speech')?.addEventListener('click', () => {
      if (typing) finishTyping();
      else if (sayQueue.length) { Sound.paperSoft(); nextLine(); }
    });

    document.querySelectorAll('.con-tab').forEach(b => b.addEventListener('click', () => {
      Sound.resume(); Sound.click();
      switchMode(b.dataset.mode);
    }));

    $('#modal-close')?.addEventListener('click', closeModal);
    $('#modal')?.addEventListener('click', e => { if (e.target.id === 'modal') closeModal(); });

    $('#btn-ending-codex')?.addEventListener('click', openCodex);
    $('#btn-restart')?.addEventListener('click', startNew);
    $('#btn-to-title')?.addEventListener('click', () => { Sound.stopBGM(); show('screen-title'); refreshTitle(); });
    $('#btn-share')?.addEventListener('click', () => {
      const e = D.endings.find(x => x.id === S.endingId) || D.endings[0];
      const txt = `🏥 심야 병동 | NIGHT HOSPITAL\n결말: 「${e.title}」 (${e.hanja})\n퇴원한 환자가 모두 병원을 떠난 것은 아니다.\n👉 ${CFG.shareUrl}`;
      navigator.clipboard?.writeText(txt).catch(() => {});
      toast('📋 결과가 클립보드에 복사되었습니다!', 'good');
    });

    document.addEventListener('keydown', e => {
      if (e.key === 'm' || e.key === 'M') toggleMirror();
      if (e.key === 'Escape') closeModal();
    });

    // 감식기 마우스/터치 추적
    const scene = $('#scene');
    const lens = $('#lens');
    const reveal = $('#reveal');
    if (scene && lens && reveal) {
      const moveLens = e => {
        if (!mirrorActive) return;
        const r = scene.getBoundingClientRect();
        const pt = e.touches ? e.touches[0] : e;
        const x = clamp(pt.clientX - r.left, 0, r.width);
        const y = clamp(pt.clientY - r.top, 0, r.height);
        lens.style.left = `${x}px`;
        lens.style.top = `${y}px`;
        reveal.style.clipPath = `circle(72px at ${x}px ${y}px)`;
      };
      scene.addEventListener('mousemove', moveLens);
      scene.addEventListener('touchmove', moveLens, { passive: true });
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})();
