// ============================================================
//  ASCENDANT — main-menu catalog of everything in the game:
//  named heroes, villains, organizations, rival institutions,
//  and the generated archetypes (specialties and power sets).
// ============================================================

// Named heroes and where they come from
const CATALOG_HEROES = [
  { id: 'c_reyes', type: 'agent', spec: 'operator', alias: 'Major Dana Reyes', name: 'Field Commander', power: 30, traits: ['Leader', 'Tactician'], bio: 'Twenty years in special operations. Asked for this job.', appears: 'Starting team' },
  { id: 'c_cole', type: 'agent', spec: 'marksman', alias: 'Agent Marcus Cole', name: 'Marksman', power: 22, traits: ['Marksman'], bio: 'Former FBI hostage rescue. Never misses.', appears: 'Starting team' },
  { id: 'c_okafor', type: 'agent', spec: 'negotiator', alias: 'Agent Aisha Okafor', name: 'Negotiator', power: 18, traits: ['Charismatic'], bio: 'Can talk a gunman out of a bank, or a genius into a job.', appears: 'Starting team' },
  { id: 'c_brooks', type: 'agent', spec: 'breacher', alias: 'Agent Tom Brooks', name: 'Breacher', power: 22, traits: ['Tank'], bio: 'Ex-Marine. First through every door.', appears: 'Starting team' },
  { id: 'c_park', type: 'agent', spec: 'analyst', alias: 'Agent Mei Park', name: 'Analyst', power: 18, traits: ['Tactician'], bio: 'Sees the pattern before anyone else.', appears: 'Starting team' },
  { id: 'c_novak', type: 'agent', spec: 'infiltrator', alias: 'Agent Ray Novak', name: 'Infiltrator', power: 18, traits: ['Ghost'], bio: 'Gets in, gets out, never gets seen.', appears: 'Starting team' },
  { id: 'c_bulwark', type: 'soldier', spec: 'commando', alias: 'Bulwark', name: 'Maj. Jack Halloran', power: 70, traits: ['Tank', 'Leader'], bio: 'The first super soldier. Still the best.', appears: 'Joins when the Super Soldier Serum is researched' },
  { id: 'c_vroom', type: 'abnormal', special: 'vroom', alias: 'Vroom', name: 'Earth-born speedster', power: 230, traits: ['Speedster', 'Leader'], stats: [1.15, 0.9, 1.3], bio: 'The fastest man alive. Never takes his headphones off.', appears: 'Recruit lead at clearance level 3' },
  { id: 'c_veyron', type: 'abnormal', special: 'veyron', alias: 'Veyron', name: 'The Centaur', power: 520, traits: ['Leader', 'Tank'], stats: [1.35, 0.9, 0.8], bio: 'A centaur warrior with a spear and a weathered cloak.', appears: 'Recruit lead at clearance level 4' },
  ...GALACTIC_HEROES.map((g) => ({ id: 'c_' + g.id, type: 'galactic', spec: 'prime', special: g.id, alias: g.alias, name: g.name, power: g.power, traits: g.traits, bio: g.bio, appears: 'Recruit lead at clearance level 6' })),
  { id: 'c_viking', type: 'galactic', spec: 'prime', special: 'viking', alias: 'Stormbringer', name: 'The First Viking', power: 4500, traits: ['Tank', 'Blaster', 'Immortal'], bio: 'The only survivor of the Four Guardians.', appears: 'Break the seal of the Sealed Realm (needs Realm Gates)' },
  { id: 'c_pacifier', type: 'construct', spec: 'construct', special: 'pacifier', alias: 'The Pacifier', name: "Faith's counterweight, rebuilt", power: 1500, traits: ['Tank', 'Tactician'], bio: 'Built to stop Rage from reaching his peak.', appears: 'Research The Pacifier Schematics' },
  { id: 'c_warden', type: 'construct', spec: 'construct', alias: 'Warden Units', name: 'Warden Engine', power: 260, traits: ['Tank'], bio: 'Thirty feet of anti-superhuman hardware. Mostly obedient.', appears: 'Take control of the Warden program (clearance level 5 decision)' },
];

const CAT_TABS = [['heroes', 'Heroes'], ['villains', 'Villains'], ['orgs', 'Organizations'], ['rivals', 'Rival institutions'], ['types', 'Specialties & powers']];

