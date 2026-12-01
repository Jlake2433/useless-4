// ============================================================
//  UI: start screen, map, panels, modals
// ============================================================

const UI = { tab: 'roster', sel: null, showReport: false, mineOnly: true, startPick: 'sentinel' };
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
const ALIGN_COLOR = { hero: '#2563eb', villain: '#b91c1c', anti: '#52525b' };
const ORDER_LABEL = { idle: 'Idle', defend: '🛡 Defend', attack: '⚔ Attack', patrol: '🔦 Patrol', scheme: '🕸 Scheme', recruit: '🤝 Recruit', train: '🏋 Train', rest: '🛏 Rest' };
const ORDER_HELP = {
  idle: 'Does nothing.',
  defend: 'Guards one of your regions. Fights alongside the garrison if it is attacked.',
  attack: 'Strikes a region to take it. Attacking a faction you are at peace with declares war.',
  patrol: 'Raises stability in one of your regions and defends it. Can catch enemy schemers.',
  scheme: 'Covert ops in any region: gain influence, lower its stability, and steal funds from the owner.',
  recruit: 'Tries to sign a free agent. Costs funds if they say yes.',
  train: 'Gain 25 XP.',
  rest: 'Heal faster.',
};

function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('on');
  clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove('on'), 2600);
}

function factionColor(fid) { return fid && G.factions[fid] ? G.factions[fid].color : '#334155'; }
function bar(v, max, color) { return `<div class="bar"><div style="width:${clamp((v / max) * 100, 0, 100)}%;background:${color}"></div></div>`; }
function alignBadge(a) { return `<span class="badge ${a}">${ALIGN_LABEL[a]}</span>`; }
function tierBadge(t) { return `<span class="tier t${t}">${TIER_NAMES[t]}</span>`; }
function chips(traits) { return `<div class="chips">${traits.map((t) => `<span class="chip" title="${esc(TRAIT_INFO[t] || '')}">${t}</span>`).join('')}</div>`; }

// ---------------- Start screen ----------------
function renderStart() {
  const el = $('#start');
  const cards = FACTION_DEFS.filter((d) => !d.hidden).map((d) => {
    const L = CHAR_DEFS.find((c) => c[0] === d.leader);
    return `<div class="card ${UI.startPick === d.id ? 'sel' : ''}" data-pick="${d.id}">
      <h3><span class="dot" style="background:${d.color}"></span>${d.name}</h3>
      ${alignBadge(d.align)} <span class="badge">Perk: ${d.perk}</span>
      <p>${d.pitch}</p>
      <p><b>Leader:</b> ${L[1]} · <b>Territory:</b> ${d.regions.map((r) => regionDef(r).name).join(', ')}</p>
      <p class="muted" style="font-size:12px">${PERKS[d.perk]}</p>
    </div>`;
  }).join('');
  const indies = INDIE_STARTS.map((id) => {
    const c = CHAR_DEFS.find((x) => x[0] === id);
    return `<div class="card ${UI.startPick === 'indie:' + id ? 'sel' : ''}" data-pick="indie:${id}">
      <h3><span class="dot" style="background:#22c55e"></span>${c[1]}</h3>
      ${alignBadge(c[3])} ${tierBadge(c[4])} <span class="badge">Perk: Self-Made</span>
      <p>${c[9]}</p>
      <p><b>Start:</b> ${regionDef(c[8]).name}, a tiny new faction with two followers.</p>
    </div>`;
  }).join('');
  el.innerHTML = `<div class="start-inner">
    <h1 class="logo">AFTERSHOCK</h1>
    <div class="tagline">Age of Ember · a grand strategy game of heroes, villains, and everyone in between</div>
    <div class="prologue">${PROLOGUE}</div>
    <h2 style="margin-top:22px">Choose your faction</h2>
    <div class="cards">${cards}</div>
    <h2>…or found your own (hard)</h2>
    <div class="cards">${indies}</div>
    <div class="start-row">
      <label>Faction name (optional): <input id="cname" maxlength="32" placeholder="Leave blank for default"></label>
      <button class="primary" id="btnStart">Begin the campaign</button>
      ${hasSave('autosave') ? '<button id="btnContinue">Continue autosave</button>' : ''}
      ${hasSave('manual') ? '<button id="btnLoadManual">Load saved game</button>' : ''}
    </div>
    <p class="muted" style="margin-top:14px">How to win: keep the peace (<b>Pax</b>), conquer every Earth region (<b>Domination</b>), or rule all 17 regions on Earth and beyond (<b>Universal Conquest</b>). If you lose everything, you rebuild.</p>
  </div>`;
}

document.addEventListener('click', (e) => {
  const pickEl = e.target.closest('[data-pick]');
  if (pickEl) { UI.startPick = pickEl.dataset.pick; const n = $('#cname') ? $('#cname').value : ''; renderStart(); $('#cname').value = n; return; }
  if (e.target.id === 'btnStart') { newGame(UI.startPick, ($('#cname').value || '').trim()); enterGame(); return; }
  if (e.target.id === 'btnContinue') { if (loadGame('autosave')) enterGame(); return; }
  if (e.target.id === 'btnLoadManual') { if (loadGame('manual')) enterGame(); return; }

  const a = e.target.closest('[data-act]');
  if (!a) return;
  if (a.tagName === 'A') e.preventDefault();
  const { act, id, x } = a.dataset;
  handleAct(act, id, x, a);
});

