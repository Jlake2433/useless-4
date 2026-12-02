// ============================================================
//  ASCENDANT — user interface
// ============================================================

const UI = { tab: 'board', map: 'us', sel: null, filter: 'all', showReport: false, onConfirm: null, polTarget: null };
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const KIND_COLOR = { trail: '#4b5563', crime: '#3b6fd8', disaster: '#e07b24', abnormal: '#8b4fd6', villain: '#b3261e', rival: '#c2410c', alien: '#1f9e7a', salvage: '#5b7290', cosmic: '#c026d3', coalition: '#2f8f4e', raid: '#7a1f1b' };

function toast(msg) { if (!msg) return; const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), 2800); }
function bar(v, max, color) { return `<div class="bar"><div style="width:${clamp((v / max) * 100, 0, 100)}%;background:${color}"></div></div>`; }
function chips(traits) { return `<div class="chips">${traits.map((t) => `<span class="chip" title="${esc(TRAITS[t] || '')}">${t}</span>`).join('')}</div>`; }
function tierBadge(p) { const t = tierOf(p); return `<span class="tbadge tier${t}">${TIERS[t].name}</span>`; }
const fmtM = (n) => `$${n}M`;

// ---------- Procedural portraits ----------
function hash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
const HERO_ART = { mercy: 'mercy_face', hope: 'hope_face', viking: 'viking_face', vroom: 'vroom_face', pacifier: 'pacifier_face', veyron: 'veyron_face' };
const VILLAIN_ART = { faith: 'faith_fight_face', cleaved: 'knight_face', stormbringer: 'viking_face', grudge: 'grudge_face', pinstripe: 'pinstripe_face', cryinglady: 'cryinglady_face', cataclysm: 'cataclysm_face', blank: 'blank_face' };
// Fighting-stance art, keyed by villain id or hero special id. Add entries as new art arrives.
const FIGHT_ART = { grudge: 'grudge', pinstripe: 'pinstripe', faith: 'faith_fight', cryinglady: 'cryinglady', cataclysm: 'cataclysm', blank: 'blank', enden: 'enden_peak', vroom: 'vroom', pacifier: 'pacifier' };
const hasArt = (k) => typeof ART !== 'undefined' && k && ART[k];
// Fight art for a hero on a case (some depend on the hero's current form)
function heroFightKey(h) { if (h.special === 'hope') return h.ascended ? 'hope_powered' : null; return FIGHT_ART[h.special]; }
function fightNames() {
  const out = [];
  Object.entries(FIGHT_ART).forEach(([id, key]) => {
    const v = VILLAINS.find((x) => x.id === id) || (id === 'cataclysm' ? CATACLYSM : null) || (G.customVillains && G.customVillains[id]); const g = GALACTIC_HEROES.find((x) => x.id === id) || { vroom: { alias: 'Vroom' }, pacifier: { alias: 'The Pacifier' } }[id];
    const name = (v && v.alias) || (g && g.alias); const k = hasArt(key + '_face') ? key + '_face' : key; if (name && hasArt(k)) out.push([name, k]);
  });
  return out;
}
function artKey(h) {
  if (h.special === 'enden') return h.level >= 5 ? 'enden_peak_face' : 'enden_face';
  if (h.special === 'hope' && h.ascended) return 'hope_powered_face';
  if (h.special === 'hope' && G.flags.faithFree && !G.flags.faithFallen) return 'hope_torment_face';
  return HERO_ART[h.special] || null;
}
function artImg(key, size, extra = '') {
  return `<img src="${ART[key]}" width="${size}" height="${size}" alt="" style="border-radius:50%;object-fit:cover;flex:none;${extra}">`;
}
function portrait(h, size = 48) {
  const ak = typeof ART !== 'undefined' && artKey(h);
  if (ak && ART[ak]) return artImg(ak, size, h.status === 'dead' ? 'filter:grayscale(1);opacity:.6' : '');
  const k = hash(h.alias + h.id);
  const hue = k % 360, skin = ['#f1c7a3', '#d9a07a', '#a8714e', '#7a4a2e', '#c98e6a'][k % 5];
  const suit = `hsl(${hue},55%,${h.type === 'agent' ? 22 : 38}%)`;
  const trim = h.type === 'galactic' ? '#f0b43c' : `hsl(${(hue + 160) % 360},70%,60%)`;
  const bg = HERO_TYPES[h.type].color;
  const mask = (k >>> 3) % 4; // 0 none, 1 domino, 2 full cowl, 3 visor
  let face = '';
  if (h.type === 'agent') face = `<rect x="17" y="22" width="14" height="3" rx="1" fill="#111"/>`; // sunglasses
  else if (mask === 1) face = `<path d="M15 21 Q24 17 33 21 L33 25 Q24 23 15 25Z" fill="${suit}"/><circle cx="20" cy="23" r="1.3" fill="#fff"/><circle cx="28" cy="23" r="1.3" fill="#fff"/>`;
  else if (mask === 2) face = `<path d="M13 22 Q13 9 24 9 Q35 9 35 22 L35 25 Q24 21 13 25Z" fill="${suit}"/><path d="M17 22 l5 1 M31 22 l-5 1" stroke="#fff" stroke-width="2"/>`;
  else if (mask === 3) face = `<rect x="15" y="20" width="18" height="5" rx="2.5" fill="${trim}"/>`;
  const emblem = ['M24 37 l3 5 h-6z', 'M21 38 h6 v4 h-6z', 'M24 36 l4 4 l-4 4 l-4 -4z', 'M20 40 a4 4 0 1 0 8 0 a4 4 0 1 0 -8 0'][(k >>> 5) % 4];
  const glow = h.type === 'galactic' || heroPower(h) >= 1200 ? `<circle cx="24" cy="24" r="23" fill="none" stroke="#f0b43c" stroke-width="2" opacity=".8"/>` : '';
  const dead = h.status === 'dead' ? 'filter:grayscale(1);opacity:.6' : '';
  return `<svg width="${size}" height="${size}" viewBox="0 0 48 48" style="${dead}" aria-hidden="true"><circle cx="24" cy="24" r="24" fill="${bg}"/><path d="M6 48 Q8 32 24 31 Q40 32 42 48Z" fill="${suit}"/><path d="${emblem}" fill="${trim}"/><circle cx="24" cy="21" r="10" fill="${skin}"/>${face}${glow}</svg>`;
}

// ---------- Start screen ----------
function renderStart() {
  $('#start').innerHTML = `<div class="start-inner">
    <div><h1 class="logo">ASCENDANT</h1><div class="tagline">From street crime to the end of the universe</div></div>
    <p style="max-width:65ch;color:#c9d2e6">God sheds Divine Sweat, and every drop becomes a being of unparalleled power. Their blood and tears make lesser ones. And the first drop, Faith, wants it all. Build an American task force into the most powerful superhuman organization on Earth, and then beyond it. Choose which crimes to stop and whom to recruit from a bulletin board that never runs out. Outmaneuver rival institutions, put down villains, and race your power up the scale before something from out there notices.</p>
    <div class="phases">${PHASES.slice(1).map((p, i) => `<div><i>PHASE ${i + 1}</i><b>${p.name}</b>${p.blurb}</div>`).join('')}</div>
    <div class="startbox">
      <label for="orgname"><b>Name your organization</b></label>
      <input id="orgname" maxlength="40" placeholder="The Vanguard Initiative">
      <div class="row"><button class="primary" data-act="start">Take command</button>
      ${hasSave('auto') ? '<button data-act="continue">Continue last game</button>' : ''}
      ${hasSave('manual') ? '<button data-act="loadmanual">Load saved game</button>' : ''}</div>
    </div>
  </div>`;
}

// ---------- Events ----------
document.addEventListener('click', (e) => {
  const a = e.target.closest('[data-act]');
  if (!a) return;
  if (a.tagName === 'A') e.preventDefault();
  act(a.dataset.act, a.dataset, a);
});

function enterGame() { $('#start').classList.add('hidden'); $('#game').classList.remove('hidden'); UI.tab = 'board'; UI.map = 'us'; UI.sel = null; renderAll(); showNextModal(); }

