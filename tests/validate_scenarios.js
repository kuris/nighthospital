/* Automated scenario, progression & reference validation for NIGHT HOSPITAL */
const fs = require('fs');
const path = require('path');
const assert = require('assert');

const root = path.resolve(__dirname, '..');
global.window = global;

[
  'data/hospitals.js',
  'data/characters.js',
  'data/anomalies.js',
  'data/evidence.js',
  'data/endings.js',
  'data/days_phase1.js',
  'data/days_phase2.js',
  'data/days_phase3.js',
  'js/scenarios.js'
].forEach(rel => require(path.join(root, rel)));

const D = window.GAME_DATA;
assert(D, 'GAME_DATA must be defined');
assert.strictEqual(D.hospitals.length, 3, 'Must have 3 hospitals');
assert.strictEqual(D.days.length, 15, 'Must have 15 days');
assert(D.characters.length >= 80, `Must have >= 80 characters, got ${D.characters.length}`);
assert(D.lore.length >= 60, `Must have >= 60 anomalies, got ${D.lore.length}`);
assert.strictEqual(D.cctvChannels.length, 27, `Must have 27 CCTV channels, got ${D.cctvChannels.length}`);
assert(D.endings.length >= 10, `Must have >= 10 endings, got ${D.endings.length}`);

const charIds = new Set(D.characters.map(c => c.id));
const loreIds = new Set(D.lore.map(l => l.id));
const evIds = new Set(D.evidence.map(e => e.id));
const camIds = new Set(D.cctvChannels.map(c => c.id));

let totalVisitors = 0;
D.days.forEach((d, idx) => {
  assert.strictEqual(d.id, idx + 1, `Day ${idx + 1} id mismatch`);
  assert(Array.isArray(d.visitors) && d.visitors.length >= 3, `Day ${d.id} needs visitors`);
  d.visitors.forEach(v => {
    totalVisitors++;
    assert(v.id && v.name, `Visitor missing id/name on Day ${d.id}`);
    if (v.charId) assert(charIds.has(v.charId), `Unknown charId ${v.charId} on Day ${d.id}`);
    if (v.lore) assert(loreIds.has(v.lore), `Unknown lore ${v.lore} on Visitor ${v.id}`);
    if (v.evidence) assert(evIds.has(v.evidence), `Unknown evidence ${v.evidence} on Visitor ${v.id}`);
  });
  (d.cctvAnomalies || []).forEach(a => {
    assert(camIds.has(a.cam), `Unknown CCTV cam ${a.cam} on Day ${d.id}`);
    if (a.lore) assert(loreIds.has(a.lore), `Unknown lore ${a.lore} on CCTV ${a.id}`);
    if (a.evidence) assert(evIds.has(a.evidence), `Unknown evidence ${a.evidence} on CCTV ${a.id}`);
  });
  (d.phoneEvents || []).forEach(p => {
    if (p.lore) assert(loreIds.has(p.lore), `Unknown lore ${p.lore} on Phone ${p.id}`);
    if (p.evidence) assert(evIds.has(p.evidence), `Unknown evidence ${p.evidence} on Phone ${p.id}`);
  });
  (d.paEvents || []).forEach(p => {
    if (p.lore) assert(loreIds.has(p.lore), `Unknown lore ${p.lore} on PA ${p.id}`);
  });
  (d.callbellEvents || []).forEach(b => {
    if (b.lore) assert(loreIds.has(b.lore), `Unknown lore ${b.lore} on Callbell ${b.id}`);
    if (b.evidence) assert(evIds.has(b.evidence), `Unknown evidence ${b.evidence} on Callbell ${b.id}`);
  });
});

console.log(`PASS: ${D.hospitals.length} hospitals, ${D.days.length} days, ${totalVisitors} visitors, ${D.characters.length} characters, ${D.lore.length} anomalies, ${D.cctvChannels.length} CCTV channels, ${D.evidence.length} evidence items, ${D.endings.length} endings verified.`);