document.addEventListener('change', (e) => {
  const t = e.target;
  if (t.dataset.order !== undefined) {
    const c = C(t.dataset.order);
    const type = t.value;
    const targets = validTargets(c, type);
    let target = null;
    if (targets.length) target = UI.sel && targets.includes(UI.sel) ? UI.sel : targets[0];
    c.order = { type, target };
    renderAll();
  } else if (t.dataset.target !== undefined) {
    const c = C(t.dataset.target);
    c.order.target = t.value;
    renderAll();
  } else if (t.id === 'mineOnly') { UI.mineOnly = t.checked; renderPanel(); }
});

function enterGame() {
  $('#start').classList.add('hidden');
  $('#game').classList.remove('hidden');
  UI.tab = 'roster'; UI.sel = null;
  renderAll();
  showNextModal();
}

function handleAct(act, id, x, el) {
  let msg = null;
  switch (act) {
    case 'tab': UI.tab = id; break;
    case 'sel': UI.sel = id; UI.tab = 'region'; break;
    case 'endturn': {
      if (G.pending.length) { showNextModal(); return; }
      endTurn(); UI.showReport = true; renderAll(); showNextModal(); return;
    }
    case 'assign': { const c = C(id); c.order = { type: x, target: x === 'recruit' ? el.dataset.t : UI.sel }; break; }
    case 'fortify': msg = actFortify(id); break;
    case 'relief': msg = actRelief(id); break;
    case 'improve': msg = actImprove(id); break;
    case 'coalition': msg = actCoalition(id); break;
    case 'peace': msg = actPeace(id); break;
    case 'war': askConfirm(`Declare war on ${fname(id)}?`, 'Declare war', () => toast(actWar(id))); return;
    case 'leave': askConfirm(`Leave your coalition with ${fname(id)}?`, 'Leave coalition', () => toast(actLeave(id))); return;
    case 'broker': msg = actBroker($('#brA').value, $('#brB').value); break;
    case 'release': msg = actRelease(id); break;
    case 'ransom': msg = actRansom(id); break;
    case 'convert': msg = actConvert(id); break;
    case 'execute': askConfirm(`Execute ${C(id).alias}? This cannot be undone.`, 'Execute', () => toast(actExecute(id))); return;
    case 'payransom': msg = actPayRansom(id); break;
    case 'dismiss': askConfirm(`Dismiss ${C(id).alias} from your faction?`, 'Dismiss', () => toast(actDismiss(id))); return;
    case 'choice': chooseEvent(+id); closeModal(); renderAll(); showNextModal(); return;
    case 'closereport': UI.showReport = false; closeModal(); showNextModal(); return;
    case 'closemodal': closeModal(); return;
    case 'help': showHelp(); return;
    case 'save': toast(saveGame('manual') ? 'Game saved.' : 'Save failed (storage unavailable).'); return;
    case 'menu': askConfirm('Return to the title screen? Your progress is autosaved every turn.', 'Go to title screen', () => { $('#game').classList.add('hidden'); $('#start').classList.remove('hidden'); renderStart(); }); return;
    case 'confirmyes': { const fn = UI.onConfirm; UI.onConfirm = null; closeModal(); if (fn) fn(); renderAll(); showNextModal(); return; }
    case 'continue': G.continued = true; G.over.shown = true; closeModal(); renderAll(); return;
    case 'newgame': closeModal(); $('#game').classList.add('hidden'); $('#start').classList.remove('hidden'); renderStart(); return;
    case 'allidle': {
      const home = regionsOf(G.player)[0];
      activeChars(G.player).forEach((c) => { if (c.order.type === 'idle') c.order = home ? { type: 'defend', target: home.id } : { type: 'train' }; });
      break;
    }
    case 'healall': activeChars(G.player).forEach((c) => { if (c.injury > 0) c.order = { type: 'rest' }; }); break;
  }
  if (msg) toast(msg);
  renderAll();
}

// ---------------- Main render ----------------
function renderAll() {
  if (!G) return;
  renderTop(); renderMap(); renderTabs(); renderPanel();
}

function renderTop() {
  const p = player();
  const inc = income(G.player);
  const net = inc.funds - inc.upkeep;
  const threat = F('void').alive ? Math.min(100, earthRegionsOf('void').length * 12 + regionsOf('void').length * 4 + 10) : 0;
  $('#topbar').innerHTML = `
    <div class="fac"><span class="dot" style="width:14px;height:14px;border-radius:50%;background:${p.color};display:inline-block"></span>${esc(p.name)} ${alignBadge(p.align)}${p.homeless ? ' <span class="badge" style="color:#fca5a5">IN HIDING</span>' : ''}</div>
    <div class="res">
      <span title="Turn">📅 Turn <b>${G.turn}</b></span>
      <span title="Funds (net per turn: income − upkeep)">💰 <b>${p.funds}</b> <span class="${net >= 0 ? 'good' : 'bad'}">(${net >= 0 ? '+' : ''}${net})</span></span>
      <span title="Influence: spent on diplomacy">✦ <b>${p.influence}</b> <span class="good">(+${inc.inf})</span></span>
      <span title="Renown: heroes like it">☀ <b>${p.renown}</b></span>
      <span title="Infamy: villains respect it, heroes don't">☠ <b>${p.infamy}</b></span>
      <span title="Regions held">🗺 <b>${regionsOf(G.player).length}</b>/${Object.values(G.regions).filter((r) => r.unlocked).length}</span>
      ${threat ? `<span title="Void threat" class="bad">🕳 Threat ${threat}%</span>` : ''}
    </div>
    <div class="spacer"></div>
    <button data-act="help">❓ Help</button>
    <button data-act="save">💾 Save</button>
    <button data-act="menu">☰</button>
    <button class="primary" data-act="endturn">End Turn ▶</button>`;
}