function act(name, d, el) {
  let msg = null;
  switch (name) {
    case 'start': newGame(($('#orgname').value || '').trim() || 'The Vanguard Initiative'); enterGame(); return;
    case 'continue': if (loadGame('auto')) enterGame(); else toast('No compatible save found.'); return;
    case 'loadmanual': if (loadGame('manual')) enterGame(); else toast('No compatible save found.'); return;
    case 'tab': UI.tab = d.id; if (d.id !== 'board' && d.id !== 'recruit') UI.sel = null; break;
    case 'map': UI.map = d.id; break;
    case 'filter': UI.filter = d.id; break;
    case 'region': UI.filter = d.id; UI.tab = 'board'; break;
    case 'sel': UI.sel = UI.sel === d.id ? null : d.id; if (d.tab) UI.tab = d.tab; break;
    case 'pin': UI.sel = d.id; UI.tab = d.tab; UI.filter = 'all'; setTimeout(() => { const c = document.getElementById('case-' + d.id); if (c) c.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }, 30); break;
    case 'assign': {
      const h = G.heroes[d.hero];
      const on = h.assign && h.assign.kind === d.kind && h.assign.id === d.id;
      msg = on ? assignHero(d.hero, null) : assignHero(d.hero, d.kind, d.id);
      break;
    }
    case 'unassign': assignHero(d.hero, null); break;
    case 'train': { const h = G.heroes[d.hero]; msg = h.assign && h.assign.kind === 'train' ? assignHero(d.hero, null) : assignHero(d.hero, 'train'); break; }
    case 'ally': msg = callAlly(d.id, d.org); break;
    case 'investigate': { const l = G.leads.find((x) => x.id === d.id); if (G.org.intel < 1) msg = 'Need 1 intel.'; else { G.org.intel -= 1; l.investigated = true; msg = 'Background check complete.'; } break; }
    case 'auto': { const n = autoAssign(); msg = n ? `Your advisor staffed ${n} case${n === 1 ? '' : 's'}. Review before ending the turn.` : 'Your advisor found no cases your free heroes can win.'; break; }
    case 'hire': msg = hireAgent(); break;
    case 'soldier': msg = queueSoldier(); break;
    case 'build': msg = build(d.id); break;
    case 'research': startResearch(d.id); msg = `Researching ${RESEARCH.find((r) => r.id === d.id).name}.`; break;
    case 'crash': msg = crashFund(); break;
    case 'prisoner': msg = prisonerAction(d.id, d.op); break;
    case 'org': if (d.op === 'raid' || d.op === 'leave') { confirmAsk(d.op === 'raid' ? `Raid ${orgDef(d.id).name}'s headquarters? They will become hostile.` : `Leave your coalition with ${orgDef(d.id).name}?`, d.op === 'raid' ? 'Plan the raid' : 'Leave coalition', () => toast(orgAction(d.id, d.op))); return; } msg = orgAction(d.id, d.op); break;
    case 'fulfill': msg = fulfillDemand(d.id); break;
    case 'refuse': msg = refuseDemand(d.id); break;
    case 'vote': G.council.playerVote = d.v; msg = `You'll vote ${d.v.toUpperCase()}.`; break;
    case 'lobby': msg = lobby(d.id, d.v); break;
    case 'propose': { const type = $('#propType').value; const arg = type === 'mandate' ? $('#propRegion').value : type === 'sanctions' ? $('#propOrg').value : null; msg = proposeResolution(type, arg); break; }
    case 'office': msg = openOffice($('#officeRegion').value); break;
    case 'erase': confirmAsk('Have Mercy erase this case from reality? Each erasure takes a piece of who she is.', 'Erase it', () => toast(mercyErase(d.id))); return;
    case 'wish': if (d.k === 'self') { confirmAsk('Ask Hope to wish for power for himself? This will crack his restraint, and Faith will break free or grow stronger.', 'Make the wish', () => { toast(hopeWish('self')); }); return; } msg = hopeWish(d.k); break;
    case 'codex': UI.codex = d.id; break;
    case 'profile': showProfile(d.kind, d.id); return;
    case 'talk': msg = talkDown(d.hero); break;
    case 'rank': if (d.r === 'director' && director()) { confirmAsk(`Replace ${director().alias} as Director with ${G.heroes[d.hero].alias}?`, 'Appoint', () => toast(promote(d.hero, 'director'))); return; } msg = promote(d.hero, d.r === 'none' ? null : d.r); break;
    case 'role': msg = setRole(d.hero, d.r); break;
    case 'dismiss': confirmAsk(`Dismiss ${G.heroes[d.hero].alias}? They will leave for good.`, 'Dismiss', () => { G.heroes[d.hero].status = 'gone'; }); return;
    case 'endturn': {
      if (G.pending.length) { showNextModal(); return; }
      const idle = heroes().filter((h) => !h.assign && h.injury === 0).length;
      const doEnd = () => { endTurn(); UI.showReport = true; UI.sel = null; renderAll(); showNextModal(); };
      if (idle >= 3 && !UI.skipIdleWarn) { confirmAsk(`${idle} heroes have no orders this turn. End the turn anyway?`, 'End turn', () => { UI.skipIdleWarn = true; doEnd(); UI.skipIdleWarn = false; }); return; }
      doEnd(); return;
    }
    case 'choice': chooseEvent(+d.i); closeModal(); renderAll(); showNextModal(); return;
    case 'closereport': UI.showReport = false; closeModal(); showNextModal(); return;
    case 'confirmyes': { const f = UI.onConfirm; UI.onConfirm = null; closeModal(); if (f) f(); renderAll(); showNextModal(); return; }
    case 'close': closeModal(); return;
    case 'help': showHelp(); return;
    case 'save': toast(saveGame() ? 'Game saved.' : 'Saving is unavailable in this browser.'); return;
    case 'menu': confirmAsk('Return to the title screen? The game autosaves every turn.', 'Title screen', () => { $('#game').classList.add('hidden'); $('#start').classList.remove('hidden'); renderStart(); }); return;
    case 'keepplaying': G.over.continued = true; G.over.shown = true; closeModal(); renderAll(); return;
    case 'newgame': closeModal(); $('#game').classList.add('hidden'); $('#start').classList.remove('hidden'); renderStart(); return;
  }
  toast(msg);
  renderAll();
}

// ---------- Render ----------
function renderAll() { if (!G) return; renderTop(); renderMapTabs(); renderMap(); renderTabs(); renderPanel(); }

