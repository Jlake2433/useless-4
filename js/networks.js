// ============================================================
//  ASCENDANT — hostile organizations
//  Each organization is a chain of links: investigations, raids,
//  lieutenants, and finally its leader. Solving a link reveals the
//  next. Let one expire and you lose ground while they grow.
// ============================================================

const NETWORKS = [
  {
    id: 'dolores', name: 'The Dolores Family', tier: 'Domestic', phase: 1, map: 'us', boss: 'dolores', bossPower: 110,
    front: 'A Gulf Coast crime family that runs drugs, guns and people under a philanthropist\'s smile.',
    steps: [
      { k: 'intel', title: 'Wiretap the family\'s phones in {city}', t: [18, 30], label: 'Wiretaps' },
      { k: 'crime', title: 'Raid a Dolores stash house in {city}', t: [35, 55], label: 'Stash houses' },
      { lt: 'sawtooth', title: 'Sawtooth, the family\'s enforcer, is loose in {city}', label: 'Enforcer' },
      { k: 'intel', title: 'Follow the family\'s money through a {city} charity', t: [40, 60], label: 'The money' },
      { boss: true, title: 'Take down Mama Dolores at her estate outside {city}', label: 'Mama Dolores' },
    ],
    reward: { funds: 40, approval: 6, influence: 10 },
  },
  {
    id: 'ledger', name: 'The Ledger Syndicate', tier: 'Domestic', phase: 2, map: 'us', boss: 'pinstripe', bossPower: 320,
    front: 'Someone is organizing the street crews of America like a business. Every debt is written down, and every debt is collected.',
    steps: [
      { k: 'intel', title: 'Follow the money: a {city} laundromat that never does laundry', t: [30, 50], label: 'Laundering' },
      { lt: 'hexkey', title: 'Hexkey is wiping the syndicate\'s books from inside {city}\'s traffic grid', label: 'The hacker' },
      { k: 'crime', title: 'Raid the syndicate\'s gun pipeline in {city}', t: [70, 110], label: 'Gun pipeline' },
      { lt: 'grudge', title: 'Grudge, the Collector, is breaking legs in {city}', label: 'The Collector' },
      { boss: true, title: 'Pinstripe\'s penthouse office in {city}', label: 'Pinstripe' },
    ],
    reward: { funds: 70, approval: 8, influence: 15 },
  },
  {
    id: 'church', name: 'The Church of the Unknown', tier: 'Global', phase: 4, map: 'world', boss: 'kessel', bossPower: 1100,
    front: 'A fast-growing cult that preaches a power above God. Its temples are funded, its fighters trained, and its prayers go somewhere.',
    steps: [
      { k: 'intel', title: 'Track Church recruiters radicalizing Offshoots in {city}', t: [180, 260], label: 'Recruiters' },
      { k: 'crime', title: 'Raid a Church temple-arsenal near {city}', t: [300, 420], label: 'Arsenal' },
      { lt: 'serpentine', title: 'Serpentine, the Baron\'s assassin, is hunting witnesses in {city}', label: 'The assassin' },
      { lt: 'cartographer', title: 'The Cartographer is folding {city} to hide the First Sanctuary', label: 'The mapmaker' },
      { boss: true, title: 'Baron Kessel\'s First Sanctuary, {city}', label: 'Baron Kessel' },
    ],
    reward: { funds: 120, approval: 10, influence: 30, rp: 120 },
  },
  {
    id: 'overwatch', name: 'The Overwatch Directive', tier: 'National', phase: 5, map: 'us', boss: 'wardenprime', bossPower: 2600,
    front: 'Hidden code inside the government\'s Warden Engines. Something is coordinating them, and it has a list of every superhuman in America.',
    steps: [
      { k: 'intel', title: 'Trace the hidden instructions inside a Warden depot in {city}', t: [300, 450], label: 'The code' },
      { k: 'crime', title: 'A Warden squad has gone off-grid in {city}', t: [500, 800], label: 'Rogue squad' },
      { lt: 'lazarus', title: 'The Lazarus Engine is rebuilding itself from a {city} scrapyard', label: 'Lazarus Engine' },
      { boss: true, title: 'Warden Prime\'s core, buried under {city}', label: 'Warden Prime' },
    ],
    reward: { funds: 160, approval: 10, influence: 30, rp: 200 },
  },
  {
    id: 'weeping', name: 'The Weeping Host', tier: 'Galactic', phase: 6, map: 'space', boss: 'cryinglady', bossPower: 9000,
    front: 'The Crying Lady drifts toward Earth, and her tears walk ahead of her. Mortal force cannot touch her. Only beings born of Divine Sweat can.',
    steps: [
      { k: 'intel', title: 'Map the grief-currents spreading out of {node}', t: [700, 1100], label: 'Grief-currents' },
      { lt: 'tearborn', title: 'The Tearborn are walking out of {node}', label: 'The Tearborn' },
      { lt: 'ichor', title: 'Ichor, born of Rage\'s blood, is rampaging near {city}', label: 'Ichor' },
      { boss: true, title: 'Drive the Crying Lady back from Earth Orbit', label: 'The Crying Lady' },
    ],
    reward: { funds: 220, approval: 15, influence: 40, rp: 300 },
  },
  {
    id: 'warhost', name: 'Faith\'s War-Host', tier: 'Galactic', phase: 7, map: 'space', boss: 'faith', bossPower: 7000,
    front: 'Faith, the First Drip, is free and gathering an army of belief. Every unanswered battle makes him stronger.',
    steps: [
      { k: 'intel', title: 'Find where Faith\'s war-host is massing in {node}', t: [1500, 2200], label: 'The host' },
      { lt: 'cleaved', title: 'The Cleaved Knight marches on {city}', label: 'The Cleaved Knight' },
      { k: 'crime', title: 'Shatter Faith\'s belief-engines in {node}', t: [3000, 4500], label: 'Belief-engines' },
      { boss: true, title: 'Face Faith in {node}', label: 'Faith' },
    ],
    reward: { funds: 300, approval: 20, influence: 60, rp: 500 },
  },
];
const netDef = (id) => NETWORKS.find((n) => n.id === id);
const NETWORK_VILLAINS = NETWORKS.flatMap((n) => [n.boss, ...n.steps.filter((s) => s.lt).map((s) => s.lt)]);
const isTrailControlled = (vid) => NETWORK_VILLAINS.includes(vid);