function renderMap() {
  const svg = $('#map');
  let s = `<defs>
    <radialGradient id="earthbg" cx="50%" cy="60%" r="70%"><stop offset="0" stop-color="#0f1a33"/><stop offset="1" stop-color="#070b15"/></radialGradient>
    <linearGradient id="spacebg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#160a24"/><stop offset="1" stop-color="#0a0b18"/></linearGradient>
    <filter id="glow"><feGaussianBlur stdDeviation="4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  </defs>
  <rect width="1000" height="640" fill="url(#earthbg)"/>
  <rect width="1000" height="132" fill="url(#spacebg)"/>`;
  // stars (deterministic)
  for (let i = 0; i < 60; i++) { const x = (i * 137.5) % 1000, y = (i * 53.3) % 128; s += `<circle cx="${x}" cy="${y}" r="${(i % 3) * 0.5 + 0.4}" fill="#fff" opacity="${0.2 + (i % 5) * 0.1}"/>`; }
  s += `<line x1="0" y1="132" x2="1000" y2="132" stroke="#3b2a5a" stroke-dasharray="3 6"/>
    <text x="10" y="148" fill="#5b4b80" font-size="11" letter-spacing="3">▲ BEYOND EARTH</text>
    <text x="10" y="630" fill="#2b3760" font-size="11" letter-spacing="3">EARTH</text>`;
  // edges
  ADJ_PAIRS.forEach(([a, b]) => {
    const A = regionDef(a), B = regionDef(b);
    const ra = R(a), rb = R(b);
    if (!ra.unlocked && !rb.unlocked) return;
    const cos = A.cosmic || B.cosmic;
    // the trans-pacific link wraps around the map edge
    if ((a === 'pacific' && b === 'jade')) {
      s += `<line class="edge" x1="${A.x}" y1="${A.y}" x2="0" y2="${A.y - 20}" opacity=".6"/><line class="edge" x1="${B.x}" y1="${B.y}" x2="1000" y2="${A.y - 20}" opacity=".6"/>`;
      return;
    }
    s += `<line class="edge ${cos ? 'cosmic' : ''}" x1="${A.x}" y1="${A.y}" x2="${B.x}" y2="${B.y}" opacity="${ra.unlocked && rb.unlocked ? 1 : 0.25}"/>`;
  });
  // player's orders per region
  const marks = {};
  activeChars(G.player).forEach((c) => {
    const t = c.order.target; if (!t || !G.regions[t]) return;
    marks[t] = marks[t] || { attack: 0, defend: 0, scheme: 0 };
    if (c.order.type === 'attack') marks[t].attack++;
    else if (c.order.type === 'defend' || c.order.type === 'patrol') marks[t].defend++;
    else if (c.order.type === 'scheme') marks[t].scheme++;
  });
  const agentsAt = {};
  freeAgents().forEach((a) => (agentsAt[a.region] = (agentsAt[a.region] || 0) + 1));

  REGION_DEFS.forEach((d) => {
    const r = R(d.id);
    const sel = UI.sel === d.id;
    if (!r.unlocked) {
      s += `<g class="node" data-act="sel" data-id="${d.id}"><circle cx="${d.x}" cy="${d.y}" r="20" fill="#120d1f" stroke="#3b2a5a" stroke-dasharray="3 3"/><text x="${d.x}" y="${d.y + 5}" text-anchor="middle" fill="#5b4b80" font-size="15">?</text></g>`;
      return;
    }
    const col = factionColor(r.owner);
    const mine = r.owner === G.player;
    const war = r.owner && atWar(G.player, r.owner);
    s += `<g class="node" data-act="sel" data-id="${d.id}">
      ${sel ? `<circle cx="${d.x}" cy="${d.y}" r="34" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="4 3"/>` : ''}
      ${mine ? `<circle cx="${d.x}" cy="${d.y}" r="30" fill="${col}" opacity=".25" filter="url(#glow)"/>` : ''}
      <circle class="body" cx="${d.x}" cy="${d.y}" r="24" fill="${col}" fill-opacity="${r.owner ? 0.85 : 0.5}" stroke="${war ? '#fb923c' : mine ? '#fff' : '#0b0f1a'}" stroke-width="${war || mine ? 3 : 2}" ${war ? 'stroke-dasharray="6 3"' : ''}/>
      <text x="${d.x}" y="${d.y + 4}" text-anchor="middle" fill="#fff" font-size="12" font-weight="700">${r.stability}</text>
      <text x="${d.x}" y="${d.y + 40}" text-anchor="middle" fill="#cbd5e1" font-size="12" font-weight="600" paint-order="stroke" stroke="#070b15" stroke-width="3">${d.name}</text>`;
    const m = marks[d.id];
    let ox = d.x + 18;
    if (m) {
      if (m.attack) { s += `<text x="${ox}" y="${d.y - 18}" font-size="13" paint-order="stroke" stroke="#000" stroke-width="2" fill="#fca5a5">⚔${m.attack}</text>`; ox += 26; }
      if (m.defend) { s += `<text x="${ox}" y="${d.y - 18}" font-size="13" paint-order="stroke" stroke="#000" stroke-width="2" fill="#93c5fd">🛡${m.defend}</text>`; ox += 26; }
      if (m.scheme) { s += `<text x="${ox}" y="${d.y - 18}" font-size="13" paint-order="stroke" stroke="#000" stroke-width="2" fill="#d8b4fe">🕸${m.scheme}</text>`; }
    }
    if (agentsAt[d.id]) s += `<text x="${d.x - 34}" y="${d.y - 16}" font-size="13" fill="#fde047" paint-order="stroke" stroke="#000" stroke-width="2">★${agentsAt[d.id]}</text>`;
    s += `</g>`;
  });
  svg.innerHTML = s;
  // legend
  const fs = aliveFactions();
  $('#legend').innerHTML = fs.map((f) => `<span><i style="background:${f.color}"></i>${esc(f.name)}${f.isPlayer ? ' (you)' : ''}</span>`).join('') +
    `<span><i style="background:#334155"></i>Unclaimed</span><span>Number in circle = stability · ★ = free agents · dashed orange ring = at war with you</span>`;
}