function catHeroCard(c) {
  const open = UI.catOpen === c.id;
  const stats = c.stats || (SPECS[c.spec] && SPECS[c.spec].stats) || [1, 1, 1];
  const P = PROFILES[c.special] || PROFILES[{ Bulwark: 'bulwark' }[c.alias]];
  const pic = heroPicture({ ...c, status: 'ok', level: 1, injury: 0, gear: {} }, 150);
  return `<div class="catcard ${open ? 'open' : ''}" data-act="catopen" data-id="${c.id}">
    <div class="catfig">${pic}</div>
    <div class="catbody">
      <div class="row" style="gap:6px"><b class="catname">${esc(c.alias)}</b>${tierBadge(c.power)}</div>
      <div class="sub">${esc(c.name)} · ${HERO_TYPES[c.type].icon} ${esc(SPECS[c.spec] ? SPECS[c.spec].label : HERO_TYPES[c.type].label)} · power ${c.power}</div>
      <div class="sub num">Combat ${Math.round(c.power * stats[0])} · Intel ${Math.round(c.power * stats[1])} · Stealth ${Math.round(c.power * stats[2])}</div>
      ${chips(c.traits)}
      <div class="catappear">📍 ${esc(c.appears)}</div>
      ${open ? `<p class="catbio">${esc(c.bio)}</p>${P ? `<div class="abil">${P.abilities.map(([a, d]) => `<div><b>${esc(a)}</b><span>${esc(d)}</span></div>`).join('')}</div>` : ''}` : ''}
    </div>
  </div>`;
}

function villainOrg(vid) { return NETWORKS.find((n) => n.boss === vid || n.steps.some((s) => s.lt === vid)); }
function catVillainCard(v) {
  const open = UI.catOpen === v.id;
  const net = villainOrg(v.id);
  const artKey = (FIGHT_ART[v.id] && hasArt(FIGHT_ART[v.id])) ? FIGHT_ART[v.id] : hasArt(v.id) ? v.id : null;
  const pic = artKey ? `<img class="figart" src="${ART[artKey]}" alt="" style="height:150px;width:93px">` : figure({ id: v.id, alias: v.alias, type: 'abnormal', powerName: v.bio, status: 'ok' }, 150);
  const power = net && net.boss === v.id ? net.bossPower : v.power;
  const where = net ? `${net.boss === v.id ? 'Leader' : 'Lieutenant'} of ${net.name} (clearance level ${net.phase})` : v.id === 'cataclysm' ? 'The final threat' : `Appears at random from clearance level ${v.phase}`;
  const P = PROFILES[v.id];
  return `<div class="catcard ${open ? 'open' : ''}" data-act="catopen" data-id="${v.id}">
    <div class="catfig villain">${pic}</div>
    <div class="catbody">
      <div class="row" style="gap:6px"><b class="catname">${esc(v.alias)}</b>${tierBadge(power)}</div>
      <div class="sub">☠ Villain · power ${power} · ${v.map === 'us' ? 'United States' : v.map === 'world' ? 'Worldwide' : 'The Realms'}</div>
      <div class="catappear">📍 ${esc(where)}</div>
      ${open ? `<p class="catbio">${esc(v.bio)}</p>${P ? `<div class="abil">${P.abilities.map(([a, d]) => `<div><b>${esc(a)}</b><span>${esc(d)}</span></div>`).join('')}</div>` : ''}` : ''}
    </div>
  </div>`;
}

function catOrgCard(n) {
  const icon = { intel: '🕵', crime: '🚨', lt: '💀', boss: '👑' };
  return `<div class="card orgnet">
    <div class="row"><b style="font-family:var(--f-display);font-size:18px">${esc(n.name)}</b><span class="tierpill">${n.tier}</span><span class="sub">Clearance level ${n.phase} · ${n.steps.length} links · leader power ${n.bossPower}</span></div>
    <p class="sub" style="margin:4px 0 10px">${esc(n.front)}</p>
    <div class="chain">${n.steps.map((s) => { const kind = s.boss ? 'boss' : s.lt ? 'lt' : s.k; const name = s.boss ? villainDef(n.boss).alias : s.lt ? villainDef(s.lt).alias : s.label; return `<div class="cnode down ${kind}"><div class="cdot">${icon[kind] || '🕵'}</div><div class="clabel">${esc(name)}</div><div class="sub" style="font-size:10px">${s.boss ? 'Leader' : s.lt ? 'Lieutenant' : s.k === 'intel' ? 'Investigation' : 'Raid'}</div></div>`; }).join('<div class="clink"></div>')}</div>
    <div class="sub" style="margin-top:8px">Reward for dismantling: $${n.reward.funds}M, +${n.reward.approval} approval, +${n.reward.influence} influence${n.reward.rp ? `, +${n.reward.rp} research` : ''}</div>
  </div>`;
}

