/* =========================================================
 *  NIGHT SERIES 공통 방문객·공간 효과음 엔진 (AmbientSfx)
 *  - 오픈소스 라이선스 MP3 우선 재생 + Web Audio 합성음 자동 폴백
 *  - 파일 누락·디코딩 실패·자동재생 제한 시에도 무중단 진행
 * ========================================================= */
window.AmbientSfx = (() => {
  let sfxVol = 0.8;
  let audioCtx = null;
  let noiseBuf = null;
  const activeEls = new Set();
  const timers = new Set();

  function isMuted() {
    return !!(window.Sound && window.Sound.muted);
  }
  function masterVol() {
    if (isMuted()) return 0;
    const base = window.Sound ? window.Sound.volume : 0.85;
    return Math.max(0, Math.min(1, base * sfxVol));
  }
  function setVolume(v) {
    sfxVol = Math.max(0, Math.min(1, Number(v)));
    activeEls.forEach(a => {
      try { a.volume = masterVol() * (a._scale || 0.7); } catch (e) {}
    });
  }

  function ensureCtx() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      audioCtx = new AC();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    if (!noiseBuf && audioCtx) {
      const len = Math.floor(audioCtx.sampleRate * 1.5);
      noiseBuf = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    }
    return audioCtx;
  }

  function synthTone(freq, dur, type = 'sine', gain = 0.1, delay = 0, endFreq = null) {
    const vol = masterVol();
    if (vol <= 0) return;
    const ctx = ensureCtx();
    if (!ctx) return;
    const t = ctx.currentTime + delay;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (endFreq) o.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain * vol), t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g);
    g.connect(ctx.destination);
    o.start(t);
    o.stop(t + dur + 0.03);
  }

  function synthNoise(dur, freq, q = 1.2, gain = 0.08, delay = 0, filterType = 'bandpass') {
    const vol = masterVol();
    if (vol <= 0) return;
    const ctx = ensureCtx();
    if (!ctx || !noiseBuf) return;
    const t = ctx.currentTime + delay;
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    const flt = ctx.createBiquadFilter();
    flt.type = filterType;
    flt.frequency.setValueAtTime(freq, t);
    flt.Q.setValueAtTime(q, t);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain * vol), t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(flt);
    flt.connect(g);
    g.connect(ctx.destination);
    src.start(t);
    src.stop(t + dur + 0.03);
  }

  function playFile(relName, scale = 0.65, onFail = null) {
    const vol = masterVol();
    if (vol <= 0) return null;
    try {
      const a = new Audio(`assets/audio/sfx/visitor/${relName}.mp3`);
      a._scale = scale;
      a.volume = Math.max(0, Math.min(1, vol * scale));
      activeEls.add(a);
      const clean = () => activeEls.delete(a);
      a.addEventListener('ended', clean, { once: true });
      a.addEventListener('error', () => {
        clean();
        if (onFail) onFail();
      }, { once: true });
      const p = a.play();
      if (p && typeof p.catch === 'function') {
        p.catch(err => {
          clean();
          if (err && err.name !== 'NotAllowedError' && onFail) onFail();
        });
      }
      return a;
    } catch (e) {
      if (onFail) onFail();
      return null;
    }
  }

  function schedule(fn, ms) {
    const id = setTimeout(() => {
      timers.delete(id);
      fn();
    }, ms);
    timers.add(id);
    return id;
  }

  function stopAll() {
    timers.forEach(id => clearTimeout(id));
    timers.clear();
    activeEls.forEach(a => {
      try { a.pause(); a.src = ''; } catch (e) {}
    });
    activeEls.clear();
  }

  /* ---------------- 방문객 접근·행동 효과음 ---------------- */
  function playFootsteps(hospitalId = 'clinic', speed = 'normal', exiting = false) {
    if (speed === 'silent' || masterVol() <= 0) return;
    const file = speed === 'fast'
      ? 'footsteps_fast'
      : speed === 'slow'
        ? 'footsteps_slow'
        : 'footsteps_normal';
    playFile(file, exiting ? 0.35 : 0.48, () => {
      const steps = speed === 'fast' ? 4 : 3;
      const gap = speed === 'fast' ? 0.16 : speed === 'slow' ? 0.34 : 0.24;
      const baseFreq = hospitalId === 'university' ? 920 : hospitalId === 'general' ? 760 : 540;
      for (let i = 0; i < steps; i++) {
        const vol = exiting ? 0.07 * (1 - i * 0.2) : 0.05 + i * 0.015;
        synthNoise(0.06, baseFreq - i * 40, 1.5, vol, i * gap);
        synthTone(110 - i * 6, 0.05, 'triangle', vol * 0.8, i * gap, 55);
      }
    });
  }

  function playKnock(hospitalId = 'clinic', count = 1) {
    if (masterVol() <= 0) return;
    const isWood = hospitalId === 'clinic';
    const file = isWood ? 'knock_wood' : 'knock_glass';
    const doOnce = (delayMs) => {
      schedule(() => {
        playFile(file, 0.55, () => {
          for (let i = 0; i < 3; i++) {
            const d = i * 0.14;
            if (isWood) {
              synthTone(155 - i * 8, 0.08, 'triangle', 0.16, d, 68);
              synthNoise(0.05, 680, 1.6, 0.1, d);
            } else {
              synthTone(420 - i * 15, 0.05, 'sine', 0.11, d, 210);
              synthNoise(0.04, 1800, 2.0, 0.07, d);
            }
          }
        });
      }, delayMs);
    };
    doOnce(0);
    if (count > 1) doOnce(420);
  }

  function playDoor(hospitalId = 'clinic', type = 'open') {
    if (masterVol() <= 0) return;
    const file = hospitalId === 'university'
      ? 'door_auto'
      : hospitalId === 'clinic'
        ? 'door_handle'
        : 'door_ward';
    playFile(file, 0.42, () => {
      if (hospitalId === 'university') {
        synthNoise(0.28, 1200, 0.9, 0.045, 0, 'bandpass');
        synthTone(260, 0.18, 'sine', 0.04, 0.02, 180);
      } else {
        synthTone(220, 0.05, 'triangle', 0.09, 0, 110);
        synthNoise(0.08, 950, 1.4, 0.06, 0.06);
      }
    });
  }

  function playPaperSlide() {
    if (masterVol() <= 0) return;
    synthNoise(0.14, 2400, 1.0, 0.09, 0);
    synthNoise(0.1, 3200, 1.3, 0.05, 0.05);
  }

  function playTerminalCheck(hospitalId = 'general') {
    if (masterVol() <= 0) return;
    if (hospitalId === 'clinic') {
      synthTone(130, 0.12, 'sine', 0.15, 0, 58);
      synthNoise(0.07, 850, 1.4, 0.11, 0);
    } else {
      synthTone(880, 0.06, 'sine', 0.07, 0);
      synthTone(1174, 0.07, 'sine', 0.06, 0.07);
    }
  }

  /* ---------------- 공간 환경 효과음 ---------------- */
  function playAmbientEvent(type, hospitalId = 'clinic') {
    if (masterVol() <= 0) return;
    if (type === 'clock') {
      if (window.Sound && Sound.clockTick) Sound.clockTick();
      else synthNoise(0.018, 3600, 3.0, 0.03, 0, 'highpass');
    } else if (type === 'cart') {
      synthNoise(0.65, 220, 2.2, 0.045, 0, 'bandpass');
    } else if (type === 'elevator') {
      synthTone(660, 0.25, 'sine', 0.045, 0);
      synthTone(523, 0.35, 'sine', 0.04, 0.2);
    } else if (type === 'distantBell') {
      synthTone(840, 0.18, 'sine', 0.03, 0);
    } else if (type === 'distantDoor') {
      synthTone(110, 0.09, 'sine', 0.045, 0, 48);
      synthNoise(0.06, 520, 1.4, 0.035, 0.02);
    } else if (type === 'woodCreak') {
      synthTone(190, 0.24, 'triangle', 0.035, 0, 145);
    } else if (type === 'hvac') {
      synthNoise(1.1, 180, 1.0, 0.028, 0, 'lowpass');
    } else if (type === 'terminal') {
      synthTone(1320, 0.04, 'sine', 0.03, 0);
    }
  }

  return {
    setVolume,
    stopAll,
    playFootsteps,
    playKnock,
    playDoor,
    playPaperSlide,
    playTerminalCheck,
    playAmbientEvent
  };
})();