function renderTabs() {
  const prisoners = prisonersHeldBy(G.player).length + Object.values(G.chars).filter((c) => c.faction === G.player && c.status === 'captured').length;
  const idle = activeChars(G.player).filter((c) => c.order.type === 'idle').length;
  const tabs = [['roster', 'Roster', idle], ['region', 'Region'], ['diplomacy', 'Diplomacy'], ['prisoners', 'Prisoners', prisoners], ['log', 'Chronicle'], ['goals', 'Goals']];
  $('#tabs').innerHTML = tabs.map(([id, label, n]) => `<button class="${UI.tab === id ? 'on' : ''}" data-act="tab" data-id="${id}">${label}${n ? `<span class="count">${n}</span>` : ''}</button>`).join('');
}

function renderPanel() {
  const p = $('#panel');
  const fn = { roster: panelRoster, region: panelRegion, diplomacy: panelDiplomacy, prisoners: panelPrisoners, log: panelLog, goals: panelGoals }[UI.tab];
  const scroll = p.scrollTop;
  p.innerHTML = fn();
  p.scrollTop = scroll;
}

// ---------------- Roster ----------------
function targetLabel(type, t) {
  if (type === 'recruit') { const a = C(t); return a ? `${a.alias} (${TIER_NAMES[a.tier]} ${ALIGN_LABEL[a.align]}) · ${R(a.region).name}` : t; }
  const r = R(t); if (!r) return t;
  return `${r.name}${r.owner && r.owner !== G.player ? ' · ' + fname(r.owner) : r.owner ? '' : ' · unclaimed'}`;
}

function charCard(c, withOrders) {
  const loyCol = c.loyalty > 60 ? '#22c55e' : c.loyalty > 30 ? '#eab308' : '#ef4444';
  let status = '';
  if (c.status === 'captured') status = `<span class="status bad">⛓ Held by ${esc(fname(c.captor))}</span>`;
  else if (c.status === 'banished') status = `<span class="status warn">🌀 Banished (${c.banish} turns)</span>`;
  else if (c.status === 'dead') status = `<span class="status bad">💀 Fell on turn ${c.diedTurn || '?'}</span>`;
  else if (c.injury > 0) status = `<span class="status warn">🩸 Injured (${c.injury}) · fights at 60% power</span>`;
  const isLeader = c.faction && F(c.faction) && F(c.faction).leader === c.id;
  let orders = '';
  if (withOrders && c.status === 'ok') {
    const types = ['idle', 'defend', 'attack', 'patrol', 'scheme', 'recruit', 'train', 'rest'];
    const opts = types.map((t) => {
      const needs = ['attack', 'defend', 'patrol', 'scheme', 'recruit'].includes(t);
      const ok = !needs || validTargets(c, t).length;
      return `<option value="${t}" ${c.order.type === t ? 'selected' : ''} ${ok ? '' : 'disabled'}>${ORDER_LABEL[t]}</option>`;
    }).join('');
    let tsel = '';
    if (['attack', 'defend', 'patrol', 'scheme', 'recruit'].includes(c.order.type)) {
      tsel = `<select data-target="${c.id}">${validTargets(c, c.order.type).map((t) => `<option value="${t}" ${c.order.target === t ? 'selected' : ''}>${esc(targetLabel(c.order.type, t))}</option>`).join('')}</select>`;
    }
    orders = `<div class="orders"><select data-order="${c.id}" title="${esc(ORDER_HELP[c.order.type])}">${opts}</select>${tsel}</div>`;
    if (c.order.type === 'recruit' && c.order.target && C(c.order.target)) {
      const a = C(c.order.target);
      const recruiters = activeChars(G.player).filter((x) => x.order.type === 'recruit' && x.order.target === a.id);
      orders += `<div class="csub">Chance ≈ ${Math.round(recruitChance(recruiters, a, G.player) * 100)}% · costs ${recruitCost(a)} funds</div>`;
    }
  }
  return `<div class="char ${c.status !== 'ok' ? 'dim' : ''}">
    <div class="cav" style="background:${ALIGN_COLOR[c.align]}">${esc(c.alias[0])}</div>
    <div class="cmain">
      <div class="cname">${isLeader ? '👑 ' : ''}${esc(c.alias)} ${tierBadge(c.tier)} <span class="csub">Lv${c.level}</span></div>
      <div class="csub">${esc(c.name)} · ${ALIGN_LABEL[c.align]} · <b style="color:#e2e8f0">PWR ${charPower(c)}</b>${c.kills ? ` · ${c.kills} kills` : ''}${c.faction === G.player && c.status !== 'dead' ? ` · loyalty <span class="loy">${bar(c.loyalty, 100, loyCol)}</span> ${c.loyalty}` : ''}</div>
      ${chips(c.traits)}
      ${status}
      ${orders}
      ${withOrders && c.status === 'ok' && !isLeader ? '' : ''}
    </div>
  </div>`;
}

