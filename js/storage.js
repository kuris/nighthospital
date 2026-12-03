/* =========================================================
 *  localStorage 저장 — 심야 병동 (NIGHT HOSPITAL)
 *  진행 상태 / 의료기관 해금 / 인물·괴담·증거 도감 / 엔딩 / 환경 설정
 * ========================================================= */
window.Store = (() => {
  const KEY = 'nighthospital-v1';
  const VERSION = 1;
  let writable = true;

  function checkWritable() {
    try {
      const k = '__nighthospital_test__';
      localStorage.setItem(k, '1');
      localStorage.removeItem(k);
      writable = true;
    } catch (e) {
      writable = false;
    }
    return writable;
  }
  checkWritable();

  const blank = () => ({
    version: VERSION,
    save: null,
    unlockedHospitals: ['clinic'],
    completedDays: [],
    freeDutyUnlocked: false,
    lore: [],
    characters: [],
    evidence: [],
    endings: [],
    settings: {
      muted: false,
      ambient: true,
      volume: 0.85,
      bgmVolume: 0.85,
      sfxVolume: 0.85,
      voiceEnabled: true,
      voiceVolume: 0.9,
      noFlicker: false,
      noShake: false,
      largeText: false,
      lowSpec: false,
      cctvNoise: 0.7,
      visitorAnim: 'normal',
      sceneFx: 'normal',
      typeSpeed: 'normal',
      ambientSfxVolume: 0.8,
      fastMode: false
    },
    plays: 0
  });

  function read() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return blank();
      const parsed = JSON.parse(raw);
      const base = blank();
      if (!parsed || typeof parsed !== 'object') return base;
      return {
        version: VERSION,
        save: parsed.save || null,
        unlockedHospitals: Array.isArray(parsed.unlockedHospitals) && parsed.unlockedHospitals.length ? parsed.unlockedHospitals : ['clinic'],
        completedDays: Array.isArray(parsed.completedDays) ? parsed.completedDays : [],
        freeDutyUnlocked: !!parsed.freeDutyUnlocked,
        lore: Array.isArray(parsed.lore) ? parsed.lore : [],
        characters: Array.isArray(parsed.characters) ? parsed.characters : [],
        evidence: Array.isArray(parsed.evidence) ? parsed.evidence : [],
        endings: Array.isArray(parsed.endings) ? parsed.endings : [],
        settings: Object.assign(base.settings, parsed.settings || {}),
        plays: Number(parsed.plays) || 0
      };
    } catch (e) {
      return blank();
    }
  }

  function write(d) {
    try {
      d.version = VERSION;
      localStorage.setItem(KEY, JSON.stringify(d));
      writable = true;
    } catch (e) {
      writable = false;
    }
  }

  function update(fn) {
    const d = read();
    fn(d);
    write(d);
    return d;
  }

  function unlockUnique(field, id) {
    let isNew = false;
    update(d => {
      if (id && !d[field].includes(id)) {
        d[field].push(id);
        isNew = true;
      }
    });
    return isNew;
  }

  return {
    isWritable: () => writable,
    getVersion: () => VERSION,
    getSave: () => read().save,
    setSave: s => update(d => { d.save = JSON.parse(JSON.stringify(s)); }),
    clearSave: () => update(d => { d.save = null; }),
    getUnlockedHospitals: () => read().unlockedHospitals,
    unlockHospital: id => unlockUnique('unlockedHospitals', id),
    getCompletedDays: () => read().completedDays,
    markDayCompleted: dayId => unlockUnique('completedDays', dayId),
    isFreeDutyUnlocked: () => read().freeDutyUnlocked,
    unlockFreeDuty: () => update(d => { d.freeDutyUnlocked = true; }),
    getLore: () => read().lore,
    unlockLore: id => unlockUnique('lore', id),
    getCharacters: () => read().characters,
    unlockCharacter: id => unlockUnique('characters', id),
    getEvidence: () => read().evidence,
    unlockEvidence: id => unlockUnique('evidence', id),
    getEndings: () => read().endings,
    unlockEnding: id => update(d => {
      if (id && !d.endings.includes(id)) d.endings.push(id);
      d.plays++;
    }),
    getPlays: () => read().plays,
    getSettings: () => read().settings,
    setSettings: s => update(d => { d.settings = Object.assign(d.settings, s); }),
    exportData: () => JSON.stringify(read(), null, 2),
    importData: jsonStr => {
      try {
        const parsed = JSON.parse(jsonStr);
        if (!parsed || typeof parsed !== 'object') return false;
        write(Object.assign(blank(), parsed));
        return true;
      } catch (e) { return false; }
    },
    resetAll: () => write(blank())
  };
})();