function renderTop() {
  const o = G.org, inc = income();
  const stat = (label, val, extra = '', title = '') => `<div class="stat" title="${esc(title)}"><small>${label}</small><b>${val}${extra}</b></div>`;
  const col = (v) => (v >= 60 ? 'good' : v >= 35 ? 'warn' : 'bad');
  $('#topbar').innerHTML = `
    <div><div class="orgname">${esc(o.name)}</div><div class="row" style="gap:6px"><span class="phasepill">Phase ${G.phase} · ${PHASES[G.phase].name}</span><span class="sub num">Week ${G.turn} · ${dateLabel()}</span></div></div>
    <div class="stats">
      ${stat('Funds', fmtM(o.funds), ` <span class="${inc.net >= 0 ? 'good' : 'bad'}">${inc.net >= 0 ? '+' : ''}${inc.net}</span>`, `Budget ${inc.funds} − upkeep ${inc.upkeep} per turn`)}
      ${stat('Approval', `<span class="${col(o.approval)}">${o.approval}%</span>`, '', 'Public opinion. Raises your budget and Oversight.')}
      ${stat('Oversight', `<span class="${col(o.oversight)}">${o.oversight}</span>`, '', 'Government trust. At 0 your program is shut down.')}
      ${stat('Influence', o.influence, ` <span class="good">+${inc.influence}</span>`, 'Political capital for diplomacy and the World Council.')}
      ${stat('Intel', o.intel, ` <span class="good">+${inc.intel}</span>`, 'Spent to pursue recruitment leads.')}
      ${stat('Research', G.research.cur ? `${Math.round((G.research.prog / RESEARCH.find((r) => r.id === G.research.cur).cost) * 100)}%` : '<span class="warn">idle</span>', ` <span class="good">+${inc.rp}</span>`, 'Research points per turn')}
      ${G.phase >= 4 ? stat('World share', share('player') + '%', '', 'Your average influence across world regions') : ''}
      ${G.flags.faithFree && !G.flags.faithFallen ? stat('Faith', `<span class="bad">${G.villains.faith.power}</span>`, ` <span class="warn">×${G.faith.mult}</span>`, `Faith's power. Each unopposed win multiplies him (max ×3). Defeats so far: ${G.faith.defeats}/3`) : ''}
      ${G.devourerETA !== null && !G.flags.devourerDown ? stat('Cataclysm', `<span class="bad">${G.devourerETA ? G.devourerETA + ' turns' : 'HERE'}</span>`) : ''}
    </div>
    <div class="spacer"></div>
    <div class="row"><button data-act="help">Help</button><button data-act="save">Save</button><button data-act="menu" aria-label="Menu">☰</button>
    <button class="primary" data-act="endturn">End turn ▸</button></div>`;
}

function renderMapTabs() {
  const count = (m) => G.incidents.filter((i) => i.map === m).length;
  const tabs = [['us', 'United States', true], ['world', 'World', G.phase >= 4], ['space', 'The Realms', G.phase >= 6]];
  if (!tabs.find((t) => t[0] === UI.map)[2]) UI.map = 'us';
  $('#maptabs').innerHTML = tabs.map(([id, label, ok]) => ok ? `<button class="${UI.map === id ? 'on' : ''}" data-act="map" data-id="${id}">${label}${count(id) ? ` · ${count(id)}` : ''}</button>` : `<button disabled title="Unlocks later in the campaign">${label} 🔒</button>`).join('');
}

function pinsFor(map, centroid) {
  const items = G.incidents.filter((i) => i.map === map).map((i) => ({ i, tab: 'board' })).concat(G.leads.filter((l) => l.map === map).map((l) => ({ l, tab: 'recruit' })));
  const byRegion = {};
  items.forEach((x) => { const r = (x.i || x.l).region; (byRegion[r] = byRegion[r] || []).push(x); });
  let s = '';
  Object.entries(byRegion).forEach(([r, list]) => {
    const [cx, cy] = centroid(r);
    list.forEach((x, k) => {
      const ang = (k / Math.max(1, list.length)) * Math.PI * 2 - Math.PI / 2;
      const rad = list.length > 1 ? 22 : 0;
      const px = cx + Math.cos(ang) * rad, py = cy + 18 + Math.sin(ang) * rad;
      if (x.i) {
        const inc = x.i, staffed = incidentHeroes(inc).length > 0;
        s += `<g class="pin" data-act="pin" data-id="${inc.id}" data-tab="board"><title>${esc(inc.title)} · threat ${effThreat(inc)} · ${inc.deadline} turns</title><circle cx="${px}" cy="${py}" r="11" fill="${KIND_COLOR[inc.kind]}" stroke="${staffed ? '#3fbf7f' : '#0a111d'}" stroke-width="${staffed ? 3 : 2}"/><text x="${px}" y="${py + 4}" text-anchor="middle" font-size="11">${KIND_META[inc.kind].icon}</text>${inc.deadline <= 1 ? `<circle cx="${px + 9}" cy="${py - 9}" r="4" fill="#e5534b"/>` : ''}</g>`;
      } else {
        s += `<g class="pin" data-act="pin" data-id="${x.l.id}" data-tab="recruit"><title>Recruitment lead: ${esc(x.l.title)}</title><rect x="${px - 9}" y="${py - 9}" width="18" height="18" rx="4" fill="#f0b43c" stroke="#0a111d" stroke-width="2"/><text x="${px}" y="${py + 4}" text-anchor="middle" font-size="11" fill="#241a05">★</text></g>`;
      }
    });
  });
  return s;
}

function renderMap() {
  const svg = $('#map');
  let s = '';
  if (UI.map === 'us') {
    svg.setAttribute('viewBox', `-10 -10 ${MAP_US.width + 20} ${MAP_US.height + 20}`);
    Object.entries(MAP_US.regions).forEach(([id, r]) => {
      const c = G.us[id].crime;
      const fill = `hsl(${Math.round(130 - c * 1.25)},${45 + c * 0.2}%,${30 + (100 - c) * 0.06}%)`;
      s += `<path class="rg" data-act="region" data-id="${id}" d="${r.d}" fill="${fill}" stroke="#0a111d" stroke-width="2"><title>${US_REGIONS[id].name}: crime ${c}</title></path>`;
    });
    s += `<path d="${MAP_US.borders}" fill="none" stroke="rgba(10,17,29,.45)" stroke-width=".8"/>`;
    Object.entries(MAP_US.regions).forEach(([id, r]) => { s += `<text class="maplabel" x="${r.c[0]}" y="${r.c[1] - 16}" text-anchor="middle">${US_REGIONS[id].name}</text>`; });
    const hq = MAP_US.regions[HQ_REGION].c;
    s += `<g><title>${esc(G.org.name)} HQ</title><path d="M${hq[0] + 30} ${hq[1] - 40} l4 9 10 1 -8 6 3 10 -9 -6 -9 6 3 -10 -8 -6 10 -1z" fill="#f0b43c" stroke="#241a05" stroke-width="1.5"/></g>`;
    s += pinsFor('us', (r) => MAP_US.regions[r].c);
    $('#maplegend').innerHTML = `<span><i style="background:hsl(120,46%,35%)"></i>Low crime</span><span><i style="background:hsl(30,55%,33%)"></i>Rising</span><span><i style="background:hsl(5,65%,30%)"></i>Out of control</span><span>● incident · ★ recruitment lead · gold star = HQ. Click a region to filter the board.</span>`;
  } else if (UI.map === 'world') {
    svg.setAttribute('viewBox', `0 0 ${MAP_WORLD.width} ${MAP_WORLD.height}`);
    s += `<rect width="${MAP_WORLD.width}" height="${MAP_WORLD.height}" fill="#0a1424"/>`;
    Object.entries(MAP_WORLD.regions).forEach(([id, r]) => {
      const dom = dominant(id);
      const color = dom === 'player' ? PLAYER_COLOR : dom ? orgDef(dom).color : '#3a4558';
      const op = dom ? 0.45 + inf(id, dom) / 180 : 0.9;
      s += `<path class="rg" data-act="region" data-id="${id}" d="${r.d}" fill="${color}" fill-opacity="${op}" stroke="#0a1424" stroke-width="1.2"><title>${WORLD_REGIONS[id].name}: ${worldTip(id)}</title></path>`;
    });
    s += `<path d="${MAP_WORLD.borders}" fill="none" stroke="rgba(10,20,36,.5)" stroke-width=".5"/>`;
    Object.entries(MAP_WORLD.regions).forEach(([id, r]) => { if (G.offices.includes(id)) s += `<rect x="${r.c[0] - 5}" y="${r.c[1] - 26}" width="10" height="10" fill="${PLAYER_COLOR}" stroke="#fff"><title>Your field office</title></rect>`; });
    s += pinsFor('world', (r) => MAP_WORLD.regions[r].c);
    $('#maplegend').innerHTML = `<span><i style="background:${PLAYER_COLOR}"></i>${esc(G.org.name)}</span>` + liveOrgs().map((o) => `<span><i style="background:${orgDef(o.id).color}"></i>${orgDef(o.id).name}</span>`).join('') + `<span><i style="background:#3a4558"></i>Contested</span><span>■ field office</span>`;
  } else {
    svg.setAttribute('viewBox', '0 0 1000 480');
    s += `<rect width="1000" height="480" fill="#05070f"/>`;
    for (let i = 0; i < 140; i++) s += `<circle cx="${(i * 137.508) % 1000}" cy="${(i * 71.3) % 480}" r="${(i % 4) * 0.35 + 0.3}" fill="#fff" opacity="${0.15 + (i % 6) * 0.1}"/>`;
    s += `<ellipse cx="80" cy="260" rx="60" ry="60" fill="#1d4ed8" opacity=".35"/><text x="80" y="340" class="maplabel" text-anchor="middle">Earth</text>`;
    const ids = Object.keys(SPACE_NODES);
    ids.slice(0, -1).forEach((a, i) => { const A = SPACE_NODES[a], B = SPACE_NODES[ids[i + 1]]; s += `<line x1="${A.x}" y1="${A.y}" x2="${B.x}" y2="${B.y}" stroke="${B.deep ? '#5b3f8f' : '#2b3c66'}" stroke-dasharray="${B.deep ? '4 6' : ''}"/>`; });
    ids.forEach((id) => {
      const n = SPACE_NODES[id]; const locked = n.deep && !has('fold');
      if (id === 'lightless') { s += `<circle cx="${n.x}" cy="${n.y}" r="22" fill="#000" stroke="#c0c6d4" stroke-width="1" opacity=".9"><title>Rigor's Lightless Realm. Do not go here.</title></circle><text class="maplabel" x="${n.x}" y="${n.y - 30}" text-anchor="middle" style="font-size:11px">${n.name}</text>`; return; }
      s += `<circle cx="${n.x}" cy="${n.y}" r="16" fill="${locked ? '#151a2a' : '#263a66'}" stroke="${locked ? '#3b3357' : '#7aa2ff'}" stroke-width="2"/><text class="maplabel" x="${n.x}" y="${n.y - 24}" text-anchor="middle" style="font-size:11px">${n.name}${locked ? ' 🔒' : ''}</text>`;
    });
    s += pinsFor('space', (r) => [SPACE_NODES[r].x, SPACE_NODES[r].y - 18]);
    $('#maplegend').innerHTML = `<span>Reach the realms with Orbital Launch Systems and a level 3 Hangar. 🔒 Deep realms need Realm Gates. Prime Offshoots travel on their own. Nobody goes to the Lightless Realm.</span>`;
  }
  svg.innerHTML = s;
}
function worldTip(id) {
  const I = G.world[id].inf; const parts = Object.entries(I).filter(([, v]) => v >= 1).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k === 'player' ? 'You' : orgDef(k).name} ${Math.round(v)}%`);
  return parts.length ? parts.join(', ') : 'nobody has influence here';
}

function renderTabs() {
  const urgent = G.incidents.filter((i) => i.deadline <= 1 && !incidentHeroes(i).length).length;
  const demands = coalition().filter((o) => o.demand).length;
  const tabs = [['board', 'Bulletin', urgent], ['recruit', 'Recruit', G.leads.length], ['roster', 'Roster'], ['base', 'Base', G.building.length ? 0 : 0], ['research', 'R&D', G.research.cur ? 0 : 1], ['politics', 'Politics', demands, G.phase >= 4], ['codex', 'Codex'], ['log', 'Log']];
  $('#tabs').innerHTML = tabs.filter((t) => t[3] !== false).map(([id, l, n]) => `<button class="${UI.tab === id ? 'on' : ''}" data-act="tab" data-id="${id}">${l}${n ? `<span class="count">${n}</span>` : ''}</button>`).join('');
}

function renderPanel() {
  const p = $('#panel');
  const fn = { board: panelBoard, recruit: panelRecruit, roster: panelRoster, base: panelBase, research: panelResearch, politics: panelPolitics, codex: panelCodex, log: panelLog }[UI.tab];
  p.className = UI.tab === 'board' || UI.tab === 'recruit' ? 'corkpanel' : '';
  const top = p.scrollTop; p.innerHTML = fn(); p.scrollTop = top;
}

// ---------- Bulletin board ----------
function oddsStamp(ch) {
  if (ch <= 0) return '<span class="stamp none">Unassigned</span>';
  const pct = Math.round(ch * 100);
  return `<span class="stamp ${pct >= 75 ? 'hi' : pct >= 40 ? 'mid' : 'lo'}">${pct}% win</span>`;
}
function heroBusy(h) {
  if (!h.assign) return '';
  if (h.assign.kind === 'train') return 'training';
  const t = h.assign.kind === 'inc' ? G.incidents.find((i) => i.id === h.assign.id) : G.leads.find((l) => l.id === h.assign.id);
  return t ? (h.assign.kind === 'inc' ? 'on: ' : 'recruiting: ') + t.title.slice(0, 32) + '…' : '';
}
function pickList(kind, target) {
  return heroes().slice().sort((a, b) => heroPower(b) - heroPower(a)).map((h) => {
    const on = h.assign && h.assign.kind === kind && h.assign.id === target.id;
    const reach = canReach(h, target.map, target.region);
    const busy = !on && heroBusy(h);
    const blocked = kind === 'inc' && !canTake(h, target);
    const dis = !reach || h.injury > 0 || blocked;
    const why = h.rank === 'director' ? 'Director: stays at HQ' : blocked ? 'Champion: dangerous cases only' : !reach ? 'out of range' : h.injury > 0 ? `injured ${h.injury}` : busy || '';
    return `<button class="pickrow ${on ? 'on' : ''}" ${dis ? 'disabled' : ''} data-act="assign" data-hero="${h.id}" data-kind="${kind}" data-id="${target.id}">
      ${portrait(h, 26)}<span><b>${esc(h.alias)}</b> <span style="color:#7a6c52;font-size:11.5px">${HERO_TYPES[h.type].label}${why ? ' · ' + esc(why) : ''}</span></span><span class="pw">${on ? '✔ ' : ''}${heroPower(h)}</span></button>`;
  }).join('');
}

function panelBoard() {
  const mc = missionCap(), am = activeMissions();
  let list = G.incidents.slice();
  if (UI.filter === 'us' || UI.filter === 'world' || UI.filter === 'space') list = list.filter((i) => i.map === UI.filter);
  else if (UI.filter !== 'all') list = list.filter((i) => i.region === UI.filter);
  list.sort((a, b) => (b.final ? 1 : 0) - (a.final ? 1 : 0) || a.deadline - b.deadline || effThreat(b) - effThreat(a));
  const filters = [['all', 'All'], ['us', 'USA'], ...(G.phase >= 4 ? [['world', 'World']] : []), ...(G.phase >= 6 ? [['space', 'Realms']] : [])];
  const regionName = US_REGIONS[UI.filter] ? US_REGIONS[UI.filter].name : WORLD_REGIONS[UI.filter] ? WORLD_REGIONS[UI.filter].name : null;
  const head = `<div class="boardhead"><b style="font-family:var(--f-display);letter-spacing:.08em;text-transform:uppercase">Bulletin board</b>
    <span class="sub num">Missions ${am}/${mc}</span><span class="spacer"></span>
    ${filters.map(([id, l]) => `<button class="chipbtn ${UI.filter === id ? 'on' : ''}" data-act="filter" data-id="${id}">${l}</button>`).join('')}
    ${regionName ? `<button class="chipbtn on" data-act="filter" data-id="all">${esc(regionName)} ✕</button>` : ''}
    <button class="small" data-act="auto" title="Let your advisor staff the board with teams that have a good chance">Auto-assign</button></div>`;
  if (!list.length) return head + `<div class="case" style="cursor:default"><h4>No open cases${regionName ? ' here' : ''}.</h4><p class="bio">Quiet weeks don't last. Train your people or send them after recruitment leads.</p></div>`;
  return head + list.map((inc) => incidentCard(inc)).join('');
}