function panelRoster() {
  const all = charsOf(G.player);
  const ok = all.filter((c) => c.status === 'ok');
  const out = all.filter((c) => c.status !== 'ok');
  const fallen = Object.values(G.chars).filter((c) => c.faction === G.player && c.status === 'dead');
  const inc = income(G.player);
  return `<div class="sec">
      <h3>Your roster · ${all.length} members</h3>
      <div class="csub" style="margin-bottom:8px">Upkeep ${inc.upkeep}/turn. Give everyone an order, then press <b>End Turn</b>. Hover an order for help.</div>
      <div style="display:flex;gap:6px;margin-bottom:10px;flex-wrap:wrap">
        <button class="small" data-act="allidle">Idle → defend home</button>
        <button class="small" data-act="healall">Injured → rest</button>
      </div>
      ${ok.sort((a, b) => b.tier - a.tier || b.power - a.power).map((c) => charCard(c, true)).join('') || '<p class="muted">Nobody is available.</p>'}
    </div>
    ${out.length ? `<div class="sec"><h3>Unavailable</h3>${out.map((c) => charCard(c, false)).join('')}</div>` : ''}
    ${fallen.length ? `<div class="sec"><h3>Memorial</h3>${fallen.map((c) => charCard(c, false)).join('')}</div>` : ''}`;
}

// ---------------- Region ----------------
function panelRegion() {
  if (!UI.sel) return '<p class="muted">Click a region on the map to see details and send your people there.</p>';
  const r = R(UI.sel); const d = regionDef(r.id);
  if (!r.unlocked) return `<h2>Unknown region</h2><p class="muted">This place is beyond reach for now. The story will open it.</p>`;
  const mine = r.owner === G.player;
  const owner = r.owner ? F(r.owner) : null;
  const st = r.owner && !mine ? statusOf(G.player, r.owner) : null;
  const agents = freeAgents().filter((a) => a.region === r.id);
  const assigned = activeChars(G.player).filter((c) => c.order.target === r.id || (c.order.type === 'recruit' && C(c.order.target) && C(c.order.target).region === r.id));
  const attackers = assigned.filter((c) => c.order.type === 'attack');
  const myAtk = Math.round(teamPower(attackers, { attacking: true, region: r, vsVoid: r.owner === 'void', fid: G.player }));
  const est = Math.round(estDefense(r));
  let odds = '';
  if (attackers.length) {
    const ratio = myAtk / Math.max(1, est);
    odds = ratio > 1.4 ? '<span class="good">Strong</span>' : ratio > 1.05 ? '<span class="warn">Favorable</span>' : ratio > 0.8 ? '<span class="warn">Coin flip</span>' : '<span class="bad">Suicidal</span>';
  }
  const avail = activeChars(G.player);
  const quick = avail.map((c) => {
    const btn = (type, label) => validTargets(c, type).includes(r.id) ? `<button class="small ${c.order.type === type && c.order.target === r.id ? 'primary' : ''}" data-act="assign" data-id="${c.id}" data-x="${type}">${label}</button>` : '';
    return `<div class="quick"><span class="nm">${esc(c.alias)} <span class="csub">PWR ${charPower(c)}${c.injury ? ' 🩸' : ''} · now: ${ORDER_LABEL[c.order.type]}${c.order.target && G.regions[c.order.target] ? ' ' + esc(R(c.order.target).name) : ''}</span></span>
      ${btn('attack', '⚔ Attack')}${btn('defend', '🛡 Defend')}${btn('patrol', '🔦 Patrol')}${btn('scheme', '🕸 Scheme')}</div>`;
  }).join('');
  const inc = d.funds * (0.5 + r.stability / 100);
  return `<h2>${esc(r.name)} ${r.cosmic ? '<span class="badge" style="color:#d8b4fe">Cosmic</span>' : ''}</h2>
    <p class="muted">${esc(d.desc)}</p>
    <div class="kv">
      <b>Controller</b><span style="color:${factionColor(r.owner)}">${owner ? esc(owner.name) : 'Unclaimed'} ${st ? `<span class="st ${st}">${st.toUpperCase()}</span>` : ''}</span>
      <b>Stability</b><span>${r.stability} ${bar(r.stability, 100, r.stability > 60 ? '#22c55e' : r.stability > 30 ? '#eab308' : '#ef4444')}</span>
      <b>Garrison</b><span>${r.garrison} (effective ${garrisonEff(r)})</span>
      <b>Yields</b><span>💰 ${Math.round(inc)} · ✦ ${d.inf} per turn</span>
      <b>Borders</b><span>${ADJ[r.id].filter((n) => R(n).unlocked).map((n) => `<a href="#" data-act="sel" data-id="${n}" style="color:${factionColor(R(n).owner) === '#334155' ? '#94a3b8' : factionColor(R(n).owner)}">${esc(R(n).name)}</a>`).join(', ')}</span>
      ${!mine ? `<b>Est. defense</b><span>~${est}${attackers.length ? ` · your strike team: ${myAtk} → ${odds}` : ''}</span>` : ''}
    </div>
    ${mine ? `<div class="start-row"><button data-act="fortify" data-id="${r.id}">🏰 Fortify (+25 garrison, ${fortifyCost()} funds)</button><button data-act="relief" data-id="${r.id}">🎁 Relief (+12 stability, 35 funds)</button></div>` : ''}
    ${r.owner && !mine && st === 'peace' ? '<p class="warn">⚠ Attacking this region will declare war.</p>' : ''}
    ${r.owner && !mine && st === 'ally' ? '<p class="good">This region belongs to a coalition partner. Your attacks can launch from here.</p>' : ''}
    ${agents.length ? `<div class="sec" style="margin-top:14px"><h3>Free agents here</h3>${agents.map((a) => {
      const ch = Math.round(recruitChance([activeChars(G.player)[0] || a], a, G.player) * 100);
      return charCard(a, false) + `<div style="margin:-4px 0 10px 50px" class="csub">Recruit chance with one recruiter ≈ ${ch}% · ${recruitCost(a)} funds · ${avail.length ? `send: <select onchange="if(this.value){C(this.value).order={type:'recruit',target:'${a.id}'};renderAll();}"><option value="">choose…</option>${avail.map((c) => `<option value="${c.id}">${esc(c.alias)}</option>`).join('')}</select>` : ''}</div>`;
    }).join('')}</div>` : ''}
    <div class="sec" style="margin-top:14px"><h3>Your people assigned here (${assigned.length})</h3>${assigned.map((c) => `<div class="quick"><span class="nm">${esc(c.alias)}</span><span>${ORDER_LABEL[c.order.type]}</span></div>`).join('') || '<p class="muted">Nobody.</p>'}</div>
    <div class="sec"><h3>Quick assign</h3>${quick || '<p class="muted">No one is available.</p>'}</div>`;
}