function netState(id) { G.nets = G.nets || {}; return G.nets[id]; }

function networkTick() {
  G.nets = G.nets || {};
  NETWORKS.forEach((n) => {
    let t = G.nets[n.id];
    if (!t && G.phase >= n.phase) {
      t = G.nets[n.id] = { step: 0, done: false, resume: G.turn, heat: 0, cold: 0, found: G.turn };
      if (G.villains[n.boss]) G.villains[n.boss].power = n.bossPower;
      log(`🕸 New organization detected: ${n.name} (${n.tier}). ${n.front} Its first link is on the bulletin board.`, 'story');
      spawnNetStep(n.id);
      return;
    }
    if (!t || t.done) return;
    if (t.resume && G.turn >= t.resume && !G.incidents.some((i) => i.net === n.id)) spawnNetStep(n.id);
    // Unchecked organizations grow and cause trouble
    t.heat = (t.heat || 0) + 1;
    if (t.heat >= 6 && rnd() < 0.35 && n.map !== 'space') { t.heat = 0; netRacket(n); }
  });
}

function netRacket(n) {
  const map = n.map === 'world' && G.phase < 4 ? 'us' : n.map;
  const region = pickRegion(map);
  const base = { Domestic: [30, 70], National: [300, 600], Global: [200, 450], Galactic: [900, 1800] }[n.tier];
  G.incidents.push({ id: nid('i'), kind: 'crime', map, region, title: `${n.name} operation in ${cityOf(map, region)}`, threat: Math.round(rint(base[0], base[1]) * (G.phase >= 3 && n.tier === 'Domestic' ? 2 : 1)), deadline: 3, spawned: G.turn, racket: n.id });
}