function incidentCard(inc) {
  const team = incidentHeroes(inc);
  const tp = teamPower(team, inc), th = effThreat(inc);
  const ch = successChance(tp, th);
  const sel = UI.sel === inc.id;
  const v = inc.villain ? villainDef(inc.villain) : null;
  const where = inc.map === 'us' ? `${US_REGIONS[inc.region].name}, USA` : placeName(inc.map, inc.region);
  const reward = `${fmtM(rewardFunds(th))}${inc.map === 'world' ? ' · +influence' : ''}${inc.kind === 'salvage' ? ' · +80 research' : ''}${inc.lead ? ' · possible recruit' : ''}${inc.kind === 'villain' && inc.villain && !['cryinglady', 'faith', 'cataclysm'].includes(inc.villain) ? ' · capture' : ''}`;
  const allies = coalition();
  return `<div class="case ${sel ? 'sel' : ''}" id="case-${inc.id}" ${sel ? '' : `data-act="sel" data-id="${inc.id}"`}>
    <div class="stripe" style="background:${KIND_COLOR[inc.kind]}"></div>
    <div class="meta"><span>${KIND_META[inc.kind].icon} ${KIND_META[inc.kind].label}</span>${isDangerous(inc) ? '<span style="color:#7a1f1b">⚡ Champions</span>' : '<span style="color:#2f5d8a">Field job</span>'}${inc.trail ? `<span style="color:#7a1f1b">🔎 Trail link ${inc.step + 1} of ${BOSSES[inc.trail].steps.length}${inc.boss ? ': the boss' : ''}</span>` : ''}<span>${esc(where)}</span><span class="deadline ${inc.deadline <= 1 ? 'urgent' : ''}">⏳ ${inc.deadline} turn${inc.deadline === 1 ? '' : 's'} left</span></div>
    ${hasArt(FIGHT_ART[inc.villain]) ? `<img class="fightbanner" src="${ART[FIGHT_ART[inc.villain]]}" alt="">` : ''}
    ${!hasArt(FIGHT_ART[inc.villain]) && inc.villain && VILLAIN_ART[inc.villain] && ART[VILLAIN_ART[inc.villain]] ? `<div class="row" style="flex-wrap:nowrap;align-items:center">${artImg(VILLAIN_ART[inc.villain], 52, 'border:2px solid #7a1f1b')}<h4 style="margin:4px 0">${esc(inc.title)}</h4></div>` : `<h4>${esc(inc.title)}</h4>`}
    ${v ? `<div class="bio">${esc(v.bio)} <button class="small ghost" data-act="profile" data-kind="villain" data-id="${inc.villain}">📁 Dossier</button></div>` : ''}${counterHint(inc)}
    <div class="nums"><span>Threat <b>${th}</b> ${inc.reality && !has('anchor') ? '<span title="Fed by stolen belief: research Belief Shielding" style="color:#b3261e">×3 belief</span>' : ''}</span><span>Team <b>${tp}</b></span>${oddsStamp(team.length || (inc.allies || []).length ? ch : 0)}<span style="color:#6b5d45">Reward ${reward}</span></div>
    ${team.some((h) => hasArt(heroFightKey(h))) ? `<div class="fightstrip">${team.filter((h) => hasArt(heroFightKey(h))).map((h) => `<img src="${ART[heroFightKey(h)]}" alt="${esc(h.alias)}" title="${esc(h.alias)}">`).join('')}</div>` : ''}
    ${team.length || (inc.allies || []).length ? `<div class="teamchips">${team.map((h) => `<span class="tchip plink" data-act="profile" data-kind="hero" data-id="${h.id}" title="Origin and abilities">${portrait(h, 18)}${esc(h.alias)}</span>`).join('')}${(inc.allies || []).map((o) => `<span class="tchip">🤝 ${esc(orgDef(o).name)} +${allyChampionPower(o)}</span>`).join('')}</div>` : ''}
    ${sel ? `<div class="pick">
      <div class="row" style="justify-content:space-between"><b style="font-size:12px;text-transform:uppercase;letter-spacing:.06em">Choose your team</b><button class="small ghost" data-act="sel" data-id="${inc.id}">Done</button></div>
      ${pickList('inc', inc)}
      ${allies.length ? `<div class="row" style="margin-top:6px">${allies.map((o) => `<button class="small ${(inc.allies || []).includes(o.id) ? '' : 'ghost'}" data-act="ally" data-id="${inc.id}" data-org="${o.id}" ${o.champCd > 0 && !(inc.allies || []).includes(o.id) ? 'disabled' : ''}>🤝 ${esc(orgDef(o.id).name)} ${o.champCd > 0 && !(inc.allies || []).includes(o.id) ? `(${o.champCd})` : `+${allyChampionPower(o.id)}`}</button>`).join('')}</div>` : ''}
      ${findSpecial('mercy') && !inc.final && inc.villain !== 'cryinglady' && inc.villain !== 'faith' ? `<div class="row" style="margin-top:6px"><button class="small ghost" data-act="erase" data-id="${inc.id}" ${G.flags.mercyUsedTurn === G.turn ? 'disabled' : ''} title="Mercy can erase one act per turn from reality. Each use takes a piece of her identity; too many and she becomes Blank.">🕊 Mercy: erase this from reality (${G.mercyErasures} used)</button></div>` : ''}
      <div style="font-size:12px;color:#6b5d45">A win needs your team's power to beat the threat (±25% luck). Losing or a partial win risks injuries, and heroes below Cosmic tier can die.</div>
    </div>` : ''}
  </div>`;
}