// ---------------- Diplomacy ----------------
function panelDiplomacy() {
  const p = player();
  const others = aliveFactions().filter((f) => !f.isPlayer);
  const rows = others.map((f) => {
    const d = dip(G.player, f.id);
    const st = d.status;
    const relCol = d.rel > 30 ? '#22c55e' : d.rel > -20 ? '#eab308' : '#ef4444';
    let btns = '';
    if (f.id === 'void') {
      btns = `<span class="muted">The Void does not negotiate.${G.voidPact > 0 ? ` <b class="warn">Pact: ${G.voidPact} turns left</b>` : ''}</span>`;
    } else {
      btns += `<button class="small" data-act="improve" data-id="${f.id}" ${p.influence < dipCost(DIP_COST.improve) ? 'disabled' : ''}>Improve relations (${dipCost(DIP_COST.improve)}✦)</button>`;
      if (st === 'peace') btns += `<button class="small" data-act="coalition" data-id="${f.id}" ${p.influence < dipCost(DIP_COST.coalition) ? 'disabled' : ''}>Propose coalition (${dipCost(DIP_COST.coalition)}✦)</button><button class="small danger" data-act="war" data-id="${f.id}">Declare war</button>`;
      if (st === 'war') btns += `<button class="small" data-act="peace" data-id="${f.id}" ${p.influence < dipCost(DIP_COST.peace) ? 'disabled' : ''}>Offer peace (${dipCost(DIP_COST.peace)}✦)</button>`;
      if (st === 'ally') btns += `<button class="small" data-act="leave" data-id="${f.id}">Leave coalition</button><button class="small danger" data-act="war" data-id="${f.id}">Betray</button>`;
    }
    const wars = others.filter((o) => o.id !== f.id && atWar(f.id, o.id)).map((o) => o.name);
    const allies = others.filter((o) => o.id !== f.id && allied(f.id, o.id)).map((o) => o.name);
    return `<div class="fac-row">
      <div class="top"><span class="dot" style="width:12px;height:12px;border-radius:50%;background:${f.color};display:inline-block"></span><b>${esc(f.name)}</b> ${alignBadge(f.align)} <span class="st ${st}">${st.toUpperCase()}</span></div>
      <div class="csub">Regions ${regionsOf(f.id).length} · Roster ${charsOf(f.id).length} · Power ${rosterPower(f.id)} · Leader ${C(f.leader) ? esc(C(f.leader).alias) : '—'}${f.homeless ? ' · <span class="bad">in hiding</span>' : ''}</div>
      <div class="csub">Relation with you: <b style="color:${relCol}">${d.rel}</b> ${bar(d.rel + 100, 200, relCol)}</div>
      ${wars.length ? `<div class="csub">At war with: ${esc(wars.join(', '))}</div>` : ''}
      ${allies.length ? `<div class="csub">Coalition: ${esc(allies.join(', '))}</div>` : ''}
      <div class="btns">${btns}</div>
    </div>`;
  }).join('');
  const warring = others.filter((f) => f.id !== 'void');
  const opt = warring.map((f) => `<option value="${f.id}">${esc(f.name)}</option>`).join('');
  return `<div class="sec"><h3>Factions</h3>
      <p class="csub">Coalition partners can't attack each other, and your strike teams can launch from their land. Relations drift toward natural alignment over time: heroes and villains distrust each other.</p>
      ${rows}</div>
    <div class="sec"><h3>Broker peace (${dipCost(DIP_COST.broker)}✦)</h3>
      <p class="csub">End a war between two other factions. Your renown helps. Pax victory needs a world with no wars.</p>
      <div class="start-row"><select id="brA">${opt}</select> and <select id="brB">${warring.slice(1).concat(warring.slice(0, 1)).map((f) => `<option value="${f.id}">${esc(f.name)}</option>`).join('')}</select><button data-act="broker">Broker</button></div>
    </div>`;
}

