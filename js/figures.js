// ============================================================
//  ASCENDANT — full-body cartoon figures for every character
//  Seeded from the character, so each one always looks the same.
//  Outfits follow type and specialty; gear shows on the body.
// ============================================================

function figHash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
const FIG_SKIN = ['#f3d2b6', '#e8b48f', '#c98e6a', '#a8714e', '#7a4a2e', '#5c3520'];
const FIG_HAIR = ['#1b1209', '#3b2412', '#6b3e1c', '#a5682c', '#d8b25a', '#8a8a8a', '#b4302a', '#e8e1d4'];
const POWER_AURA = [
  ['pyro', '#f97316'], ['magnet', '#94a3b8'], ['telepath', '#a855f7'], ['strength', '#d97706'], ['speed', '#facc15'], ['intang', '#67e8f9'],
  ['weather', '#38bdf8'], ['teleport', '#c084fc'], ['heal', '#4ade80'], ['density', '#a8a29e'], ['sonic', '#f472b6'], ['precog', '#818cf8'],
  ['regen', '#22c55e'], ['shape', '#2dd4bf'], ['invis', '#e2e8f0'], ['techno', '#22d3ee'], ['size', '#fb923c'], ['gravity', '#6366f1'],
  ['shadow', '#4c1d95'], ['probab', '#eab308'], ['flight', '#60a5fa'],
];
function auraFor(h) {
  const p = (h.powerName || h.bio || '').toLowerCase();
  const m = POWER_AURA.find(([k]) => p.includes(k));
  return m ? m[1] : null;
}