// ---------- Recruitment ----------
function panelRecruit() {
  const cap = rosterCap(), n = heroes().length;
  const head = `<div class="boardhead"><b style="font-family:var(--f-display);letter-spacing:.08em;text-transform:uppercase">Recruitment board</b><span class="sub num">Roster ${n}/${cap} · Intel ${G.org.intel}</span></div>`;
  const leads = G.leads.slice().sort((a, b) => a.deadline - b.deadline);
  const cards = leads.map((l) => {
    const team = leadHeroes(l), ch = recruitChance(l, team), sel = UI.sel === l.id;
    const c = l.cand;
    const known = l.investigated;
    const pw = known ? Math.round(c.power * typeMult(c.type)) : `~${Math.round(c.power * typeMult(c.type) * 0.8)}–${Math.round(c.power * typeMult(c.type) * 1.25)}`;
    const where = l.map === 'us' ? `${US_REGIONS[l.region].name}, USA` : placeName(l.map, l.region);
    return `<div class="case ${sel ? 'sel' : ''}" id="case-${l.id}" ${sel ? '' : `data-act="sel" data-id="${l.id}"`}>
      <div class="stripe" style="background:#f0b43c"></div>
      <div class="meta"><span>★ ${HERO_TYPES[c.type].label}</span><span>${esc(where)}</span><span class="deadline ${l.deadline <= 1 ? 'urgent' : ''}">⏳ ${l.deadline} turn${l.deadline === 1 ? '' : 's'}</span>${l.contested ? `<span style="color:#b3261e">${esc(orgDef(l.contested).name)} is after them too</span>` : ''}</div>
      <h4>${esc(l.title)}</h4>
      <div class="row" style="align-items:flex-start"><span ${known ? `class="plink" data-act="profile" data-kind="lead" data-id="${l.id}" title="Origin and abilities"` : ''}>${portrait({ ...c, id: l.id, status: 'ok', level: 1, injury: 0 }, 44)}</span><div style="flex:1;min-width:0">
        <b ${known ? `class="plink" data-act="profile" data-kind="lead" data-id="${l.id}"` : ''}>${known ? esc(c.alias) : 'Unknown subject'}</b> · power <b class="num">${pw}</b> ${known ? tierBadge(c.power * typeMult(c.type)) : ''}
        ${known ? chips(c.traits) : '<div class="bio">Run a background check to learn more.</div>'}
        <div class="bio">${esc(c.bio)}</div></div></div>
      <div class="nums"><span>Costs <b>${l.fundsCost ? fmtM(l.fundsCost) : l.intel + ' intel'}</b></span>${oddsStamp(team.length ? ch : 0).replace('win', 'yes')}${!known ? `<button class="small ghost" data-act="investigate" data-id="${l.id}">Background check (1 intel)</button>` : ''}${l.unstable && known ? '<span style="color:#b3261e">Unstable: ignore them and they may turn</span>' : ''}</div>
      ${team.length ? `<div class="teamchips">${team.map((h) => `<span class="tchip plink" data-act="profile" data-kind="hero" data-id="${h.id}" title="Origin and abilities">${portrait(h, 18)}${esc(h.alias)}</span>`).join('')}</div>` : ''}
      ${sel ? `<div class="pick"><div class="row" style="justify-content:space-between"><b style="font-size:12px;text-transform:uppercase;letter-spacing:.06em">Who makes the approach?</b><button class="small ghost" data-act="sel" data-id="${l.id}">Done</button></div>
        ${pickList('lead', l)}<div style="font-size:12px;color:#6b5d45">Psychic and Charismatic heroes are best at this. Offshoots trust other Offshoots.</div></div>` : ''}
    </div>`;
  }).join('');
  const soldierOk = has('serum1') && G.fac.training >= 1;
  const programs = `<div class="case" style="cursor:default"><div class="stripe" style="background:#2563eb"></div>
    <div class="meta"><span>🏛 In-house programs</span></div><h4>Grow your own</h4>
    <div class="stack">
      <div class="row"><button data-act="hire">Hire an agent (${fmtM(G.phase >= 3 ? 4 : 3)})</button><span style="font-size:12.5px">Street-level, ready now.</span></div>
      <div class="row"><button data-act="soldier" ${soldierOk ? '' : 'disabled'}>Vanguard volunteer (${fmtM(soldierCost())})</button><span style="font-size:12.5px">${soldierOk ? `Super soldier in ${G.fac.training >= 2 ? 2 : 3} turns. Small risk the serum goes wrong. In program: ${G.soldierQueue.map((s) => s.left + 't').join(', ') || 'none'}` : 'Needs the Super Soldier Serum and a Hero Wing.'}</span></div>
    </div></div>`;
  const empty = !leads.length ? `<div class="case" style="cursor:default"><h4>No leads right now</h4><p class="bio">${G.fac.beacon ? 'The Beacon Array is listening.' : G.phase >= 2 ? 'Research Sweat Residue Detection, then build the Beacon Array to find Offshoots.' : 'Agent leads turn up from time to time. Super soldiers come later.'}</p></div>` : '';
  return head + programs + empty + cards;
}

// ---------- Roster ----------
function heroCard(h) {
  const p = heroPower(h);
  const xpNeed = h.level * 60;
  const status = h.status === 'rogue' ? `<span class="bad">💔 Went rogue in week ${h.rogueTurn}. Now a villain.</span>` : h.wavering ? `<span class="warn">⚠ Wavering: ${h.wavering} turn${h.wavering > 1 ? 's' : ''} before they go rogue. <button class="small" data-act="talk" data-hero="${h.id}">Talk them down (8 influence)</button> or win a mission with them.</span>` : h.status === 'dead' ? `<span class="bad">💀 Killed in action, week ${h.died}${h.diedAt ? ': ' + esc(h.diedAt) : ''}</span>` : h.injury > 0 ? `<span class="warn">🩸 Injured: ${h.injury} turn${h.injury > 1 ? 's' : ''} (half power)</span>` : h.assign ? `<span class="good">${h.assign.kind === 'train' ? '🏋 Training' : '▸ ' + esc(heroBusy(h))}</span>` : '<span class="muted">No orders</span>';
  return `<div class="card hero"><span class="plink" data-act="profile" data-kind="hero" data-id="${h.id}" title="Origin and abilities">${portrait(h, 56)}</span><div style="min-width:0">
    <div class="row" style="gap:6px"><span class="nm plink" data-act="profile" data-kind="hero" data-id="${h.id}" title="Origin and abilities">${esc(h.alias)}</span>${rankBadge(h)}${tierBadge(p)}<span class="sub">Lv ${h.level}</span></div>
    <div class="sub">${esc(h.name)} · ${HERO_TYPES[h.type].icon} ${HERO_TYPES[h.type].label} · power <b class="num" style="color:var(--text)">${p}</b>${h.missions ? ` · ${h.missions} missions` : ''}</div>
    ${chips(h.traits)}${h.relic ? `<div class="sub" style="color:var(--gold)">⚔ ${esc(h.relic)}</div>` : ''}${h.status === 'ok' ? specialPanel(h) : ''}
    ${h.status !== 'dead' ? (h.level >= 10 ? '<div class="sub">Max level</div>' : `<div class="row" style="gap:6px;font-size:11px"><span class="muted">XP</span><div style="width:90px">${bar(h.xp, xpNeed, '#f0b43c')}</div><span class="num muted">${h.xp}/${xpNeed}</span></div>`) : ''}
    <div style="font-size:12.5px;margin-top:4px">${status}</div>
    ${h.status === 'ok' ? `<div class="row" style="margin-top:6px">${rankButtons(h)}${h.rank === 'director' ? '' : `<button class="small" data-act="train" data-hero="${h.id}" ${G.fac.training < 1 ? 'disabled title="Build the Hero Wing"' : ''}>${h.assign && h.assign.kind === 'train' ? 'Stop training' : 'Train'}</button>`}${h.assign ? `<button class="small" data-act="unassign" data-hero="${h.id}">Clear orders</button>` : ''}<button class="small danger" data-act="dismiss" data-hero="${h.id}">Dismiss</button></div>` : ''}
    <div class="sub" style="margin-top:4px;font-style:italic">${esc(h.bio)}</div>
  </div></div>`;
}
function rankBadge(h) {
  if (h.wavering) return '<span class="rk" style="background:#7a4a0a;color:#fde68a">⚠ Wavering</span>' + rankBadgeBase(h);
  return rankBadgeBase(h);
}
function rankBadgeBase(h) {
  if (h.rank === 'director') return '<span class="rk dir">★ Director</span>';
  if (h.rank === 'captain') return '<span class="rk cap">Captain</span>';
  return roleOf(h) === 'champion' ? '<span class="rk champ">Champion</span>' : '<span class="rk field">Field agent</span>';
}
function rankButtons(h) {
  const b = [];
  if (h.rank === 'director') b.push(`<button class="small" data-act="rank" data-hero="${h.id}" data-r="none">Step down</button>`);
  else {
    if (h.rank === 'captain') b.push(`<button class="small" data-act="rank" data-hero="${h.id}" data-r="none">Relieve of command</button>`);
    else b.push(`<button class="small" data-act="rank" data-hero="${h.id}" data-r="captain" ${captains().length >= captainSlots() || (h.level < 2 && h.missions < 3) ? 'disabled' : ''} title="Needs level 2 or 3 missions. Slots: ${captains().length}/${captainSlots()}">🎖 Make Captain</button>`);
    b.push(`<button class="small" data-act="rank" data-hero="${h.id}" data-r="director" ${h.level < 3 ? 'disabled' : ''} title="Needs level 3">★ Appoint Director</button>`);
    if (roleOf(h) === 'champion') b.push(`<button class="small" data-act="role" data-hero="${h.id}" data-r="field">Send back to field</button>`);
    else b.push(`<button class="small" data-act="role" data-hero="${h.id}" data-r="champion" ${canChampion(h) ? '' : 'disabled'} title="Agents need 110+ power">⚡ Make Champion</button>`);
  }
  return b.join('');
}
function rosterGroups(hs) {
  const groups = [
    ['Command', hs.filter((h) => h.rank)],
    ['Champions', hs.filter((h) => !h.rank && roleOf(h) === 'champion')],
    ['Field agents', hs.filter((h) => !h.rank && roleOf(h) !== 'champion')],
  ];
  return groups.map(([t, list]) => `<h4 class="rgrp">${t} · ${list.length}${t === 'Command' ? ` <span class="sub">(Director ${director() ? 1 : 0}/1, Captains ${captains().length}/${captainSlots()})</span>` : ''}</h4>${list.map(heroCard).join('') || `<p class="sub">${t === 'Command' ? 'Nobody yet. Promote a Captain from the cards below.' : 'None.'}</p>`}`).join('');
}

function panelRoster() {
  const hs = heroes().sort((a, b) => heroPower(b) - heroPower(a));
  const total = hs.reduce((s, h) => s + heroPower(h), 0);
  const dead = fallen();
  const rogues = Object.values(G.heroes).filter((h) => h.status === 'rogue');
  return `<div class="sec"><h3>Roster · ${hs.length}/${rosterCap()} · total power ${total}</h3>
    <p class="sub"><b>Field agents</b> take any case. <b>Champions</b>, your real superpowered heroes, only take dangerous ones: villains, rival strikes, cosmic threats and anything with a threat of 300+. <b>Captains</b> give their team +15% power and fewer casualties. The <b>Director</b> runs things from HQ: +1 mission per turn, +3 influence and better recruiting.</p>
    ${rosterGroups(hs)}</div>
    ${rogues.length ? `<div class="sec"><h3>Gone rogue · ${rogues.length}</h3>${rogues.map(heroCard).join('')}</div>` : ''}
    ${dead.length ? `<div class="sec"><h3>Memorial wall · ${dead.length}</h3>${dead.map(heroCard).join('')}</div>` : ''}`;
}