// ---------------- Prisoners ----------------
function panelPrisoners() {
  const held = prisonersHeldBy(G.player);
  const mine = Object.values(G.chars).filter((c) => c.faction === G.player && c.status === 'captured');
  return `<div class="sec"><h3>Your prisoners (${held.length})</h3>
    ${held.map((c) => `${charCard(c, false)}<div class="btns" style="display:flex;gap:5px;flex-wrap:wrap;margin:-4px 0 12px 50px">
      <span class="csub" style="width:100%">Belongs to ${esc(fname(c.faction))} · held ${G.turn - c.capturedTurn} turns</span>
      <button class="small" data-act="release" data-id="${c.id}">Release (+renown)</button>
      ${c.faction && F(c.faction) && F(c.faction).alive ? `<button class="small" data-act="ransom" data-id="${c.id}">Ransom (${c.tier * 45}💰)</button>` : ''}
      <button class="small" data-act="convert" data-id="${c.id}">Recruit (${Math.round(prisonerRecruitChance(c) * 100)}%)</button>
      <button class="small danger" data-act="execute" data-id="${c.id}">Execute</button></div>`).join('') || '<p class="muted">Your cells are empty. Defeated enemies are sometimes taken prisoner.</p>'}
  </div>
  <div class="sec"><h3>Your people in enemy hands (${mine.length})</h3>
    ${mine.map((c) => `${charCard(c, false)}<div style="margin:-4px 0 12px 50px"><button class="small" data-act="payransom" data-id="${c.id}">Pay ransom (${c.tier * 50}💰)</button> <span class="csub">or capture any of ${esc(fname(c.captor))}'s regions to free them.</span></div>`).join('') || '<p class="muted">None.</p>'}
  </div>`;
}

// ---------------- Chronicle ----------------
function panelLog() {
  const entries = G.log.filter((e) => !UI.mineOnly || e.mine || e.kind === 'story' || e.kind === 'war' || e.kind === 'peace').slice().reverse().slice(0, 250);
  let lastTurn = null;
  return `<label class="csub"><input type="checkbox" id="mineOnly" ${UI.mineOnly ? 'checked' : ''}> Only events that involve me, plus world news</label>
    <div class="log">${entries.map((e) => { const h = e.turn !== lastTurn ? `<h4 style="margin:10px 0 2px;color:#94a3b8">Turn ${e.turn}</h4>` : ''; lastTurn = e.turn; return h + `<div class="${e.kind}">${esc(e.text)}</div>`; }).join('')}</div>`;
}

// ---------------- Goals ----------------
function panelGoals() {
  const vp = victoryProgress();
  const next = STORY_SCHEDULE.filter((s) => s.turn >= G.turn && !G.flags['story_' + s.id]);
  const pb = (have, need, col) => bar(have, need, col);
  return `<div class="sec"><h3>Paths to victory</h3>
    <div class="goal ${G.over && G.over.type === 'pax' ? 'done' : ''}"><b>🕊 Pax: Keep the Peace</b>
      <div class="csub">Defeat the Hollow Host (take the Throne of the Void), then hold a world with <b>no wars</b> and average stability ≥ 60 for 5 turns. Any faction can win this way, villains included.</div>
      <div class="csub">Void defeated: ${vp.pax.voidDown ? '<span class="good">yes</span>' : '<span class="bad">no</span>'} · Wars active: ${vp.pax.wars ? '<span class="bad">yes</span>' : '<span class="good">none</span>'} · Avg stability: ${vp.pax.stab} · Peace streak: ${vp.pax.streak}/5</div>
      ${pb(vp.pax.streak, 5, '#22d3ee')}</div>
    <div class="goal ${G.over && G.over.type === 'domination' ? 'done' : ''}"><b>🌍 Domination: Rule the World</b>
      <div class="csub">Control all ${vp.domination.need} Earth regions yourself.</div>
      <div class="csub">${vp.domination.have}/${vp.domination.need}</div>${pb(vp.domination.have, vp.domination.need, '#f97316')}</div>
    <div class="goal ${G.over && G.over.type === 'universe' ? 'done' : ''}"><b>🌌 Universal Conquest</b>
      <div class="csub">Control every region on Earth and beyond, including the Throne of the Void.</div>
      <div class="csub">${vp.universe.have}/${vp.universe.need}${vp.universe.allOpen ? '' : ' (not all realms are open yet)'}</div>${pb(vp.universe.have, vp.universe.need, '#a855f7')}</div>
  </div>
  <div class="sec"><h3>Ways to lose</h3>
    <p class="csub">• Lose every territory: you go into hiding and rebuild. Your strike teams can hit any Earth region from hiding. If everyone dies, a successor takes up the mantle.<br>
    • The Hollow Host takes 8 Earth regions: <b>Hollow Dawn</b>.<br>
    • Another faction takes 10 Earth regions: <b>Conquered</b>.<br>
    You can keep fighting after either defeat as the resistance.</p>
    <div class="kv"><b>Falls</b><span>${G.falls}</span><b>Enemies killed</b><span>${G.stats.kills}</span><b>Your dead</b><span>${G.stats.deaths}</span><b>Regions conquered</b><span>${G.stats.conquered}</span><b>Score</b><span>${score()}</span></div>
  </div>
  <div class="sec"><h3>Coming up</h3>${next.length ? next.map((s) => `<div class="csub">Turn ${s.turn}: ${G.turn >= s.turn - 1 ? EVENTS[s.id].title : '???'}</div>`).join('') : '<p class="csub">The story is in your hands now.</p>'}</div>`;
}

// ---------------- Modals ----------------
function openModal(html) { $('#modalbox').innerHTML = html; $('#modal').classList.remove('hidden'); $('#modalbox').scrollTop = 0; }
function closeModal() { $('#modal').classList.add('hidden'); }

// In-page confirmation (browser confirm() dialogs are blocked in some embeds)
function askConfirm(text, yesLabel, onYes) {
  UI.onConfirm = onYes;
  openModal(`<h2>Are you sure?</h2><div class="body">${esc(text)}</div>
    <div class="start-row"><button class="primary" data-act="confirmyes">${esc(yesLabel)}</button><button data-act="closemodal">Cancel</button></div>`);
}

function showNextModal() {
  if (UI.showReport) {
    const items = G.report.slice();
    openModal(`<div class="art">📰</div><h2>Turn ${G.turn - 1} report</h2>
      <div class="body log">${items.length ? items.map((e) => `<div class="${e.kind}">${esc(e.text)}</div>`).join('') : '<div class="muted">A quiet turn for you. See the Chronicle for world news.</div>'}</div>
      <button class="primary" data-act="closereport">Continue</button>`);
    return;
  }
  if (G.pending.length) {
    const ev = G.pending[0];
    const def = EVENTS[ev.id];
    openModal(`<div class="art">${def.art || '📖'}</div><h2>${def.title}</h2><div class="body">${def.text(ev).replace(/\n/g, '<br>')}</div>
      ${def.choices(ev).map((c, i) => `<button class="choice" data-act="choice" data-id="${i}"><b>${c.label}</b>${c.desc ? `<small>${c.desc}</small>` : ''}</button>`).join('')}`);
    return;
  }
  if (G.over && !G.over.shown) {
    const o = G.over;
    const T = {
      pax: ['🕊', 'Pax Aeterna', 'The guns go quiet. The Void is sealed, the factions lay down their arms, and for the first time since the Ember fell, children grow up without fear. History will remember who made the peace.'],
      domination: ['🌍', 'Master of Earth', `Every flag on Earth bears the sign of ${player().name}. Some call it tyranny; others call it order. Nobody calls it a fight anymore.<br><br>Beyond the Moon, the cosmos still waits, if you want more.`],
      universe: ['🌌', 'Sovereign of All Things', `From Meridian City to the Throne of the Void, everything bends the knee to ${player().name}. There is nothing left to conquer.`],
      hollowdawn: ['🕳', 'Hollow Dawn', "The Hollow Host has swallowed most of Earth. The cities go dark one by one. But you're still breathing, and so is the resistance."],
      conquered: ['⛓', 'Conquered', `${fname(o.by)} now rules most of Earth. Your side lost the war for the world. That doesn't mean you have to stop fighting it.`],
    }[o.type];
    openModal(`<div class="art">${T[0]}</div><h2>${o.win ? 'VICTORY: ' : 'DEFEAT: '}${T[1]}</h2><div class="body">${T[2]}<br><br>Turn ${o.turn} · Score <b>${score()}</b> · Falls ${G.falls}</div>
      <button class="choice" data-act="continue"><b>${o.win ? 'Keep playing' : 'Fight on as the resistance'}</b></button>
      <button class="choice" data-act="newgame"><b>New campaign</b></button>`);
  }
}