function spawnNetStep(id) {
  const n = netDef(id), t = G.nets[id];
  const s = n.steps[t.step];
  t.resume = null;
  let map = n.map;
  if (s.lt) map = villainDef(s.lt).map;
  if (map === 'world' && G.phase < 4) map = 'us';
  if (map === 'space' && !(G.fac.hangar >= 3 && has('orbital')) && !heroes().some((h) => h.type === 'galactic')) map = 'world';
  const region = s.boss && n.boss === 'cryinglady' && map === 'space' ? 'orbit' : pickRegion(map);
  const city = map === 'space' ? placeName(map, region) : cityOf(map, region);
  const inc = {
    id: nid('i'), map, region, net: id, step: t.step, spawned: G.turn, reality: false,
    title: s.title.replace('{city}', city).replace('{node}', placeName(map, region)),
    deadline: s.boss ? 5 : s.k === 'intel' ? (has('deepcover') ? 5 : 4) : 4,
  };
  if (s.boss) { inc.kind = 'villain'; inc.villain = n.boss; inc.threat = G.villains[n.boss].power; inc.boss = true; G.villains[n.boss].status = 'active'; inc.reality = !!(villainDef(n.boss) || {}).reality; }
  else if (s.lt) { inc.kind = 'villain'; inc.villain = s.lt; inc.threat = G.villains[s.lt].power; G.villains[s.lt].status = 'active'; }
  else { inc.kind = s.k; inc.threat = rint(s.t[0], s.t[1]); }
  G.incidents.push(inc);
  return inc;
}

function netAdvance(inc) {
  const n = netDef(inc.net), t = G.nets[inc.net];
  const s = n.steps[inc.step];
  t.heat = 0;
  if (s.boss) {
    t.done = true; t.doneTurn = G.turn;
    const r = n.reward;
    G.org.funds += r.funds || 0; G.org.approval = clamp(G.org.approval + (r.approval || 0), 0, 100); G.org.influence += r.influence || 0; G.org.rp += r.rp || 0;
    if (n.id === 'warhost') G.flags.faithFallen = true;
    log(`🏆 ${n.name} has been dismantled. +$${r.funds}M, +${r.approval} approval, +${r.influence} influence${r.rp ? `, +${r.rp} research` : ''}.`, 'good');
    return ` ${n.name} is finished.`;
  }
  t.step = inc.step + 1;
  t.resume = G.turn + 1;
  G.org.intel += 1;
  return ` 🕸 ${n.name}: link exposed. Next: ${n.steps[t.step].label}.`;
}

function netCold(inc) {
  const n = netDef(inc.net), t = G.nets[inc.net];
  t.step = Math.max(0, inc.step - 1);
  t.resume = G.turn + 2; t.cold = (t.cold || 0) + 1;
  const b = G.villains[n.boss]; b.power = Math.round(b.power * 1.1);
  if (inc.villain && G.villains[inc.villain] && inc.villain !== n.boss) G.villains[inc.villain].status = 'dormant';
  G.org.approval = clamp(G.org.approval - 2, 0, 100);
  return `🥶 ${n.name} slipped away: "${inc.title}" went unanswered. You've lost a link, and their leader grew stronger (power ${b.power}).`;
}

// For the Organizations tab
function netNodes(id) {
  const n = netDef(id), t = G.nets && G.nets[id];
  return n.steps.map((s, i) => {
    let status = 'hidden';
    if (t) status = t.done || i < t.step ? 'down' : i === t.step ? 'active' : 'hidden';
    const v = s.lt ? villainDef(s.lt) : s.boss ? villainDef(n.boss) : null;
    return { i, label: status === 'hidden' ? '???' : s.label, kind: s.boss ? 'boss' : s.lt ? 'lt' : s.k, status, villain: s.lt || (s.boss ? n.boss : null), v };
  });
}