// ---------- Base ----------
function panelBase() {
  const facs = Object.entries(FACILITIES).map(([id, f]) => {
    const lvl = G.fac[id], c = facCost(id), err = canBuild(id);
    const b = G.building.find((x) => x.id === id);
    const pips = Array.from({ length: f.max }, (_, i) => `<i class="${i < lvl ? 'on' : ''}"></i>`).join('');
    const cur = lvl ? f.desc[lvl - 1] : 'Not built.';
    const next = c ? f.desc[c.next - 1] : '';
    return `<div class="card fac"><div class="ic">${f.icon}</div><div><b style="font-family:var(--f-display);font-size:15px;letter-spacing:.03em">${f.name}</b><span class="pips">${pips}</span>
      <div class="sub">${esc(cur)}</div>${c ? `<div class="sub" style="color:#c9d2e6">Next: ${esc(next)}</div>` : ''}</div>
      <div style="text-align:right">${b ? `<span class="warn">🏗 ${b.left} turn${b.left > 1 ? 's' : ''}</span>` : c ? `<button class="small ${err ? '' : 'primary'}" data-act="build" data-id="${id}" ${err ? `disabled title="${esc(err)}"` : ''}>${lvl ? 'Upgrade' : 'Build'} ${fmtM(c.cost)}</button><div class="sub">${c.time} turns</div>${err && !err.startsWith('Need $') ? `<div class="sub" style="max-width:130px">${esc(err)}</div>` : ''}` : '<span class="good">MAX</span>'}</div></div>`;
  }).join('');
  const cap = CONTAIN_CAP[G.fac.containment];
  const pris = G.prisoners.map((p) => { const v = villainDef(p.vid), st = G.villains[p.vid]; return `<div class="card" style="margin-top:8px"><b class="plink" data-act="profile" data-kind="villain" data-id="${p.vid}">${esc(v.alias)}</b> <span class="sub">power ${st.power} · held ${G.turn - p.since} turns</span><div class="sub">${esc(v.bio)}</div>
    <div class="row" style="margin-top:6px"><button class="small" data-act="prisoner" data-id="${p.vid}" data-op="reform">Attempt to reform (2 intel)</button><button class="small" data-act="prisoner" data-id="${p.vid}" data-op="transfer">Transfer to supermax (+2 oversight)</button></div></div>`; }).join('');
  return `<div class="sec"><h3>Headquarters · ${esc(G.org.name)}</h3><p class="sub">Up to two construction projects at a time. Upkeep grows with every level you build.</p>${facs}</div>
    <div class="sec"><h3>Containment · ${G.prisoners.length}/${cap}</h3>${cap ? '' : '<p class="sub">Without Containment, defeated villains escape and come back stronger.</p>'}${!has('suppress') && cap ? '<p class="sub">You can only hold street-level and enhanced villains until you research Power Suppression Fields.</p>' : ''}${pris || (cap ? '<p class="sub">Empty.</p>' : '')}</div>`;
}

// ---------- Research ----------
function panelResearch() {
  const cur = RESEARCH.find((r) => r.id === G.research.cur);
  const row = (r) => {
    const done = has(r.id), avail = researchAvailable(r), isCur = G.research.cur === r.id;
    const reqs = r.req.filter((x) => !has(x)).map((x) => RESEARCH.find((y) => y.id === x).name);
    return `<div class="card res ${done ? 'done' : ''} ${isCur ? 'cur' : ''}"><div><b>${esc(r.name)}</b> ${r.milestone ? '<span class="phasepill" style="font-size:10px">Milestone</span>' : ''}<div class="sub">${esc(r.desc)}</div>${reqs.length ? `<div class="sub warn">Requires: ${esc(reqs.join(', '))}</div>` : ''}${isCur ? `<div style="margin-top:4px">${bar(G.research.prog, r.cost, '#f0b43c')}</div>` : ''}</div>
      <div style="text-align:right">${done ? '<span class="good">✔ Done</span>' : isCur ? `<span class="num">${G.research.prog}/${r.cost}</span>` : avail ? `<button class="small primary" data-act="research" data-id="${r.id}">Research</button><div class="sub num">${r.cost} pts</div>` : `<span class="sub num">${r.cost} pts</span>`}</div></div>`;
  };
  const avail = RESEARCH.filter((r) => researchAvailable(r) && G.research.cur !== r.id);
  const locked = RESEARCH.filter((r) => !has(r.id) && !researchAvailable(r));
  const done = RESEARCH.filter((r) => has(r.id));
  return `<div class="sec"><h3>R&D Lab</h3>
    <div class="kv"><b>Current</b><span>${cur ? esc(cur.name) : '<span class="warn">Nothing. Pick a project below.</span>'}</span><b>Per turn</b><span class="num">+${rpIncome()} points</span><b>Banked</b><span class="num">${G.org.rp} points</span></div>
    <div class="row" style="margin-top:8px"><button data-act="crash">Crash program: ${fmtM(crashCost())} → +${crashRP()} points</button></div>
    ${cur ? `<div style="margin-top:10px">${row(cur)}</div>` : ''}</div>
    <div class="sec"><h3>Available</h3>${avail.map(row).join('') || '<p class="sub">Nothing new right now.</p>'}</div>
    <div class="sec"><h3>Future</h3>${locked.map(row).join('') || '<p class="sub">Everything is unlocked.</p>'}</div>
    ${done.length ? `<div class="sec"><h3>Completed</h3>${done.map(row).join('')}</div>` : ''}`;
}

// ---------- Politics ----------
function panelPolitics() {
  const parties = ['player', ...liveOrgs().map((o) => o.id)];
  const shares = parties.map((p) => ({ p, s: share(p) })).sort((a, b) => b.s - a.s);
  const colorOf = (p) => (p === 'player' ? PLAYER_COLOR : orgDef(p).color);
  const nameOf = (p) => (p === 'player' ? G.org.name : orgDef(p).name);
  const shareBar = `<div class="sharebar">${shares.map((x) => `<div style="width:${x.s}%;background:${colorOf(x.p)}" title="${esc(nameOf(x.p))} ${x.s}%"></div>`).join('')}</div>
    <div class="row" style="margin-top:6px;font-size:12px">${shares.map((x) => `<span><span class="sw" style="background:${colorOf(x.p)}"></span> ${esc(nameOf(x.p))} <b class="num">${x.s}%</b></span>`).join('')}</div>`;
  const orgs = Object.values(G.orgs).filter((o) => o.discovered).map((o) => {
    const d = orgDef(o.id);
    const att = o.attitude, attCol = att >= 35 ? '#3fbf7f' : att > -40 ? '#e6a23c' : '#e5534b';
    let btns = '';
    if (o.status === 'collapsed') btns = '<span class="sub">Gone.</span>';
    else {
      btns += `<button class="small" data-act="org" data-id="${o.id}" data-op="improve">Improve relations (10)</button>`;
      if (o.status === 'neutral') btns += `<button class="small" data-act="org" data-id="${o.id}" data-op="coalition" ${att < 35 ? `disabled title="Needs attitude 35+"` : ''}>Invite to coalition (25)</button>`;
      if (o.status === 'hostile') btns += `<button class="small" data-act="org" data-id="${o.id}" data-op="peace">Offer truce (20)</button>`;
      if (o.status !== 'coalition') btns += `<button class="small" data-act="org" data-id="${o.id}" data-op="smear">Smear campaign (20)</button><button class="small danger" data-act="org" data-id="${o.id}" data-op="raid">Raid HQ (30)</button>`;
      if (o.status === 'coalition') btns += `<button class="small" data-act="org" data-id="${o.id}" data-op="leave">Leave coalition</button>`;
    }
    return `<div class="card orgcard"><div class="top"><span class="sw" style="background:${d.color}"></span><b style="font-family:var(--f-display);font-size:16px">${d.name}</b><span class="st ${o.status}">${o.status}</span><span class="sub">${WORLD_REGIONS[d.home].name}</span></div>
      <div class="sub">${esc(d.pitch)}</div>
      <div class="kv" style="margin-top:6px"><b>Leader</b><span>${esc(d.leader)}</span><b>Power</b><span class="num">${o.power}</span><b>Heroes</b><span>${esc(o.heroes.slice(0, 4).map((h) => h[0]).join(', '))}</span><b>World share</b><span class="num">${share(o.id)}%</span>
      <b>Attitude</b><span><span class="num" style="color:${attCol}">${att}</span> ${bar(att + 100, 200, attCol)}</span>
      ${o.status === 'coalition' ? `<b>Loyalty</b><span><span class="num">${o.loyalty}</span> ${bar(o.loyalty, 100, o.loyalty > 40 ? '#3fbf7f' : '#e5534b')}</span><b>Champion</b><span>${o.champCd ? `ready in ${o.champCd} turns` : `ready: +${allyChampionPower(o.id)} power on any case`}</span>` : ''}</div>
      ${o.demand ? `<div class="demand">📨 <b>Request:</b> ${esc(o.demand.text)} <span class="sub">(${o.demand.left} turns)</span><div class="row" style="margin-top:6px">${o.demand.type !== 'aid' ? `<button class="small primary" data-act="fulfill" data-id="${o.id}">Agree</button>` : '<span class="sub">Find their case on the bulletin board.</span>'}<button class="small" data-act="refuse" data-id="${o.id}">Refuse</button></div></div>` : ''}
      <div class="row" style="margin-top:8px">${btns}</div></div>`;
  }).join('');
  const C = G.council;
  let council = '';
  if (C) {
    const t = tallyVotes(C.res);
    council = `<div class="card"><div class="sub">Next session: week ${C.next} (${C.next - G.turn} turns)</div>
      <h4 style="font-size:17px;margin:4px 0">"${esc(C.res.title)}"</h4>
      <div class="sub">Sponsor: ${esc(nameOf(C.res.sponsor))}. Votes are weighted by world share.</div>
      <div class="row" style="margin:8px 0">Your vote: <button class="small ${C.playerVote === 'yes' ? 'primary' : ''}" data-act="vote" data-v="yes">Yes</button><button class="small ${C.playerVote === 'no' ? 'primary' : ''}" data-act="vote" data-v="no">No</button>
      <span class="sub">Projected: <b class="good">${t.yes} yes</b> / <b class="bad">${t.no} no</b></span></div>
      <div class="stack" style="gap:4px">${t.votes.filter((v) => v.who !== 'player').map((v) => `<div class="row" style="font-size:12.5px"><span class="sw" style="background:${colorOf(v.who)}"></span>${esc(nameOf(v.who))} <span class="num muted">w${Math.round(v.weight)}</span> → <b class="${v.vote === 'yes' ? 'good' : 'bad'}">${v.vote}</b><span class="spacer"></span><button class="small" data-act="lobby" data-id="${v.who}" data-v="${C.playerVote || 'yes'}">Lobby for ${(C.playerVote || 'yes').toUpperCase()} (15)</button></div>`).join('')}</div>
      <div class="row" style="margin-top:10px;border-top:1px solid var(--line);padding-top:8px"><b>Propose your own (30)</b>
        <select id="propType"><option value="mandate">Security mandate</option><option value="sanctions">Sanctions</option><option value="authority">Global Response Authority</option></select>
        <select id="propRegion">${Object.keys(WORLD_REGIONS).map((r) => `<option value="${r}">${WORLD_REGIONS[r].name}</option>`).join('')}</select>
        <select id="propOrg">${liveOrgs().map((o) => `<option value="${o.id}">${orgDef(o.id).name}</option>`).join('')}</select>
        <button class="small" data-act="propose">Propose</button></div></div>`;
  }
  const free = Object.keys(WORLD_REGIONS).filter((r) => !G.offices.includes(r));
  return `<div class="sec"><h3>World influence</h3>${shareBar}<p class="sub" style="margin-top:6px">Influence pays (+budget), wins Council votes, and decides who the world calls. Gain it by solving cases abroad and opening field offices. If you get too far ahead, rivals start to resent you.</p>
      <div class="row">${free.length ? `<select id="officeRegion">${free.map((r) => `<option value="${r}">${WORLD_REGIONS[r].name}</option>`).join('')}</select><button class="small" data-act="office">Open field office ($15M, 10 influence)</button>` : '<span class="sub">You have offices everywhere.</span>'}</div></div>
    <div class="sec"><h3>World Council</h3>${council}</div>
    <div class="sec"><h3>Institutions</h3>${orgs}</div>`;
}