function showHelp() {
  openModal(`<h2>How to play</h2><div class="body" style="font-size:13.5px">
  <p><b>Each turn</b>, give every member of your roster an order, then press <b>End Turn</b>. All factions act at the same time.</p>
  <ul>
    <li><b>⚔ Attack</b> a region next to yours (or one bordering a coalition partner's). <b>Flyers</b> can reach any Earth region. Beat the garrison and any defenders to take it.</li>
    <li><b>🛡 Defend / 🔦 Patrol</b> your regions. Patrols raise stability and catch enemy schemers.</li>
    <li><b>🕸 Scheme</b>: covert ops that earn influence, lower stability and steal funds.</li>
    <li><b>🤝 Recruit</b> free agents (★ on the map). Heroes prefer renown, villains prefer infamy, and antiheroes like any reputation.</li>
    <li><b>🏋 Train</b> for XP. Each level gives +10% power. <b>🛏 Rest</b> heals injuries faster.</li>
  </ul>
  <p><b>Tiers and death.</b> Street (★), Powered, and Elite characters can be <b>killed permanently</b> when they lose a battle. Street-level fighters die most often, Elites rarely. <b>Cosmic</b>-tier beings cannot die: they're banished for a few turns. Merciless enemies kill more often, and enemies with a Code spare more lives. Losers may also be <b>captured</b>.</p>
  <p><b>Loyalty.</b> Heroes leave if your infamy outgrows your renown. Villains get bored if you're too nice. Everyone leaves if you can't pay upkeep. Loyalty below 25 means they may walk out.</p>
  <p><b>Stability.</b> Low stability cuts income, and below 15 a region may revolt and throw you out.</p>
  <p><b>Diplomacy.</b> Spend influence ✦ to improve relations, form coalitions, make peace or broker peace between other factions.</p>
  <p><b>Story.</b> The Accord's collapse is only the beginning. Around turn 12, something arrives from beyond the Moon.</p>
  <p><b>Victory:</b> Pax (peace), Domination (all of Earth) or Universal Conquest (everything). If you lose everything, you go into hiding and <b>rebuild</b>.</p>
  </div><button class="primary" data-act="closemodal">Got it</button>`);
}

// boot
renderStart();