function catRivalCard(o) {
  return `<div class="card orgcard">
    <div class="top"><span class="sw" style="background:${o.color}"></span><b style="font-family:var(--f-display);font-size:17px">${esc(o.name)}</b><span class="sub">${WORLD_REGIONS[o.home].name} · ${o.style}</span></div>
    <div class="sub">${esc(o.pitch)}</div>
    <div class="kv" style="margin-top:6px"><b>Leader</b><span>${esc(o.leader)}</span><b>Starting power</b><span class="num">${o.power}</span><b>Heroes</b><span>${o.heroes.map(([n, p]) => `${esc(n)} <span class="num sub">(${p})</span>`).join(', ')}</span></div>
  </div>`;
}

function catTypes() {
  const specRow = (k) => { const s = SPECS[k]; return `<div class="card res"><div><b>${esc(s.label)}</b> ${s.trait ? `<span class="chip">${s.trait}</span>` : ''}<div class="sub">${esc(s.desc)}</div></div><div class="num sub">C ${s.stats[0]} · I ${s.stats[1]} · S ${s.stats[2]}</div></div>`; };
  const pow = ABNORMAL_POWERS.map((p) => `<div class="card res"><div><b>${esc(p.power[0].toUpperCase() + p.power.slice(1))}</b> <span class="chip">${p.trait}</span>${p.rare ? ' <span class="gtag">RARE</span>' : ''}<div class="sub">Names: ${esc(p.names.join(', '))}</div></div><div class="num sub">C ${p.stats[0]} · I ${p.stats[1]} · S ${p.stats[2]}</div></div>`).join('');
  return `<div class="sec"><h3>Agent specialties · ${AGENT_SPECS.length}</h3><p class="sub">Every hired or recruited agent rolls one of these, plus a generated career backstory.</p>${AGENT_SPECS.map(specRow).join('')}</div>
    <div class="sec"><h3>Super soldier types · ${new Set(SOLDIER_SPECS).size}</h3>${[...new Set(SOLDIER_SPECS)].map(specRow).join('')}</div>
    <div class="sec"><h3>Offshoot power sets · ${ABNORMAL_POWERS.length}</h3><p class="sub">Offshoots found by the Beacon Array roll one of these. Stats are multipliers on their power.</p>${pow}</div>
    <div class="sec"><h3>Gear · ${Object.keys(GEAR).length}</h3>${Object.values(GEAR).map((g) => `<div class="card res"><div><b>${esc(g.name)}</b> <span class="sub">${g.slot}</span><div class="sub">${gearDesc(g)}</div></div><div class="num sub">$${g.cost}M</div></div>`).join('')}</div>`;
}

function renderCatalog() {
  const tab = UI.cat || 'heroes';
  const villains = VILLAINS.concat([CATACLYSM]);
  const counts = { heroes: CATALOG_HEROES.length, villains: villains.length, orgs: NETWORKS.length, rivals: ORGS.length, types: AGENT_SPECS.length + new Set(SOLDIER_SPECS).size + ABNORMAL_POWERS.length };
  let body = '';
  if (tab === 'heroes') body = `<p class="sub">Named heroes you can field. Hundreds more are generated each game from the specialties and power sets. Click a card for details.</p><div class="catgrid">${CATALOG_HEROES.map(catHeroCard).join('')}</div>`;
  if (tab === 'villains') {
    const groups = [['Organization leaders', villains.filter((v) => NETWORKS.some((n) => n.boss === v.id))], ['Lieutenants', villains.filter((v) => NETWORKS.some((n) => n.steps.some((s) => s.lt === v.id)))], ['Independent villains', villains.filter((v) => !villainOrg(v.id))]];
    body = groups.map(([t, list]) => `<div class="sec"><h3>${t} · ${list.length}</h3><div class="catgrid">${list.map(catVillainCard).join('')}</div></div>`).join('');
  }
  if (tab === 'orgs') body = `<p class="sub">Hostile organizations you expose link by link during a campaign.</p>${NETWORKS.map(catOrgCard).join('')}`;
  if (tab === 'rivals') body = `<p class="sub">Institutions you compete with, ally with or fight from clearance level 4.</p>${ORGS.map(catRivalCard).join('')}`;
  if (tab === 'types') body = catTypes();
  $('#start').innerHTML = `<div class="start-inner" style="max-width:1100px">
    <div class="row"><button data-act="catclose">← Main menu</button><h1 style="font-size:32px;margin:0">Characters & Organizations</h1></div>
    <div class="catsummary">${CAT_TABS.map(([id, l]) => `<button class="catstat ${tab === id ? 'on' : ''}" data-act="catalog" data-id="${id}"><b class="num">${counts[id]}</b><span>${l}</span></button>`).join('')}</div>
    <div>${body}</div>
  </div>`;
  window.scrollTo(0, 0);
}