function counterHint(inc) {
  const tip = {
    cryinglady: 'Immune to physical force: agents, soldiers and constructs add nothing, and Offshoots fight at half strength. Hope on the team doubles your strength. She can only be driven back, never destroyed.',
    faith: `Momentum fighter: every case he wins unopposed multiplies him (now ×${G.faith ? G.faith.mult : 1}, max ×3). Each defeat strips that away and drains his belief. Beat him ${G.faith ? 3 - G.faith.defeats : 3} more times.`,
    cataclysm: `Mercy on the team: +35%. Hope: +25%. The Pacifier Schematics: +30%${has('pacifier') ? ' (researched)' : ''}.`,
    ichor: 'Born from Rage\'s blood. Mercy on the team: +30%.',
  }[inc.villain];
  return tip ? `<div class="bio" style="font-style:normal;color:#7a1f1b">⚑ ${esc(tip)}</div>` : '';
}

function specialPanel(h) {
  if (h.special === 'hope') {
    const ready = !(G.hopeCd > G.turn);
    return `<div class="card" style="margin-top:6px;padding:8px;background:var(--ink)"><b style="font-size:12.5px">✨ Grant a wish</b> <span class="sub">${ready ? 'ready' : `ready in ${G.hopeCd - G.turn} turns`}</span>
      <div class="row" style="margin-top:6px;gap:4px">${Object.entries(WISHES).filter(([k]) => !(k === 'self' && h.ascended)).map(([k, w]) => `<button class="small ${k === 'self' ? 'danger' : ''}" data-act="wish" data-k="${k}" ${ready ? '' : 'disabled'} title="${esc(w.desc)}">${esc(w.label)}</button>`).join('')}</div>
      <div class="sub" style="margin-top:4px">${h.ascended ? 'Hope has ascended. He is no longer fragile, but his restraint is broken.' : 'Hope is physically mortal. Keep him out of hard fights.'}</div></div>`;
  }
  if (h.special === 'mercy') return `<div class="sub" style="margin-top:4px">🕊 Can erase one case per turn from the bulletin board. Erasures so far: ${G.mercyErasures}. Each one costs a piece of her identity.</div>`;
  return '';
}

function panelCodex() {
  const open = CODEX_ORDER.filter((id) => (G.codex || []).includes(id));
  const sel = UI.codex && open.includes(UI.codex) ? UI.codex : open[0];
  const e = CODEX[sel];
  const locked = CODEX_ORDER.length - open.length;
  return `<div class="sec"><h3>The Cosmic Hierarchy</h3>
    <div class="row" style="gap:4px">${open.map((id) => `<button class="chipbtn ${id === sel ? 'on' : ''}" data-act="codex" data-id="${id}">${esc(CODEX[id].title)}</button>`).join('')}${locked ? `<span class="sub">${locked} entries still sealed</span>` : ''}</div></div>
    ${e ? `<div class="card">${(e.art || []).filter((k) => ART[k]).length ? `<div class="codexart">${e.art.filter((k) => ART[k]).map((k) => `<img src="${ART[k]}" alt="${esc(e.title)}">`).join('')}</div>` : ''}<div class="sub" style="text-transform:uppercase;letter-spacing:.1em;color:var(--gold)">${esc(e.tier)}</div><h2 style="font-size:24px;margin:2px 0 10px">${esc(e.title)}</h2>${e.text.map((p) => `<p style="margin:0 0 10px;max-width:65ch;color:#d5dbe8">${esc(p)}</p>`).join('')}</div>` : ''}`;
}

function panelLog() {
  const entries = G.log.slice().reverse().slice(0, 300);
  let last = null;
  return `<div class="log">${entries.map((e) => { const h = e.turn !== last ? `<h4 style="margin:12px 0 2px;color:var(--muted);font-size:13px">Week ${e.turn}</h4>` : ''; last = e.turn; return h + `<div class="${e.kind}">${esc(e.text)}</div>`; }).join('')}</div>`;
}

// ---------- Modals ----------
function openModal(html) { $('#modalbox').innerHTML = html; $('#modal').classList.remove('hidden'); $('#modalbox').scrollTop = 0; }
function closeModal() { $('#modal').classList.add('hidden'); }
function confirmAsk(text, yes, fn) { UI.onConfirm = fn; openModal(`<h2>Are you sure?</h2><div class="body"><p>${esc(text)}</p></div><div class="row"><button class="primary" data-act="confirmyes">${esc(yes)}</button><button data-act="close">Cancel</button></div>`); }

function showNextModal() {
  if (UI.showReport) {
    const r = G.report.slice();
    const fn = fightNames();
    const thumb = (t) => { const m = fn.find(([name]) => new RegExp('\\b' + name + '\\b(?! surge)(?!\'s believers)').test(t)); return m ? `<img class="logthumb" src="${ART[m[1]]}" alt="">` : ''; };
    openModal(`<div class="art">🗞</div><h2>Week ${G.turn - 1} briefing</h2><div class="body log">${r.length ? r.map((e) => `<div class="${e.kind}" style="display:flex;gap:8px;align-items:flex-start">${thumb(e.text)}<span>${esc(e.text)}</span></div>`).join('') : '<div class="muted">A quiet week.</div>'}</div><button class="primary" data-act="closereport">Continue</button>`);
    return;
  }
  if (G.pending.length) {
    const ev = G.pending[0]; showEventHook(ev); const d = EVENTS[ev.id];
    if (ev.id === 'comic') { openModal(renderComic(ev.comic)); document.getElementById('modalbox').classList.add('comicbox'); renderAll(); return; }
    document.getElementById('modalbox').classList.remove('comicbox');
    const imgKey = typeof d.img === 'function' ? d.img(ev) : d.img;
    openModal(`${imgKey && ART[imgKey] ? `${d.silhouette ? '<div class="silwrap">' : ''}<img class="evimg${d.silhouette ? ' silhouette' : ''}" src="${ART[imgKey]}" alt="">${d.silhouette ? '</div>' : ''}` : `<div class="art">${d.art}</div>`}<h2>${esc(d.title)}</h2><div class="body">${d.text(ev)}</div>${d.choices(ev).map((c, i) => `<button class="choice" data-act="choice" data-i="${i}"><b>${esc(c.label)}</b>${c.desc ? `<small>${esc(c.desc)}</small>` : ''}</button>`).join('')}`);
    renderAll();
    return;
  }
  if (G.over && !G.over.shown) {
    const o = G.over;
    const T = {
      ascendant: ['🌟', 'Ascendant', `Grief is laid to rest at last. Rage, with nothing left to answer, sinks back into dormancy${findSpecial('mercy') ? ' inside his sister, who holds him gently' : ''}. Faith dreams in the prison of his own mind. Somewhere above All Things, God notices a handful of mortals who refused to give up.<br><br>You started with five agents and a bank robbery. You ended as the force that held the line when the Prime Offshoots could not. Whatever comes next will have to go through ${esc(G.org.name)}.`],
      consumed: ['🌑', 'The Cataclysm', 'Grief and Rage met over the world. You were not strong enough, or not fast enough. Nothing is left to mourn.'],
      shutdown: ['🔒', 'Stand Down', `${esc(G.org.name)} is dissolved. Somewhere, the villains are celebrating.`],
    }[o.type];
    openModal(`<div class="art">${T[0]}</div><h2>${o.win ? 'VICTORY: ' : ''}${T[1]}</h2><div class="body"><p>${T[2]}</p><p class="sub">Week ${o.turn} · ${G.stats.solved} cases solved · ${G.stats.recruited} recruited · ${G.stats.captured} villains captured · ${G.stats.deaths} heroes lost</p></div>
      ${o.type !== 'consumed' ? '<button class="choice" data-act="keepplaying"><b>Keep playing</b></button>' : ''}<button class="choice" data-act="newgame"><b>New campaign</b></button>`);
  }
}

