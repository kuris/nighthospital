/* =========================================================
 *  성인 인물 초상화 SVG 렌더러 — 심야 병동 (NIGHT HOSPITAL)
 *  2004년 한국 의료기관 복장(의사·간호사·환자·원무·연구원) 및
 *  초자연적 이상현상 폴백 레이어 지원
 * ========================================================= */
window.Portraits = (() => {
  const SKINS = {
    fair: ['#f6dcd0', '#e4bfb0'],
    warm: ['#ecc8b4', '#d4a68e'],
    olive: ['#dfbaa2', '#c3977c'],
    pale: ['#f3ece8', '#d7cdca'],
    aged: ['#e4c7b5', '#c5a18b']
  };

  function hashStr(s) {
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function render(look = {}, form = null) {
    const seed = hashStr(JSON.stringify(look));
    const gender = look.gender || (seed % 2 === 0 ? 'f' : 'm');
    const role = look.attire || 'patient';
    const skinKey = form ? 'pale' : (look.skin || ['fair', 'warm', 'olive', 'aged'][seed % 4]);
    const [skin, shade] = SKINS[skinKey] || SKINS.warm;
    const hairColor = look.hairColor || ['#181920', '#2b221e', '#3c3430', '#5a585c'][seed % 4];
    const hairStyle = look.hair || (gender === 'f' ? (seed % 3 === 0 ? 'bob' : seed % 3 === 1 ? 'bun' : 'long') : (seed % 2 === 0 ? 'part' : 'short'));
    const glasses = !!look.glasses;
    const age = look.age || 'adult';

    // 의상 색상 및 디테일
    let coat = '#2e3844', inner = '#1e252e', lapel = '';
    if (role === 'doctor' || role === 'researcher') {
      coat = '#e8edf2'; inner = gender === 'f' ? '#36546b' : '#2c4259';
      lapel = `<path d="M98,215 L120,275 L142,215" fill="none" stroke="#b8c4d0" stroke-width="2"/>
               <rect x="148" y="248" width="22" height="14" rx="2" fill="#d8e3ec" stroke="#6d8296" stroke-width="1"/>`;
    } else if (role === 'nurse') {
      coat = '#dce8ec'; inner = '#8fb6c4';
      lapel = `<path d="M100,218 L120,242 L140,218" fill="#ffffff" stroke="#8fb6c4" stroke-width="1.5"/>`;
    } else if (role === 'patient') {
      coat = '#7c93a6'; inner = '#b9cbd6';
      lapel = `<line x1="106" y1="222" x2="106" y2="300" stroke="#5f7688" stroke-width="2" stroke-dasharray="6 6"/>
               <line x1="134" y1="222" x2="134" y2="300" stroke="#5f7688" stroke-width="2" stroke-dasharray="6 6"/>`;
    } else if (role === 'janitor') {
      coat = '#3b4a42'; inner = '#242e29';
    } else if (role === 'admin') {
      coat = '#262d38'; inner = '#dce2e8';
    }

    // 머리카락 뒤 레이어
    let hairBack = '';
    if (hairStyle === 'long') {
      hairBack = `<path d="M72,95 C64,135 66,195 76,225 L164,225 C174,195 176,135 168,95 Z" fill="${hairColor}"/>`;
    } else if (hairStyle === 'bob') {
      hairBack = `<path d="M73,95 C68,132 70,168 82,182 L158,182 C170,168 172,132 167,95 Z" fill="${hairColor}"/>`;
    } else if (hairStyle === 'bun') {
      hairBack = `<circle cx="120" cy="54" r="20" fill="${hairColor}"/>`;
    }

    // 머리카락 앞 레이어
    let hairFront = '';
    if (gender === 'f') {
      hairFront = `<path d="M76,112 C76,72 95,56 120,56 C145,56 164,72 164,112 C156,88 140,80 120,84 C100,80 84,88 76,112 Z" fill="${hairColor}"/>`;
    } else {
      hairFront = `<path d="M78,108 C78,70 96,56 120,56 C144,56 162,70 162,108 C154,84 138,76 120,78 C102,76 86,84 78,108 Z" fill="${hairColor}"/>`;
    }

    const eyeY = 124;
    const eyeFill = form === 'ghost' || form === 'wonhon' ? '#0a0e0c' : '#181a1f';
    const pupil = form ? `<circle cx="101" cy="${eyeY}" r="1.4" fill="#d9f99d" opacity=".8"/><circle cx="139" cy="${eyeY}" r="1.4" fill="#d9f99d" opacity=".8"/>` : `<circle cx="102" cy="${eyeY - 1}" r="1.5" fill="#fff" opacity=".85"/><circle cx="140" cy="${eyeY - 1}" r="1.5" fill="#fff" opacity=".85"/>`;

    const glassSVG = glasses
      ? `<rect x="86" y="114" width="28" height="19" rx="4" fill="none" stroke="#3b424c" stroke-width="2"/>
         <rect x="126" y="114" width="28" height="19" rx="4" fill="none" stroke="#3b424c" stroke-width="2"/>
         <line x1="114" y1="122" x2="126" y2="122" stroke="#3b424c" stroke-width="2"/>`
      : '';

    const wrinkles = (age === 'middle' || age === 'senior')
      ? `<path d="M92,146 Q95,156 90,162 M148,146 Q145,156 150,162" fill="none" stroke="${shade}" stroke-width="1.3" opacity=".65"/>`
      : '';

    const anomalyFx = form
      ? `<rect width="240" height="300" fill="rgba(12, 34, 28, 0.28)"/>
         <path d="M84,124 Q101,134 101,148 M156,124 Q139,134 139,148" stroke="#1b2a24" stroke-width="1.6" fill="none" opacity=".6"/>`
      : '';

    return `<svg viewBox="0 0 240 300" xmlns="http://www.w3.org/2000/svg" class="portrait-svg ${form ? 'is-anomaly' : ''}">
      <defs>
        <linearGradient id="bg-${seed}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#0f1b19"/>
          <stop offset="100%" stop-color="#070d0c"/>
        </linearGradient>
      </defs>
      <rect width="240" height="300" fill="url(#bg-${seed})"/>
      ${hairBack}
      <path d="M44,300 C46,238 74,214 120,214 C166,214 194,238 196,300 Z" fill="${coat}"/>
      <polygon points="102,214 120,264 138,214" fill="${inner}"/>
      ${lapel}
      <rect x="104" y="176" width="32" height="44" rx="10" fill="${shade}"/>
      <ellipse cx="120" cy="126" rx="41" ry="52" fill="${skin}"/>
      <ellipse cx="78" cy="128" rx="6" ry="11" fill="${shade}"/>
      <ellipse cx="162" cy="128" rx="6" ry="11" fill="${shade}"/>
      ${hairFront}
      <path d="M89,112 Q101,108 111,112" fill="none" stroke="${hairColor}" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M129,112 Q139,108 151,112" fill="none" stroke="${hairColor}" stroke-width="2.6" stroke-linecap="round"/>
      <ellipse cx="101" cy="${eyeY}" rx="6.5" ry="4.2" fill="#f8fafc"/>
      <ellipse cx="139" cy="${eyeY}" rx="6.5" ry="4.2" fill="#f8fafc"/>
      <circle cx="101" cy="${eyeY}" r="3.6" fill="${eyeFill}"/>
      <circle cx="139" cy="${eyeY}" r="3.6" fill="${eyeFill}"/>
      ${pupil}
      <path d="M120,126 L117,144 L123,146" fill="none" stroke="${shade}" stroke-width="1.8" stroke-linecap="round"/>
      ${wrinkles}
      <path d="M107,160 Q120,${form ? '156' : '165'} 133,160" fill="none" stroke="#8a544c" stroke-width="2.1" stroke-linecap="round"/>
      ${glassSVG}
      ${anomalyFx}
    </svg>`;
  }

  return { render };
})();
