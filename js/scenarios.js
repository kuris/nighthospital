/* =========================================================
 *  통합 시나리오 어셈블러 — 심야 병동 (NIGHT HOSPITAL)
 *  3개 의료기관 · 15일 · 80명 인물 · 60종 괴담 · 27채널 CCTV · 10종 엔딩
 * ========================================================= */
(() => {
  const root = typeof window !== 'undefined' ? window : global;
  const H = root.HOSPITAL_DATA || {};
  const days = [
    ...(root.DAYS_PHASE1 || []),
    ...(root.DAYS_PHASE2 || []),
    ...(root.DAYS_PHASE3 || [])
  ];

  root.GAME_DATA = {
    config: H.config || {},
    hospitals: H.hospitals || [],
    cctvChannels: H.cctvChannels || [],
    characters: root.CHARACTER_DATA || [],
    lore: root.ANOMALY_DATA || [],
    evidence: root.EVIDENCE_DATA || [],
    endings: root.ENDING_DATA || [],
    days
  };
})();