// Returns an SVG string. size = rendered height in px.
function figure(h, size = 150) {
  const k = figHash((h.alias || '') + (h.id || ''));
  const r = (n, sh) => (k >>> sh) % n;
  const skin = FIG_SKIN[r(6, 0)], hair = FIG_HAIR[r(8, 3)];
  const hue = r(360, 6);
  const dead = h.status === 'dead' || h.status === 'rogue';
  const type = h.type, spec = h.spec || '';
  const tanky = (h.traits || []).includes('Tank');
  let build = type === 'construct' ? 24 : type === 'soldier' ? (spec === 'sentinel' || tanky ? 25 : 23) : type === 'galactic' ? 23 : type === 'abnormal' ? (tanky ? 25 : 21) : spec === 'breacher' ? 21 : spec === 'infiltrator' || spec === 'analyst' || spec === 'hacker' ? 17 : 19;
  if (h.special === 'veyron') build = 24;
  if (h.special === 'hope' && !h.ascended) build = 16;
  // how much muscle definition shows through the outfit (0..1)
  const suited = type === 'agent' && ['analyst', 'negotiator'].includes(spec) || (spec === 'hacker' && type === 'agent');
  const muscle = suited ? 0.1 : type === 'agent' ? 0.45 : type === 'construct' ? 0.25 : h.special === 'hope' && !h.ascended ? 0.1 : 1;
  // outfit
  let suit = '#1f2937', accent = '#475569', boots = '#111827', gloves = skin, emblem = null, cape = null, mask = null, helmet = false, aura = null, visor = null;
  if (type === 'agent') {
    if (['operator', 'breacher', 'marksman', 'medic'].includes(spec)) { suit = ['#3f4a2c', '#2b2f36', '#4b4433'][r(3, 9)]; accent = '#1c1f23'; gloves = '#1c1f23'; }
    else if (spec === 'infiltrator') { suit = '#0f1115'; accent = '#22262d'; gloves = '#0f1115'; mask = 'hood'; }
    else if (spec === 'hacker') { suit = ['#334155', '#3f3f46', '#1e3a5f'][r(3, 9)]; accent = '#0f172a'; mask = r(2, 12) ? 'hood' : null; }
    else { suit = ['#1e293b', '#262626', '#312e2b'][r(3, 9)]; accent = '#e5e7eb'; }
  } else if (type === 'soldier') {
    suit = ['hsl(220,55%,30%)', '#3f4a2c', '#7f1d1d', '#1f2937', '#475569', '#1e3a8a', '#14532d', '#4a2c5a'][r(8, 9)]; accent = ['#cbd5e1', '#f0b43c', '#e5534b', '#38bdf8', '#e2e8f0'][r(5, 21)]; boots = '#111827'; gloves = r(2, 24) ? '#111827' : accent; emblem = ['star', 'circle', 'diamond', 'bolt', 'wave'][r(5, 26)]; helmet = r(3, 12) === 0; cape = r(6, 28) === 0 ? accent : null;
  } else if (type === 'abnormal') {
    suit = `hsl(${hue},62%,40%)`; accent = `hsl(${(hue + 150) % 360},70%,58%)`; boots = `hsl(${hue},45%,22%)`; gloves = boots;
    emblem = ['bolt', 'diamond', 'circle', 'star', 'wave'][r(5, 9)]; cape = r(3, 12) === 0 ? `hsl(${(hue + 180) % 360},55%,35%)` : null; mask = ['domino', null, 'cowl', null][r(4, 14)];
    aura = auraFor(h);
  } else if (type === 'galactic') {
    suit = `hsl(${hue},40%,28%)`; accent = '#f0b43c'; boots = '#f0b43c'; gloves = '#f0b43c'; emblem = 'star'; cape = '#7a1d1d'; aura = '#f0b43c';
  } else if (type === 'construct') {
    suit = '#64748b'; accent = '#2dd4bf'; boots = '#334155'; gloves = '#475569'; visor = '#2dd4bf'; helmet = true;
  }
  const gear = h.gear || {};
  const armor = gear.armor, weapon = gear.weapon, gadget = gear.gadget;
  const cx = 50, sh = build;
  let s = '';
  // aura & shadow
  if (aura) s += `<ellipse cx="50" cy="92" rx="38" ry="74" fill="${aura}" opacity=".18"/><ellipse cx="50" cy="92" rx="30" ry="62" fill="${aura}" opacity=".14"/>`;
  if (gadget === 'phase') s += `<ellipse cx="50" cy="92" rx="34" ry="70" fill="none" stroke="#a5f3fc" stroke-width="1.5" stroke-dasharray="3 4" opacity=".8"/>`;
  s += `<ellipse cx="50" cy="164" rx="24" ry="4" fill="#000" opacity=".25"/>`;
  // cape
  if (cape) s += `<path d="M${cx - sh + 2} 47 Q${cx - sh - 12} 110 ${cx - sh - 8} 152 L${cx + sh + 8} 152 Q${cx + sh + 12} 110 ${cx + sh - 2} 47 Z" fill="${cape}" stroke="#0b0f1a" stroke-width=".7"/>`;
  // shading gradient and part helper: flat color + comic shading + ink outline
  const gid = 'sh' + k.toString(36);
  s += `<defs><linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".32"/></linearGradient></defs>`;
  const part = (d, col) => `<path d="${d}" fill="${col}" stroke="#0b0f1a" stroke-width=".7" stroke-linejoin="round"/><path d="${d}" fill="url(#${gid})"/>`;
  const line = (d, o) => `<path d="${d}" fill="none" stroke="#0b0f1a" stroke-width=".95" stroke-linecap="round" opacity="${Math.min(1, o * 1.5)}"/>`;
  const hl = (d, o) => `<path d="${d}" fill="#fff" opacity="${o}"/>`;
  const X = (dx, m) => (m ? cx + dx : cx - dx); // left side by default, m = mirror to the right
  const M = muscle, W = sh + (M >= 0.9 ? 2 : 0);
  const heroPose = M >= 0.9 && h.special !== 'veyron'; // fists on hips, feet planted wide
  const sp = heroPose ? 3 : 0;
  const legCol = suited ? '#1f2937' : type === 'agent' && spec !== 'infiltrator' ? (['operator', 'breacher', 'marksman', 'medic'].includes(spec) ? suit : '#1f2937') : suit;
  // centaur body for Veyron
  if (h.special === 'veyron') {
    s += part('M16 110 Q14 98 30 98 L74 98 Q88 100 86 116 Q84 130 70 130 L30 130 Q16 128 16 110 Z', '#8b5a2b');
    [[20, 124], [32, 126], [60, 126], [72, 124]].forEach(([x, y]) => { s += part(`M${x} ${y} C${x - 2} ${y + 12} ${x + 1} ${y + 20} ${x} ${y + 32} L${x + 7} ${y + 32} C${x + 8} ${y + 20} ${x + 9} ${y + 10} ${x + 8} ${y}Z`, '#7a4a22'); s += `<rect x="${x - 1}" y="${y + 30}" width="9" height="4" fill="#1b1209"/>`; });
    s += line('M30 104 Q50 112 72 104', 0.35) + `<path d="M84 110 q14 8 6 34" stroke="#3b2412" stroke-width="5" fill="none"/>`;
  } else {
    for (const m of [false, true]) {
      // thigh with quad sweep, then calf
      const thigh = `M${X(13, m)} 94 C${X(17 + M * 2.5, m)} 104 ${X(16 + M * 2.5 + sp * 0.6, m)} 118 ${X(11 + sp * 0.8, m)} 129 L${X(3 + sp * 0.8, m)} 129 C${X(2, m)} 117 ${X(1, m)} 105 ${X(1, m)} 96 Z`;
      const calf = `M${X(11 + sp * 0.8, m)} 128 C${X(14.5 + M * 2 + sp, m)} 135 ${X(12.5 + sp, m)} 142 ${X(10 + sp, m)} 149 L${X(4 + sp, m)} 149 C${X(3 + sp, m)} 141 ${X(3 + sp * 0.8, m)} 134 ${X(3 + sp * 0.8, m)} 128 Z`;
      s += part(thigh, legCol) + part(calf, legCol);
      if (M > 0.3) s += line(`M${X(14, m)} 102 Q${X(9, m)} 112 ${X(7.5 + sp * 0.6, m)} 125`, 0.35 * M) + line(`M${X(4, m)} 104 Q${X(6, m)} 114 ${X(5 + sp * 0.6, m)} 124`, 0.25 * M) + line(`M${X(9.5 + sp * 0.8, m)} 127 Q${X(6.5 + sp * 0.8, m)} 129.5 ${X(5 + sp * 0.8, m)} 127`, 0.4 * M) + line(`M${X(12 + sp, m)} 133 Q${X(9 + sp, m)} 138 ${X(10 + sp, m)} 145`, 0.3 * M);
      s += part(`M${X(11 + sp, m)} 146 L${X(3 + sp, m)} 146 L${X(2.5 + sp, m)} 156 L${X(14 + sp, m)} 156 Q${X(14 + sp, m)} 150 ${X(11 + sp, m)} 146 Z`, boots);
    }
    s += part(`M${cx - 13} 92 L${cx + 13} 92 L${cx + 13} 100 Q${cx} 104 ${cx - 13} 100 Z`, legCol);
  }
  // torso: traps, broad shoulders, lats tapering to the waist
  const torso = `M${cx - 6} 41 Q${cx - W + 2} 43 ${cx - W + 1} 47 C${cx - W - 1 - M} 54 ${cx - W + 1} 63 ${cx - W + 4 + (1 - M) * 2} 72 Q${cx - 11} 84 ${cx - 12} 96 L${cx + 12} 96 Q${cx + 11} 84 ${cx + W - 4 - (1 - M) * 2} 72 C${cx + W - 1} 63 ${cx + W + 1 + M} 54 ${cx + W - 1} 47 Q${cx + W - 2} 43 ${cx + 6} 41 Z`;
  s += part(torso, suit);
  if (M > 0.3) {
    // pecs
    for (const m of [false, true]) s += hl(`M${X(1, m)} 50 Q${X(W - 5, m)} 48 ${X(W - 4, m)} 55 Q${X(W - 7, m)} 62 ${X(1, m)} 61 Z`, 0.06 * M) + line(`M${X(W - 4, m)} 56 Q${X(W - 8, m)} 62.5 ${X(1, m)} 61.5`, 0.45 * M);
    s += line(`M${cx} 49 L${cx} 62`, 0.3 * M);
    // abs and obliques
    if (M > 0.6) {
      [65, 72, 79].forEach((y, i) => { for (const m of [false, true]) s += `<rect x="${m ? cx + 1 : cx - 7 + i * 0.4}" y="${y}" width="${6 - i * 0.4}" height="5.6" rx="2.2" fill="#fff" opacity=".05" stroke="#0b0f1a" stroke-width=".6" stroke-opacity="${0.38 * M}"/>`; });
      for (const m of [false, true]) s += line(`M${X(10, m)} 64 Q${X(12.5, m)} 78 ${X(11, m)} 90`, 0.35 * M) + line(`M${X(W - 3, m)} 58 Q${X(W - 5, m)} 63 ${X(11, m)} 66`, 0.25 * M);
    }
  }
  // business suit details
  if (type === 'agent' && ['analyst', 'negotiator'].includes(spec)) s += `<path d="M${cx - 6} 50 L${cx} 70 L${cx + 6} 50 Z" fill="#f8fafc"/><path d="M${cx - 1.5} 54 h3 l1 16 l-2.5 4 l-2.5 -4 Z" fill="${['#7f1d1d', '#1e3a8a', '#14532d'][r(3, 15)]}"/>`;
  // tactical vest
  if (type === 'agent' && ['operator', 'breacher', 'marksman', 'medic'].includes(spec)) s += `<path d="M${cx - sh + 5} 52 L${cx + sh - 5} 52 L${cx + 11} 88 L${cx - 11} 88 Z" fill="${accent}" opacity=".92" stroke="#0b0f1a" stroke-width=".6"/><rect x="${cx - 9}" y="72" width="6" height="8" rx="1" fill="#2f3237"/><rect x="${cx + 3}" y="72" width="6" height="8" rx="1" fill="#2f3237"/><rect x="${cx - 3}" y="62" width="6" height="7" rx="1" fill="#2f3237"/>`;
  if (spec === 'medic') s += `<rect x="${cx + sh - 8}" y="58" width="9" height="9" fill="#fff"/><path d="M${cx + sh - 4.5} 59.5 v6 M${cx + sh - 7.5} 62.5 h6" stroke="#dc2626" stroke-width="2"/>`;
  // emblem
  const ey = 56;
  if (emblem === 'star') s += `<path d="M50 ${ey - 7} l2.4 5 5.4 .6 -4 3.8 1 5.4 -4.8 -2.6 -4.8 2.6 1 -5.4 -4 -3.8 5.4 -.6z" fill="${accent}"/>`;
  if (emblem === 'bolt') s += `<path d="M52 ${ey - 8} l-7 10 h5 l-3 8 l9 -11 h-5 z" fill="${accent}"/>`;
  if (emblem === 'diamond') s += `<path d="M50 ${ey - 8} l7 8 -7 8 -7 -8z" fill="${accent}"/>`;
  if (emblem === 'circle') s += `<circle cx="50" cy="${ey}" r="7" fill="none" stroke="${accent}" stroke-width="3"/>`;
  if (emblem === 'wave') s += `<path d="M42 ${ey} q4 -6 8 0 t8 0" stroke="${accent}" stroke-width="3" fill="none"/>`;
  if (type === 'construct') s += `<rect x="42" y="60" width="16" height="10" rx="2" fill="#0f172a"/><rect x="44" y="62" width="12" height="6" fill="${accent}" opacity=".8"/>`;
  // belt
  s += `<rect x="${cx - 12.5}" y="91" width="25" height="5" rx="1" fill="${type === 'abnormal' || type === 'galactic' ? accent : '#111'}" stroke="#0b0f1a" stroke-width=".6"/>`;
  // arms: deltoid cap, bicep, forearm, fist
  const sleeve = suit;
  for (const m of [false, true]) {
    const armed = m && (weapon || h.special === 'veyron');
    if (heroPose && !armed) {
      // elbow out, fist planted on the hip
      const upper = `M${X(W - 3, m)} 46 C${X(W + 7, m)} 49 ${X(W + 14 + M, m)} 59 ${X(W + 13, m)} 71 L${X(W + 6.5, m)} 72 C${X(W + 6, m)} 63 ${X(W + 1, m)} 57 ${X(W - 4, m)} 55 Z`;
      const fore = `M${X(W + 13, m)} 70 C${X(W + 13, m)} 79 ${X(22, m)} 89 ${X(17.5, m)} 93 L${X(15.5, m)} 88 C${X(19, m)} 85 ${X(W + 5, m)} 78 ${X(W + 6.5, m)} 71 Z`;
      s += part(upper, sleeve) + part(fore, sleeve);
      s += line(`M${X(W + 10, m)} 57 Q${X(W + 5, m)} 61 ${X(W + 3, m)} 57`, 0.45) + line(`M${X(W + 10, m)} 76 Q${X(W + 5, m)} 82 ${X(20, m)} 87`, 0.3);
      s += `<ellipse cx="${X(W - 0.5, m)}" cy="49" rx="${6 + M * 2.5}" ry="${6.5 + M * 2}" fill="${sleeve}" stroke="#0b0f1a" stroke-width=".7"/><ellipse cx="${X(W - 0.5, m)}" cy="49" rx="${6 + M * 2.5}" ry="${6.5 + M * 2}" fill="url(#${gid})"/>` + line(`M${X(W - 6, m)} 52 Q${X(W, m)} 56 ${X(W + 6, m)} 52`, 0.35);
      s += `<circle cx="${X(16, m)}" cy="91.5" r="5" fill="${gloves}" stroke="#0b0f1a" stroke-width=".6"/>`;
      continue;
    }
    const upper = `M${X(W - 3, m)} 47 C${X(W + 5 + M * 2.5, m)} 52 ${X(W + 7 + M * 3, m)} 63 ${X(W + 5.5, m)} 74 L${X(W - 0.5, m)} 74 C${X(W - 1, m)} 66 ${X(W - 2, m)} 58 ${X(W - 4, m)} 54 Z`;
    const fore = `M${X(W + 5.5, m)} 73 C${X(W + 8 + M * 1.5, m)} 80 ${X(W + 7, m)} 89 ${X(W + 5, m)} 97 L${X(W + 0.5, m)} 97 C${X(W - 0.5, m)} 89 ${X(W - 0.5, m)} 80 ${X(W - 0.5, m)} 73 Z`;
    s += part(upper, sleeve) + part(fore, sleeve);
    s += `<ellipse cx="${X(W - 0.5, m)}" cy="50" rx="${5.5 + M * 2}" ry="${6 + M * 1.5}" fill="${sleeve}" stroke="#0b0f1a" stroke-width=".7"/><ellipse cx="${X(W - 0.5, m)}" cy="50" rx="${5.5 + M * 2}" ry="${6 + M * 1.5}" fill="url(#${gid})"/>`;
    if (M > 0.3) s += line(`M${X(W + 5.5, m)} 61 Q${X(W + 2, m)} 66 ${X(W + 0.5, m)} 61`, 0.4 * M) + line(`M${X(W + 6, m)} 80 Q${X(W + 4, m)} 85 ${X(W + 3, m)} 92`, 0.3 * M);
    s += `<circle cx="${X(W + 3, m)}" cy="100" r="${4.2 + M * 0.6}" fill="${gloves}" stroke="#0b0f1a" stroke-width=".6"/>`;
  }
  // armor gear
  if (armor) {
    const ac = armor === 'armor1' ? '#4b5563' : armor === 'armor2' ? '#64748b' : '#94a3b8';
    for (const m of [false, true]) s += part(`M${X(W + 7, m)} 50 Q${X(W + 3, m)} 40 ${X(W - 7, m)} 45 L${X(W - 6, m)} 52 Q${X(W + 1, m)} 50 ${X(W + 7, m)} 56 Z`, ac);
    if (armor !== 'armor1') s += part(`M${cx - W + 7} 52 L${cx + W - 7} 52 L${cx + W - 9} 74 Q${cx} 78 ${cx - W + 9} 74 Z`, ac) + line(`M${cx} 53 L${cx} 75`, 0.4);
    if (armor === 'armor3') s += `<circle cx="50" cy="63" r="4" fill="#38bdf8" stroke="#0b0f1a" stroke-width=".6"/>`;
  }
  // weapon
  if (weapon === 'weapon1' || weapon === 'weapon2') s += `<g transform="rotate(-28 ${cx + sh + 3} 100)"><rect x="${cx + sh + 2}" y="82" width="6" height="36" rx="1.5" fill="#1f2937"/><rect x="${cx + sh + 3.5}" y="72" width="3" height="12" fill="${weapon === 'weapon2' ? '#f97316' : '#374151'}"/></g>`;
  if (weapon === 'weapon3') s += `<rect x="${cx + sh + 5}" y="40" width="3" height="80" fill="#cbd5e1"/><path d="M${cx + sh + 6.5} 30 l5 12 h-10z" fill="#38bdf8"/>`;
  if (h.special === 'veyron') s += `<rect x="${cx + sh + 5}" y="20" width="3" height="100" fill="#8b5a2b"/><path d="M${cx + sh + 6.5} 10 l5 12 h-10z" fill="#cbd5e1"/>`;
  if (gadget === 'medkit') s += `<rect x="${cx - sh + 2}" y="92" width="9" height="8" rx="1" fill="#f8fafc"/><path d="M${cx - sh + 6.5} 93.5 v5 M${cx - sh + 4} 96 h5" stroke="#dc2626" stroke-width="1.6"/>`;
  // neck & head
  s += `<path d="M${45 - muscle * 1.5} 49 L${45 - muscle} 39 L${55 + muscle} 39 L${55 + muscle * 1.5} 49 Z" fill="${skin}" stroke="#0b0f1a" stroke-width=".6"/>`;
  s += `<path d="M38 30 Q38 18 50 18 Q62 18 62 30 Q62 38 56 42 Q50 45 44 42 Q38 38 38 30 Z" fill="${skin}" stroke="#0b0f1a" stroke-width=".7"/><path d="M57 24 Q61 30 58 40 Q62 34 62 29 Z" fill="#000" opacity=".12"/>`;
  // hair
  const hs = r(6, 18);
  if (!helmet && mask !== 'hood' && mask !== 'cowl') {
    if (hs === 0) s += `<path d="M38 30 q2 -15 12 -15 q10 0 12 15 q-4 -7 -12 -7 q-8 0 -12 7z" fill="${hair}"/>`;
    if (hs === 1) s += `<path d="M38 31 q0 -17 12 -17 q12 0 12 17 l0 14 q-3 -12 -3 -18 q-9 -4 -18 0 q0 6 -3 18z" fill="${hair}"/>`;
    if (hs === 2) s += `<path d="M39 28 q3 -13 11 -13 q8 0 11 13 q-11 -6 -22 0z" fill="${hair}"/><circle cx="62" cy="28" r="4" fill="${hair}"/>`;
    if (hs === 3) s += `<circle cx="44" cy="22" r="6" fill="${hair}"/><circle cx="50" cy="19" r="6.5" fill="${hair}"/><circle cx="56" cy="22" r="6" fill="${hair}"/><circle cx="40" cy="28" r="4.5" fill="${hair}"/><circle cx="60" cy="28" r="4.5" fill="${hair}"/>`;
    if (hs === 4) s += `<path d="M39 27 q2 -10 11 -11 q9 1 11 11 z" fill="${hair}"/>`;
    // hs 5: bald
  }
  if (h.special === 'veyron') s += `<path d="M38 28 q2 -14 12 -14 q10 0 12 14 q-6 -6 -12 -6 q-6 0 -12 6z" fill="#6b3e1c"/><path d="M60 24 q14 2 12 18" stroke="#6b3e1c" stroke-width="5" fill="none"/>`;
  // masks / helmets
  if (mask === 'hood') s += `<path d="M36 34 q0 -22 14 -22 q14 0 14 22 l-3 10 h-22z" fill="${suit}" opacity=".95"/><circle cx="50" cy="33" r="9.5" fill="${skin}"/>`;
  if (mask === 'cowl') s += `<path d="M37.5 33 q0 -21 12.5 -21 q12.5 0 12.5 21 l-2 2 q-10 -5 -21 0z" fill="${suit}"/><path d="M41 16 l2 -6 l3 5 M59 16 l-2 -6 l-3 5" fill="${suit}" stroke="${suit}" stroke-width="2"/>`;
  if (helmet) s += `<path d="M37 32 q0 -20 13 -20 q13 0 13 20 v4 h-26z" fill="${type === 'construct' ? '#475569' : '#1e293b'}"/><rect x="40" y="28" width="20" height="6" rx="3" fill="${visor || '#38bdf8'}" opacity=".9"/>`;
  // face
  if (!helmet) {
    if (mask === 'domino') s += `<path d="M40 29 q10 -5 20 0 l0 5 q-10 -3 -20 0z" fill="${accent}"/>`;
    s += `<circle cx="45.5" cy="31.5" r="1.3" fill="${mask === 'domino' ? '#fff' : '#1b1209'}"/><circle cx="54.5" cy="31.5" r="1.3" fill="${mask === 'domino' ? '#fff' : '#1b1209'}"/>`;
    s += `<path d="M46.5 37.5 q3.5 ${h.status === 'ok' ? 2.5 : -1.5} 7 0" stroke="#5a2e1a" stroke-width="1.2" fill="none"/>`;
    if (type === 'agent' && spec === 'marksman') s += `<rect x="42" y="29" width="16" height="4" rx="2" fill="#111"/>`;
  }
  if (gadget === 'optics') s += `<rect x="40" y="28" width="20" height="6" rx="3" fill="#16a34a" opacity=".85"/>`;
  if (gadget === 'cloak') s = `<g opacity=".72">${s}</g>`;
  if (type === 'galactic') s += `<circle cx="50" cy="31" r="15" fill="none" stroke="#f0b43c" stroke-width="1.5" opacity=".7"/>`;
  // injury bandage
  if (h.injury > 0 && !dead) s += `<path d="M39 24 q11 -5 22 0" stroke="#f8fafc" stroke-width="3.5" fill="none"/><circle cx="57" cy="23" r="1.6" fill="#dc2626"/>`;
  // rank insignia
  if (h.rank === 'director') s += `<path d="M${cx - sh + 8} 58 l1.6 3.4 3.6 .4 -2.7 2.5 .8 3.6 -3.3 -1.8 -3.3 1.8 .8 -3.6 -2.7 -2.5 3.6 -.4z" fill="#f0b43c"/>`;
  if (h.rank === 'captain') s += `<path d="M${cx - sh - 7} 66 l5 -3 l5 3 M${cx - sh - 7} 70 l5 -3 l5 3" stroke="#f0b43c" stroke-width="1.8" fill="none"/>`;
  const style = dead ? 'filter:grayscale(1);opacity:.55' : '';
  return `<svg viewBox="0 0 100 170" width="${Math.round(size * 100 / 170)}" height="${size}" style="${style}" aria-hidden="true">${s}</svg>`;
}

// Picture for a character: their real art if they have it, otherwise their figure
function heroPicture(h, size) {
  const art = typeof heroFullArt === 'function' ? heroFullArt(h) : null;
  if (art && typeof ART !== 'undefined' && ART[art]) return `<img class="figart" src="${ART[art]}" alt="" style="height:${size}px;width:${Math.round(size * 0.62)}px;${h.status === 'dead' || h.status === 'rogue' ? 'filter:grayscale(1);opacity:.6' : ''}">`;
  return figure(h, size);
}