// ---------- Character dossier ----------
const PROFILE_ALIAS = { Bulwark: 'bulwark', Stormbringer: 'viking' };
function heroFullArt(h) {
  if (h.special === 'hope' && h.ascended) return 'hope_powered';
  if (h.special === 'enden' && h.level >= 5) return 'enden_peak';
  const k = h.special === 'viking' ? 'guardians' : h.special;
  return hasArt(k) ? k : null;
}
function rogueArt(vid) { const v = G.customVillains && G.customVillains[vid]; const h = v && v.fromHero && G.heroes[v.fromHero]; return h ? heroFullArt(h) : null; }
function showProfile(kind, id) {
  let name, sub, art, origin, abilities = [], traits = [], record = [], face = '';
  if (kind === 'hero' || kind === 'lead') {
    const h = kind === 'hero' ? G.heroes[id] : (() => { const l = G.leads.find((x) => x.id === id); return l && { ...l.cand, id: l.id, status: 'ok', level: 1, injury: 0, xp: 0, joined: G.turn, missions: 0, origin: placeName(l.map, l.region) }; })();
    if (!h) return;
    const key = h.special || PROFILE_ALIAS[h.alias];
    const P = PROFILES[key];
    const pw = kind === 'hero' ? heroPower(h) : Math.round(h.power * typeMult(h.type));
    name = h.alias; sub = `${esc(h.name)} · ${HERO_TYPES[h.type].icon} ${HERO_TYPES[h.type].label} · ${tierBadge(pw)} · power <b class="num">${pw}</b>`;
    art = heroFullArt(h); face = art ? '' : portrait(h, 120);
    origin = P ? P.origin.slice() : genericOrigin(h);
    abilities = P ? P.abilities : [];
    traits = h.traits;
    if (kind === 'hero') {
      record = [['Position', h.rank === 'director' ? 'Director' : h.rank === 'captain' ? 'Captain (field leader)' : roleOf(h) === 'champion' ? 'Champion' : 'Field agent'], ['Level', h.level], ['Missions', h.missions], ['Joined', `week ${h.joined}`], ['Status', h.status === 'dead' ? `Killed in action, week ${h.died}${h.diedAt ? ': ' + esc(h.diedAt) : ''}` : h.injury ? `Injured (${h.injury} turns)` : 'Active']];
      if (h.relic) record.push(['Relic', esc(h.relic)]);
      if (h.ascended) record.push(['Form', 'Ascended']);
    } else record = [['Status', 'Not yet recruited']];
  } else {
    const v = villainDef(id); if (!v) return;
    const st = G.villains[id] || {};
    const key = PROFILE_ALIAS[v.alias] || id;
    const P = PROFILES[key];
    name = v.alias; sub = `☠ Villain · ${tierBadge(st.power || v.power)} · power <b class="num">${st.power || v.power}</b>`;
    art = hasArt(FIGHT_ART[id]) ? FIGHT_ART[id] : hasArt(id) ? id : rogueArt(id);
    if (!art && hasArt(VILLAIN_ART[id])) art = VILLAIN_ART[id];
    if (!art && v.fromHero && G.heroes[v.fromHero]) face = portrait(G.heroes[v.fromHero], 120);
    origin = P ? P.origin.slice() : genericVillainOrigin(id);
    abilities = P ? P.abilities : [];
    const label = { dormant: 'At large', active: 'Active', fled: 'Escaped, will return', captured: 'In your Containment', defeated: 'Defeated' }[st.status] || 'Unknown';
    record = [['Status', label]];
    if (st.escapes) record.push(['Escapes', st.escapes]);
    if (BOSSES[id] && G.trails && G.trails[id]) record.push(['Trail', G.trails[id].done ? 'Closed' : `Link ${G.trails[id].step + 1} of ${BOSSES[id].steps.length}`]);
  }
  document.getElementById('modalbox').classList.remove('comicbox');
  openModal(`<div class="dossier">
    ${art ? `<img class="dossart" src="${ART[art]}" alt="">` : `<div class="dossface">${face}</div>`}
    <div class="dossbody">
      <div class="sub" style="text-transform:uppercase;letter-spacing:.14em;color:var(--gold)">Dossier</div>
      <h2 style="font-size:30px;margin:2px 0 4px">${esc(name)}</h2>
      <div class="sub">${sub}</div>
      <h3 class="dossh">Origin</h3>${origin.filter(Boolean).map((p) => `<p>${esc(p)}</p>`).join('')}
      ${abilities.length || traits.length ? `<h3 class="dossh">Abilities</h3><div class="abil">${abilities.map(([a, d]) => `<div><b>${esc(a)}</b><span>${esc(d)}</span></div>`).join('')}${traits.map((t) => `<div><b>${esc(t)}</b><span>${esc(TRAITS[t] || '')}</span></div>`).join('')}</div>` : ''}
      <h3 class="dossh">Record</h3><div class="kv">${record.map(([k, v]) => `<b>${k}</b><span>${v}</span>`).join('')}</div>
    </div></div>
    <button class="primary" data-act="close" style="margin-top:14px">Close</button>`);
}

// ---------- Comic showdown ----------
function comicVillainArt(vid) {
  const k = FIGHT_ART[vid] || (hasArt(vid) ? vid : null);
  return hasArt(k) ? `<img src="${ART[k]}" alt="">` : `<div class="cpfallback">💀</div>`;
}
function comicHeroArt(id, big) {
  const h = G.heroes[id]; if (!h) return '';
  const fk = big && hasArt(heroFightKey(h)) ? heroFightKey(h) : null;
  const full = fk || (hasArt(h.special) && h.special) || null;
  if (full) return `<img src="${ART[full]}" alt="">`;
  return `<div class="cpportrait">${portrait(h, big ? 150 : 96)}</div>`;
}
function renderComic(c) {
  const panel = (p, i) => {
    let art = '';
    if (p.villain && p.heroes) art = `<div class="cpsplit">${comicVillainArt(p.villain)}${comicHeroArt(p.heroes[0], false)}</div>`;
    else if (p.villain) art = comicVillainArt(p.villain);
    else if (p.heroes && p.heroes.length > 1) art = `<div class="cpgroup">${p.heroes.map((id) => comicHeroArt(id, false)).join('')}</div>`;
    else if (p.heroes) art = comicHeroArt(p.heroes[0], p.fight);
    else art = `<div class="cpfallback cpend">${c.outcome === 'win' ? '★' : '…'}</div>`;
    return `<div class="cpanel ${p.wide ? 'wide' : ''} ${p.mourn ? 'mourn' : ''} ${p.down ? 'down' : ''} ${p.hurt ? 'hurt' : ''}">
      <div class="cpart">${art}</div>
      ${p.caption ? `<div class="cpcap">${esc(p.caption)}</div>` : ''}
      ${p.says ? `<div class="cpsay">${esc(p.says)}</div>` : ''}
      ${p.sfx ? `<div class="cpsfx">${esc(p.sfx)}</div>` : ''}
    </div>`;
  };
  const verdict = c.outcome === 'win' ? 'VICTORY' : c.outcome === 'partial' ? 'TO BE CONTINUED…' : 'DEFEAT';
  return `<div class="comic"><div class="comichead"><span>${esc(G.org.name).toUpperCase()} · ISSUE #${c.no}</span><b>${esc(c.title)}</b></div>
    <div class="comicgrid">${c.panels.map(panel).join('')}</div>
    <div class="comicfoot"><span class="verdict ${c.outcome}">${verdict}</span><span class="num">Team ${c.tp} vs threat ${c.th}</span></div></div>
    <button class="choice" data-act="choice" data-i="0"><b>Close the issue</b></button>`;
}

function showHelp() {
  openModal(`<h2>Director's handbook</h2><div class="body" style="font-size:13.5px">
  <p><b>Each turn is one week.</b> Assign heroes to cases on the <b>Bulletin</b> board and leads on the <b>Recruit</b> board, then press <b>End turn</b>. Missions resolve at the end of the turn. Each hero can do one thing per turn.</p>
  <p><b>Picking cases.</b> There will always be more cases than you can cover. Each case has a threat, a deadline and a reward. Your team wins if its power beats the threat (±25% luck). Ignored cases expire with consequences: lost approval, rising crime, villains growing stronger, or rival orgs gaining influence instead of you.</p>
  <p><b>Death.</b> Losing a fight, or winning one you were badly outmatched in, can injure or kill heroes. Agents die most easily. Cosmic-tier heroes (1200+ power) can't be killed. A Medical Bay helps.</p>
  <p><b>Growing.</b> Research the Super Soldier Serum to start the Vanguard program. Build the Beacon Array to find Offshoots. Build the Hangar to go global. Each step opens the next phase of the campaign.</p>
  <p><b>Money and trust.</b> Your budget depends on Approval (the public) and Oversight (Congress). If Oversight hits 0, the program is shut down. You can keep going as a black-ops group on reduced funding.</p>
  <p><b>Politics</b> (phase 4+). Rival institutions compete with you for world influence. Ally with them, lobby them at the World Council, smear them, or raid them. Coalition partners lend champions and vote with you, but they make demands, and they'll betray you if you ignore them. Get too far ahead and they'll turn on you.</p>
  <p><b>Villains</b> come back if you can't hold them. Build Containment, and research Power Suppression Fields for the bigger ones.</p>
  <p><b>The cosmic war.</b> Later on, beings born of Divine Sweat take the stage. Each has rules: mortal force can't touch the Crying Lady, Faith grows with every victory, and Rage comes when defenders fall. Read the <b>Codex</b> tab as entries unlock. The right hero in the right fight matters more than raw power.</p></div><button class="primary" data-act="close">Got it</button>`);
}

renderStart();
