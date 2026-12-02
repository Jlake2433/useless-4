// ============================================================
//  ASCENDANT — game engine (state, rules, turn resolution)
// ============================================================

let G = null;

const rnd = () => Math.random();
const rint = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const rfloat = (a, b) => a + Math.random() * (b - a);
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const wpick = (items, wf) => { const ws = items.map(wf); let t = ws.reduce((a, b) => a + b, 0) * rnd(); for (let i = 0; i < items.length; i++) { t -= ws[i]; if (t <= 0) return items[i]; } return items[items.length - 1]; };
const has = (r) => G.research.done.includes(r);
const nid = (p) => p + (G.nextId++);

function log(text, kind = 'info', mine = true) {
  const e = { turn: G.turn, text, kind };
  G.log.push(e); if (G.log.length > 500) G.log.shift();
  if (mine) G.report.push(e);
}

// ---------------- Dates ----------------
function dateLabel(turn = G.turn) {
  const d = new Date(2027, 0, 4 + (turn - 1) * 7);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

// ---------------- New game ----------------
function newGame(orgName) {
  G = {
    v: 4, turn: 1, phase: 1, phaseStart: { 1: 1 }, armory: {}, nets: {},
    org: { name: orgName || 'The Vanguard Initiative', funds: 45, approval: 55, oversight: 60, influence: 5, intel: 2, rp: 0 },
    fac: { command: 1, training: 0, rnd: 1, medical: 0, beacon: 0, containment: 0, hangar: 0, quarters: 0 },
    building: [], research: { done: [], cur: null, prog: 0 },
    heroes: {}, incidents: [], leads: [], prisoners: [], villains: {}, soldierQueue: [],
    us: {}, world: {}, orgs: {}, offices: [], council: null,
    flags: {}, pending: [], log: [], report: [], nextId: 1, over: null, devourerETA: null,
    faith: { base: 7000, mult: 1, defeats: 0, wins: 0 }, codex: ['mortals'], relics: [], hopeCd: 0, mercyErasures: 0,
    stats: { solved: 0, failed: 0, deaths: 0, recruited: 0, captured: 0, shutdowns: 0 },
  };
  Object.keys(US_REGIONS).forEach((r) => (G.us[r] = { crime: rint(30, 55) }));
  G.us.capital.crime = 30;
  Object.keys(WORLD_REGIONS).forEach((r) => (G.world[r] = { inf: {} }));
  ORGS.forEach((o) => {
    G.orgs[o.id] = { id: o.id, discovered: false, power: o.power, growth: o.growth, attitude: { crown: 20, zarya: -10, tianmen: 0, okoro: 15, helix: 5 }[o.id], status: 'neutral', loyalty: 0, demand: null, champCd: 0, heroes: o.heroes.map((h) => h.slice()), lastDemand: 0, lobby: null };
  });
  VILLAINS.forEach((v) => (G.villains[v.id] = { status: 'dormant', power: v.power, returnTurn: 0, escapes: 0 }));

  // starting roster
  addHero({ type: 'agent', spec: 'operator', alias: 'Major Dana Reyes', name: 'Field Commander', power: 30, traits: ['Tactician'], bio: 'Twenty years in special operations. Asked for this job.' });
  addHero({ type: 'agent', spec: 'marksman', alias: 'Agent Marcus Cole', name: 'Marksman', power: 22, traits: [], bio: 'Former FBI hostage rescue. Never misses.' });
  addHero({ type: 'agent', spec: 'negotiator', alias: 'Agent Aisha Okafor', name: 'Negotiator', power: 18, traits: [], bio: 'Can talk a gunman out of a bank, or a genius into a job.' });
  addHero({ type: 'agent', spec: 'breacher', alias: 'Agent Tom Brooks', name: 'Breacher', power: 22, traits: [], bio: 'Ex-Marine. First through every door.' });
  addHero({ type: 'agent', spec: 'analyst', alias: 'Agent Mei Park', name: 'Analyst', power: 18, traits: [], bio: 'Sees the pattern before anyone else.' });
  addHero({ type: 'agent', spec: 'infiltrator', alias: 'Agent Ray Novak', name: 'Infiltrator', power: 18, traits: [], bio: 'Gets in, gets out, never gets seen.', path: 'cia' });

  for (let i = 0; i < 4; i++) spawnIncident();
  spawnLead('agent');
  G.pending.push({ id: 'intro' });
  log(`${G.org.name} is founded. Director, the board is yours.`, 'story');
}

// ---------------- Heroes ----------------
function addHero(d) {
  const id = nid('h');
  G.heroes[id] = {
    id, type: d.type, alias: d.alias, name: d.name || '', power: d.power, traits: d.traits || [], bio: d.bio || '',
    level: d.level || 1, xp: 0, injury: 0, status: 'ok', assign: null, missions: 0, kills: 0, joined: G.turn, origin: d.origin || '',
    special: d.special || null, fragile: !!d.fragile, relic: null, powerName: d.powerName || null,
    role: d.role || defaultRole(d.type), rank: null,
    spec: d.spec || null, stats: null, gear: { armor: null, weapon: null, gadget: null }, fatigue: 0, focus: null, lastMission: G.turn,
    backstory: d.backstory || START_BACKSTORIES[d.alias] || makeBackstory(d.type, d.alias, d.path, d.bio),
  };
  const h = G.heroes[id];
  initSpec(h, d);
  return h;
}

// Specialty and Combat/Intel/Stealth profile
const SPEC_BY_PATH = { sof: 'operator', police: 'breacher', engineer: 'hacker', cia: 'infiltrator', secret: 'marksman', legacy: 'analyst', marshal: 'marksman', athlete: 'operator', negotiator: 'negotiator', mercenary: 'operator', firefighter: 'medic' };
const PATH_BY_SPEC = { operator: 'sof', marksman: 'secret', breacher: 'police', infiltrator: 'cia', analyst: 'legacy', hacker: 'engineer', negotiator: 'negotiator', medic: 'firefighter' };
function initSpec(h, d) {
  if (!h.spec) {
    if (h.type === 'agent') h.spec = SPEC_BY_PATH[d.path] || pick(AGENT_SPECS);
    else if (h.type === 'soldier') h.spec = pick(SOLDIER_SPECS);
    else if (h.type === 'construct') h.spec = 'construct';
    else if (h.type === 'galactic') h.spec = 'prime';
  }
  const sp = SPECS[h.spec];
  h.stats = (d.stats || (sp && sp.stats) || [1, 1, 1]).slice();
  if (sp && sp.trait && !h.traits.includes(sp.trait)) h.traits.push(sp.trait);
}
const specLabel = (h) => (SPECS[h.spec] ? SPECS[h.spec].label : h.type === 'abnormal' ? 'Offshoot' : HERO_TYPES[h.type].label);
const heroStats = (h) => h.stats || [1, 1, 1];

// ---------------- Gear ----------------
function gearAllowed(h, slot) {
  if (h.type === 'galactic') return false;
  if (h.type === 'construct' && slot === 'armor') return false;
  return true;
}
function gearMult(h) {
  const m = { pow: 1, com: 1, int: 1, stl: 1, death: 1, inj: 1 };
  Object.values(h.gear || {}).forEach((gid) => { const g = GEAR[gid]; if (!g) return; ['pow', 'com', 'int', 'stl', 'death', 'inj'].forEach((k) => { if (g[k]) m[k] *= g[k]; }); });
  return m;
}
function buildGear(gid) {
  const g = GEAR[gid]; if (!g) return 'Unknown item.';
  if (!has(g.req)) return 'Research it first.';
  if (G.org.funds < g.cost) return `Need $${g.cost}M.`;
  G.org.funds -= g.cost; G.armory[gid] = (G.armory[gid] || 0) + 1;
  return `Manufactured: ${g.name}.`;
}
function equipGear(hid, gid) {
  const h = G.heroes[hid]; const g = GEAR[gid]; if (!h || !g) return 'Unavailable.';
  if (!gearAllowed(h, g.slot)) return `${h.alias} can't use that.`;
  if (!(G.armory[gid] > 0)) return 'None in the armory. Manufacture one first.';
  unequipGear(hid, g.slot);
  G.armory[gid]--; h.gear[g.slot] = gid;
  return `${h.alias} equipped ${g.name}.`;
}
function unequipGear(hid, slot) {
  const h = G.heroes[hid]; const gid = h && h.gear && h.gear[slot];
  if (!gid) return '';
  G.armory[gid] = (G.armory[gid] || 0) + 1; h.gear[slot] = null;
  return `${GEAR[gid].name} returned to the armory.`;
}

const heroes = () => Object.values(G.heroes).filter((h) => h.status === 'ok');
const fallen = () => Object.values(G.heroes).filter((h) => h.status === 'dead');
const rosterCap = () => ROSTER_CAP[G.fac.quarters];

function typeMult(type) {
  let m = 1;
  if (type === 'agent') m *= has('tactics') ? 1.15 : 1;
  if (type === 'construct') m *= has('exo2') ? 2 : 1;
  if (type === 'soldier') m *= (has('serum2') ? 1.8 : 1) * (has('serum3') ? 2 : 1) * (has('exo') ? 1.15 : 1);
  if (type === 'abnormal') m *= (has('gene') ? 1.3 : 1) * (has('amplifiers') ? 1.2 : 1);
  m *= (has('vashtitech') ? 1.25 : 1) * (has('ascension') ? 1.6 : 1);
  return m;
}
function heroPower(h) {
  let p = h.power * typeMult(h.type) * (1 + 0.08 * (h.level - 1));
  if (h.traits.includes('Tech')) p *= 1.1;
  if (h.injury > 0) p *= 0.5;
  if ((h.fatigue || 0) > 70) p *= 0.8;
  p *= gearMult(h).pow;
  if (G.flags.ladyNear && h.type !== 'galactic') p *= 0.85; // the Crying Lady slows everyone's perception of time
  return Math.round(p);
}
// Effective power on a case: power x the case's stat weighting
function statPower(h, kind) {
  const w = KIND_STATS[kind] || KIND_STATS.crime, st = heroStats(h), gm = gearMult(h);
  const trade = h.type === 'agent' && has('tradecraft') ? 1.15 : 1;
  const eff = w[0] * st[0] * gm.com + w[1] * st[1] * gm.int * trade + w[2] * st[2] * gm.stl * trade;
  return Math.round(heroPower(h) * eff);
}
function statValues(h) { const p = heroPower(h), st = heroStats(h), gm = gearMult(h), tr = h.type === 'agent' && has('tradecraft') ? 1.15 : 1; return [Math.round(p * st[0] * gm.com), Math.round(p * st[1] * gm.int * tr), Math.round(p * st[2] * gm.stl * tr)]; }
function tierOf(p) { let t = 0; TIERS.forEach((x, i) => { if (p >= x.min) t = i; }); return t; }
const tierName = (p) => TIERS[tierOf(p)].name;
function canDie(h) { if (h.traits.includes('Immortal')) return false; if (h.fragile) return true; return tierOf(heroPower(h) / (h.injury ? 0.5 : 1)) < 4; }
// ---------------- Roles & ranks ----------------
// Field agents take any case. Champions (real superpowered heroes) only take dangerous ones.
// One Director runs operations from HQ; Captains lead teams in the field.
function defaultRole(type) { return type === 'abnormal' || type === 'galactic' ? 'champion' : 'field'; }
const roleOf = (h) => h.role || defaultRole(h.type);
const DANGEROUS_KINDS = ['villain', 'cosmic', 'alien', 'rival', 'raid', 'coalition'];
function isDangerous(inc) { return DANGEROUS_KINDS.includes(inc.kind) || effThreat(inc) >= 300; }
const director = () => heroes().find((h) => h.rank === 'director');
const captains = () => heroes().filter((h) => h.rank === 'captain');
const captainSlots = () => 1 + (G.fac.command >= 2 ? 1 : 0) + (G.fac.command >= 3 ? 1 : 0);
function canChampion(h) { return h.type !== 'agent' || heroPower(h) >= 110; }
function canTake(h, inc) { if (h.rank === 'director') return false; return roleOf(h) !== 'champion' || isDangerous(inc); }
function setRole(hid, role) {
  const h = G.heroes[hid]; if (!h) return 'Unavailable.';
  if (role === 'champion' && !canChampion(h)) return `${h.alias} needs at least 110 power (B-List) to be a Champion.`;
  h.role = role; if (h.assign && h.assign.kind === 'inc') { const inc = G.incidents.find((i) => i.id === h.assign.id); if (inc && !canTake(h, inc)) h.assign = null; }
  return role === 'champion' ? `${h.alias} is now a Champion: dangerous cases only.` : `${h.alias} is back in the field as an agent.`;
}
function promote(hid, rank) {
  const h = G.heroes[hid]; if (!h || h.status !== 'ok') return 'Unavailable.';
  if (rank === null) { const was = h.rank; h.rank = null; return was ? `${h.alias} stepped down.` : ''; }
  if (rank === 'captain') {
    if (h.level < 2 && h.missions < 3) return 'Captains need level 2 or 3 missions of experience.';
    if (captains().length >= captainSlots()) return `All ${captainSlots()} captain slots are filled. Upgrade the Command Center for more.`;
    h.rank = 'captain'; log(`🎖 ${h.alias} was promoted to Captain.`, 'good'); return `${h.alias} is now a Captain.`;
  }
  if (rank === 'director') {
    if (h.level < 3) return 'The Director needs level 3 or higher.';
    const old = director(); if (old) old.rank = null;
    h.rank = 'director'; h.assign = null; log(`🏛 ${h.alias} was appointed Director of ${G.org.name}.`, 'good');
    return `${h.alias} now runs ${G.org.name} from HQ.`;
  }
}

const findSpecial = (sp) => heroes().find((h) => h.special === sp);
function unlock(...ids) { G.codex = G.codex || []; ids.forEach((id) => { if (!G.codex.includes(id)) G.codex.push(id); }); }

// ---------------- Reach ----------------
function canReach(h, map, region) {
  if (map === 'us') return true;
  if (map === 'world') return G.fac.hangar >= 1 || h.traits.includes('Teleporter') || h.type === 'galactic';
  if (map === 'space') {
    if (h.type === 'galactic' && (!SPACE_NODES[region].deep || has('fold') || h.power >= 2000)) return true;
    return G.fac.hangar >= 3 && has('orbital') && (!SPACE_NODES[region].deep || has('fold'));
  }
  return false;
}
function placeName(map, region) {
  return map === 'us' ? US_REGIONS[region].name : map === 'world' ? WORLD_REGIONS[region].name : SPACE_NODES[region].name;
}

// ---------------- Incidents ----------------
function effThreat(inc) { return Math.round(inc.threat * (inc.reality && !has('anchor') ? 3 : 1)); }

function teamPower(team, inc) {
  const allies = inc.allies || [];
  if (!team.length && !allies.length) return 0;
  let mult = 1;
  if (team.some((h) => h.traits.includes('Leader'))) mult += 0.1;
  if (team.some((h) => h.rank === 'captain')) mult += 0.15;
  if (team.some((h) => h.traits.includes('Tactician'))) mult += inc.kind === 'crime' || inc.kind === 'intel' ? 0.18 : 0.08;
  if (inc.kind === 'intel' && has('sigint')) mult += 0.2;
  if (inc.map === 'world' && has('surveillance')) mult += 0.15;
  if (team.some((h) => h.traits.includes('Speedster'))) mult += 0.05;
  const th = effThreat(inc);
  let sum = 0;
  const vid = inc.villain;
  team.forEach((h) => {
    let p = statPower(h, inc.kind);
    if (h.traits.includes('Blaster') && th > 500) p *= 1.2;
    if (h.traits.includes('Ghost') && inc.kind === 'intel') p *= 1.2;
    if (h.traits.includes('Marksman') && inc.kind === 'villain') p *= 1.15;
    if (vid === 'cryinglady') { if (['agent', 'soldier', 'construct'].includes(h.type)) p = 0; else if (h.type === 'abnormal') p *= 0.5; } // immune to physical force
    sum += p;
  });
  if (vid !== 'cryinglady') allies.forEach((oid) => { if (G.orgs[oid]) sum += allyChampionPower(oid); });
  const has2 = (sp) => team.some((h) => h.special === sp);
  if (vid === 'cryinglady' && has2('hope')) mult += 1; // Hope weakens her with pure joy
  if (vid === 'cataclysm') { if (has2('mercy')) mult += 0.35; if (has2('hope')) mult += 0.25; if (has('pacifier')) mult += 0.3; }
  if (vid === 'ichor' && has2('mercy')) mult += 0.3;
  return Math.round(sum * mult);
}
function allyChampionPower(oid) { return Math.round(G.orgs[oid].power * 0.35); }

// Chance the team wins outright: team*U(0.75,1.25) >= threat
function successChance(team, threat) {
  if (team <= 0) return 0;
  return clamp((1.25 - threat / team) / 0.5, 0, 1);
}

function incidentHeroes(inc) { return heroes().filter((h) => h.assign && h.assign.kind === 'inc' && h.assign.id === inc.id); }
function leadHeroes(l) { return heroes().filter((h) => h.assign && h.assign.kind === 'lead' && h.assign.id === l.id); }
function activeMissions() {
  const ids = new Set();
  heroes().forEach((h) => { if (h.assign && h.assign.kind !== 'train') ids.add(h.assign.kind + h.assign.id); });
  return ids.size;
}
const missionCap = () => MISSIONS_BY_CMD[G.fac.command] + (G.phase >= 6 ? 2 : 0) + (G && director() ? 1 : 0);

function regionsFor(map) {
  if (map === 'us') return Object.keys(US_REGIONS);
  if (map === 'world') return Object.keys(WORLD_REGIONS);
  return Object.keys(SPACE_NODES).filter((n) => !SPACE_NODES[n].nospawn && (!SPACE_NODES[n].deep || has('fold')));
}

function pickRegion(map) {
  if (map === 'us') return wpick(Object.keys(US_REGIONS), (r) => 10 + G.us[r].crime);
  return pick(regionsFor(map));
}
function cityOf(map, region) {
  if (map === 'us') return pick(US_REGIONS[region].cities);
  if (map === 'world') return pick(WORLD_REGIONS[region].cities);
  return SPACE_NODES[region].name;
}
function fmt(s, map, region) {
  return s.replace('{city}', cityOf(map, region)).replace('{region}', placeName(map, region)).replace('{node}', placeName(map, region));
}

function spawnIncident(forceMap) {
  const pool = INCIDENTS.filter((t) => G.phase >= t.p[0] && G.phase <= t.p[1] && (!t.flag || G.flags[t.flag]) && (!forceMap || t.map === forceMap));
  if (!pool.length) return null;
  const t = wpick(pool, (x) => (x.map === 'us' ? (G.phase >= 6 ? 0.6 : 1.2) : x.map === 'world' ? 1.3 : 1.1) * (x.k === 'cosmic' ? 0.7 : 1));
  const region = t.node || pickRegion(t.map);
  const crimeBoost = t.map === 'us' ? 1 + (G.us[region].crime - 40) / 200 : 1;
  const inc = {
    id: nid('i'), kind: t.k, map: t.map, region, title: fmt(t.f, t.map, region),
    threat: Math.round(rint(t.t[0], t.t[1]) * crimeBoost), deadline: rint(t.d[0], t.d[1]) + (t.k === 'crime' && has('forensics') ? 1 : 0) + (has('predictive') ? 1 : 0) + (t.map === 'world' && G.fac.hangar >= 2 ? 1 : 0),
    lead: !!t.lead, reality: !!t.reality, spawned: G.turn,
  };
  G.incidents.push(inc);
  return inc;
}

function spawnVillainIncident(vid) {
  const v = VILLAINS.find((x) => x.id === vid) || (G.customVillains && G.customVillains[vid]);
  const st = G.villains[vid];
  const map = v.map === 'world' && G.phase < 4 ? 'us' : v.map === 'space' && G.phase < 6 ? 'world' : v.map;
  const region = v.region && map === v.map ? v.region : pickRegion(map);
  const verbs = ['is rampaging through', 'has taken hostages in', 'is attacking', 'has seized', 'is terrorizing'];
  const inc = {
    id: nid('i'), kind: 'villain', map, region, villain: vid,
    title: `${v.alias} ${pick(verbs)} ${map === 'space' ? placeName(map, region) : cityOf(map, region)}`,
    threat: Math.round(st.power), deadline: 3, reality: !!v.reality, spawned: G.turn,
  };
  st.status = 'active';
  if (typeof CODEX !== 'undefined' && CODEX[vid]) unlock(vid);
  G.incidents.push(inc);
  return inc;
}
function villainDef(vid) { return VILLAINS.find((x) => x.id === vid) || (G.customVillains && G.customVillains[vid]) || (vid === 'cataclysm' ? CATACLYSM : null); }

// ---------------- Leads ----------------
function spawnLead(kind, opts = {}) {
  let map = opts.map || 'us', region = opts.region;
  let cand, title, diff = 0.1, intel = 1, unstable = false;
  if (kind === 'agent') {
    const fn = pick(NAMES.first), ln = pick(NAMES.last);
    const roles = [['Ex-special forces operator', 'Tactician', 28, 'sof'], ['Disgraced detective with a talent for tracking', 'Tactician', 22, 'police'], ['Combat engineer leaving the Army', 'Tech', 24, 'engineer'], ['Retired CIA case officer', 'Tactician', 22, 'cia'], ['Former Secret Service agent from the President\'s detail', 'Tank', 24, 'secret'], ['Legacy recruit from an intelligence family', 'Tactician', 20, 'legacy'], ['Veteran U.S. Marshal', 'Tactician', 24, 'marshal'], ['Olympic decathlete turned bodyguard', 'Speedster', 26], ['Hostage negotiator burned out on politics', 'Charismatic', 18]];
    const r = pick(roles);
    region = region || pickRegion('us');
    const path = r[3] || (r[1] === 'Speedster' ? 'athlete' : 'negotiator');
    cand = { type: 'agent', spec: SPEC_BY_PATH[path], alias: `Agent ${fn} ${ln}`, name: SPECS[SPEC_BY_PATH[path]].label, power: rint(r[2] - 4, r[2] + 6) * (G.phase >= 3 ? 1.5 : 1), traits: [r[1]], path: r[3] || (r[1] === 'Speedster' ? 'athlete' : 'negotiator'), bio: `${r[0]}, recently seen in ${cityOf('us', region)}.` };
    title = `${r[0]} looking for work in ${cityOf('us', region)}`;
    diff = 0.05;
  } else if (kind === 'abnormal') {
    if (!opts.map) map = G.phase >= 4 && rnd() < 0.55 ? 'world' : 'us';
    region = region || pickRegion(map);
    const p = wpick(ABNORMAL_POWERS, (x) => (x.rare ? 0.25 : 1));
    const base = { 3: [80, 180], 4: [140, 320], 5: [220, 480], 6: [350, 750], 7: [500, 1100] }[Math.max(3, G.phase)];
    const power = Math.round(rint(base[0], base[1]) * (1 + 0.15 * (G.fac.beacon - 1)));
    unstable = rnd() < 0.3;
    const traits = [p.trait]; if (unstable) traits.push('Unstable');
    const age = pick(['teenager', 'college student', 'nurse', 'mechanic', 'street kid', 'schoolteacher', 'farmhand', 'retired boxer', 'priest', 'barista']);
    cand = { type: 'abnormal', alias: pick(p.names), name: `${pick(NAMES.first)} ${pick(NAMES.last)}`, power, traits, stats: p.stats, powerName: p.power, bio: `A ${age} with ${p.power}.${unstable ? ' Their control is slipping.' : ''}` };
    title = `Beacon hit: a ${age} with ${p.power} in ${cityOf(map, region)}`;
    diff = rfloat(0.05, 0.3) + (power > 300 ? 0.1 : 0);
    intel = power > 300 ? 3 : 2;
    if (G.phase >= 4 && map === 'world' && rnd() < 0.6) {
      const rivals = Object.values(G.orgs).filter((o) => o.discovered && o.status !== 'collapsed' && o.status !== 'coalition');
      if (rivals.length) opts.contested = pick(rivals).id;
    }
  } else if (kind === 'galactic') {
    const avail = GALACTIC_HEROES.filter((g) => !G.flags['gal_' + g.id] && (!opts.id || g.id === opts.id));
    if (!avail.length) return null;
    const g = pick(avail);
    G.flags['gal_' + g.id] = true;
    const where = { mercy: ['us', 'northeast'], hope: ['world', 'mideast'], enden: ['world', 'easia'] }[g.id];
    map = where[0]; region = where[1];
    cand = { type: 'galactic', alias: g.alias, name: g.name, power: g.power, traits: g.traits.slice(), bio: g.bio, special: g.id, fragile: !!g.fragile };
    title = { mercy: 'A woman who flies faster than sound keeps saving people in New England, smiling', hope: 'A frail man in sandals who people say has "stretchy skin"', enden: 'An assassin in a faceless mask is taking contracts. He could take yours.' }[g.id];
    diff = g.diff; intel = g.fundsCost ? 0 : 3; opts.fundsCost = g.fundsCost || 0; opts.deadline = opts.deadline || 6;
    unlock(g.id);
  } else if (kind === 'special') {
    cand = opts.cand; title = opts.title; map = opts.map; region = opts.region; diff = opts.diff || 0.2; intel = opts.intel || 2;
  }
  if (cand && !cand.backstory) cand.backstory = makeBackstory(cand.type, cand.alias, cand.path, cand.bio);
  const lead = { id: nid('l'), kind, map, region, title, cand, diff, intel, deadline: opts.deadline || rint(3, 5), investigated: kind === 'agent' || kind === 'galactic' || !!opts.investigated, unstable, contested: opts.contested || null, fundsCost: opts.fundsCost || 0, spawned: G.turn };
  G.leads.push(lead);
  return lead;
}

function recruitChance(lead, team) {
  if (!team.length) return 0;
  let ch = 0.55 - lead.diff + (G.org.approval - 50) / 300 + (team.length - 1) * 0.08 + (director() ? 0.08 : 0);
  team.forEach((h) => {
    if (h.traits.includes('Psychic')) ch += 0.2;
    if (h.traits.includes('Charismatic')) ch += 0.15;
    if (h.traits.includes('Leader')) ch += 0.05;
    if (lead.cand.type === 'abnormal' && h.type === 'abnormal') ch += 0.1;
  });
  if (lead.cand.type === 'galactic') ch += has('xeno') ? 0.3 : -0.1;
  if (lead.cand.special === 'mercy') ch += (G.org.approval - 50) / 100; // she joins those who protect people
  if (lead.cand.special === 'hope') ch += 0.2;
  if (lead.contested) ch -= 0.1;
  return clamp(ch, 0.05, 0.95);
}

// ---------------- Assignment API ----------------
function assignHero(hid, kind, id) {
  const h = G.heroes[hid];
  if (!h || h.status !== 'ok') return 'Unavailable.';
  if (kind === null) { h.assign = null; return null; }
  if (h.rank === 'director') return 'The Director runs operations from HQ and does not go into the field.';
  if (kind === 'train') { if (G.fac.training < 1) return 'Build the Hero Wing first.'; h.assign = { kind: 'train' }; return null; }
  const target = kind === 'inc' ? G.incidents.find((i) => i.id === id) : G.leads.find((l) => l.id === id);
  if (!target) return 'That board item is gone.';
  if (kind === 'inc' && !canTake(h, target)) return `${h.alias} is a Champion. Champions only take dangerous cases; leave this one to field agents.`;
  if (!canReach(h, target.map, target.region)) return target.map === 'world' ? 'You need a Hangar to deploy overseas.' : 'You cannot reach that far yet.';
  const already = (kind === 'inc' ? incidentHeroes(target) : leadHeroes(target)).length > 0;
  const was = h.assign;
  h.assign = null;
  if (!already && activeMissions() >= missionCap()) { h.assign = was; return `Mission limit reached (${missionCap()} per turn). Upgrade the Command Center.`; }
  if (kind === 'lead' && !already) {
    const spent = G.leads.filter((l) => leadHeroes(l).length).reduce((s, l) => s + l.intel, 0);
    if (spent + target.intel > G.org.intel) { h.assign = was; return `Not enough intel to pursue this lead (${target.intel} needed).`; }
  }
  h.assign = { kind, id };
  return null;
}

// ---------------- Facilities & research API ----------------
function facCost(id) { const f = FACILITIES[id]; const lvl = G.fac[id]; return lvl >= f.max ? null : { cost: f.cost[lvl], time: f.time[lvl], next: lvl + 1 }; }
function canBuild(id) {
  const f = FACILITIES[id], c = facCost(id);
  if (!c) return 'Max level.';
  if (G.building.some((b) => b.id === id)) return 'Already under construction.';
  if (G.building.length >= 2) return 'Two projects are already under construction.';
  if (f.req && !has(f.req)) return `Requires research: ${RESEARCH.find((r) => r.id === f.req).name}.`;
  if (id === 'hangar' && c.next === 3 && !has('orbital')) return 'Requires Orbital Launch Systems.';
  if (id === 'command' && c.next === 3 && G.phase < 4) return 'Available once you go global.';
  if (G.org.funds < c.cost) return `Need $${c.cost}M.`;
  return null;
}
function build(id) {
  const err = canBuild(id); if (err) return err;
  const c = facCost(id);
  G.org.funds -= c.cost;
  G.building.push({ id, left: c.time });
  return `${FACILITIES[id].name} level ${c.next} under construction (${c.time} turns).`;
}
function researchAvailable(r) { return !has(r.id) && r.req.every(has); }
function startResearch(id) { if (G.research.cur !== id) { G.research.cur = id; G.research.prog = G.research.prog && G.research.cur === id ? G.research.prog : 0; } }

function hireAgent() {
  if (heroes().length >= rosterCap()) return 'Roster is full. Build more Quarters.';
  const cost = G.phase >= 3 ? 4 : 3;
  if (G.org.funds < cost) return `Need $${cost}M.`;
  G.org.funds -= cost;
  const spec = pick(AGENT_SPECS);
  const h = addHero({ type: 'agent', spec, path: PATH_BY_SPEC[spec], alias: `Agent ${pick(NAMES.first)} ${pick(NAMES.last)}`, name: SPECS[spec].label, power: rint(14, 24), traits: [], bio: 'Hired off the federal academy shortlist.' });
  return `${h.alias} joins the team.`;
}
function soldierCost() { return has('serum3') ? 30 : has('serum2') ? 20 : 12; }
function queueSoldier() {
  if (!has('serum1')) return 'Research the Super Soldier Serum first.';
  if (G.fac.training < 1) return 'Build the Hero Wing first.';
  if (G.soldierQueue.length >= 2) return 'Two subjects are already in the program.';
  if (heroes().length + G.soldierQueue.length >= rosterCap()) return 'Roster is full. Build more Quarters.';
  if (G.org.funds < soldierCost()) return `Need $${soldierCost()}M.`;
  G.org.funds -= soldierCost();
  G.soldierQueue.push({ left: G.fac.training >= 2 ? 2 : 3 });
  return 'A volunteer enters the Vanguard program.';
}

// ---------------- World influence ----------------
function inf(region, who) { return G.world[region].inf[who] || 0; }
function addInf(region, who, amt) {
  const I = G.world[region].inf;
  if (amt < 0) { I[who] = Math.max(0, (I[who] || 0) + amt); return; }
  const sum = Object.values(I).reduce((a, b) => a + b, 0);
  const free = Math.max(0, 100 - sum);
  const take = Math.min(amt, free);
  I[who] = (I[who] || 0) + take;
  let rest = amt - take;
  if (rest > 0) {
    const others = Object.keys(I).filter((k) => k !== who && I[k] > 0);
    const osum = others.reduce((s, k) => s + I[k], 0);
    if (osum > 0) {
      const steal = Math.min(rest, osum);
      others.forEach((k) => { I[k] = Math.max(0, I[k] - steal * (I[k] / osum)); });
      I[who] += steal;
    }
  }
  Object.keys(I).forEach((k) => (I[k] = Math.round(I[k] * 10) / 10));
}
function share(who) {
  const rs = Object.keys(G.world);
  return Math.round(rs.reduce((s, r) => s + inf(r, who), 0) / rs.length);
}
function dominant(region) {
  const I = G.world[region].inf; let best = null, bv = 0;
  Object.entries(I).forEach(([k, v]) => { if (v > bv) { bv = v; best = k; } });
  return bv >= 20 ? best : null;
}
const orgDef = (id) => ORGS.find((o) => o.id === id);
const liveOrgs = () => Object.values(G.orgs).filter((o) => o.discovered && o.status !== 'collapsed');
const coalition = () => liveOrgs().filter((o) => o.status === 'coalition');

// ---------------- End turn ----------------
function endTurn() {
  if (G.over && !G.over.continued) return;
  G.report = [];
  resolveIncidents();
  resolveLeads();
  training();
  rogueTick();
  construction();
  researchTick();
  soldierProgram();
  economy();
  villainTick();
  networkTick();
  orgsTick();
  councilTick();
  boardTick();
  G.turn++;
  phaseChecks();
  cosmicTick();
  heroes().forEach((h) => { if (h.assign && h.assign.kind !== 'train') h.assign = null; if (h.injury > 0 && h.assign) h.assign = null; });
  autosave();
}

function resolveIncidents() {
  for (const inc of G.incidents.slice()) {
    const team = incidentHeroes(inc);
    const allies = inc.allies || [];
    if (!team.length && !allies.length) continue;
    const tp = teamPower(team, inc);
    const th = effThreat(inc);
    const roll = rfloat(0.75, 1.25);
    const ratio = (tp * roll) / th;
    const names = team.map((h) => h.alias.replace(/^Agent /, '')).concat(allies.map((oid) => `${G.orgs[oid].heroes[0] ? G.orgs[oid].heroes[0][0] : 'champion'} (${orgDef(oid).name})`)).join(', ');
    const outcome = ratio >= 1 ? 'win' : ratio >= 0.75 ? 'partial' : 'loss';
    const before = team.map((h) => ({ id: h.id, alias: h.alias, inj: h.injury }));
    const lines = casualties(team, inc, tp, th, outcome);
    const results = before.map((b) => ({ id: b.id, alias: b.alias, died: G.heroes[b.id].status === 'dead', injured: G.heroes[b.id].injury > b.inj }));
    allies.forEach((oid) => { G.orgs[oid].champCd = 4; });
    team.forEach((h) => { h.fatigue = clamp((h.fatigue || 0) + (isDangerous(inc) ? 30 : 20), 0, 100); });
    team.forEach((h) => { h.missions++; if (h.status === 'ok') gainXp(h, Math.round(clamp(15 + th / Math.max(1, team.length) / 10, 15, 90) * (outcome === 'win' ? 1 : 0.5))); });
    if (results.some((r) => r.died)) griefCheck(team.filter((h) => h.status === 'ok'));
    if (outcome === 'win') {
      rogueMissionWin(team);
      incidentSuccess(inc, team, names, lines, tp);
    } else if (outcome === 'partial') {
      inc.threat = Math.round(inc.threat * 0.6);
      log(`◐ ${inc.title}: ${names} held the line but couldn't finish it [${tp} vs ${th}]. Threat reduced to ${effThreat(inc)}. ${lines.join(' ')}`, 'warn');
    } else {
      G.org.approval = clamp(G.org.approval - 1, 0, 100);
      log(`✖ ${inc.title}: ${names} were beaten back [${tp} vs ${th}]. ${lines.join(' ')}`, 'bad');
    }
    inc.allies = [];
  }
}

// Danger rating 0-4 (Low..Lethal) from the threat level and the kind of case
function dangerLevel(inc) {
  const th = effThreat(inc);
  let d = th < 50 ? 0 : th < 150 ? 1 : th < 400 ? 2 : th < 1500 ? 3 : 4;
  if (['villain', 'cosmic'].includes(inc.kind)) d += 1;
  if (['disaster', 'salvage', 'intel'].includes(inc.kind)) d -= 1;
  return clamp(d, 0, 4);
}
function deathMods(h, team, inc) {
  let m = 1;
  m *= [1, 0.8, 0.65, 0.5][G.fac.medical];
  if (has('trauma')) m *= 0.85;
  if (has('cellular')) m *= 0.7;
  if (h.type === 'soldier' && has('regen')) m *= 0.75;
  if (h.traits.includes('Tank')) m *= 0.5;
  if (h.traits.includes('Phaser')) m *= 0.15;
  if (team.some((x) => x.rank === 'captain')) m *= 0.75;
  if (roleOf(h) === 'field' && h.type === 'agent' && isDangerous(inc)) m *= 1.4;
  m *= gearMult(h).death;
  return m;
}
// Chance this hero dies on this case, given the team you're sending
function deathRisk(h, inc, team) {
  if (!canDie(h)) return 0;
  team = team && team.length ? team : [h];
  const th = effThreat(inc), tp = teamPower(team, inc);
  const personal = clamp(th / team.length / Math.max(1, statPower(h, inc.kind)), 0.3, 3);
  const p = successChance(tp, th);
  let r = DANGER[dangerLevel(inc)].death * personal * deathMods(h, team, inc) * (p * 0.25 + (1 - p) * 0.9);
  if (h.fragile) r = Math.max(r, 0.12);
  return clamp(r, 0, 0.95);
}

function casualties(team, inc, tp, th, outcome) {
  const lines = [];
  const healer = team.some((h) => h.traits.includes('Healer'));
  const speed = team.some((h) => h.traits.includes('Speedster'));
  const dl = dangerLevel(inc);
  team.forEach((h) => {
    const personal = clamp(th / team.length / Math.max(1, statPower(h, inc.kind)), 0.3, 3);
    let injP = (outcome === 'win' ? 0.06 * personal : outcome === 'partial' ? 0.35 : 0.55) * (0.6 + dl * 0.2);
    let deathP = 0;
    if (!h.traits.includes('Immortal') && canDie(h)) {
      deathP = DANGER[dl].death * personal * deathMods(h, team, inc) * (outcome === 'win' ? 0.25 : outcome === 'partial' ? 0.6 : 1);
      if (h.fragile) deathP = Math.max(deathP, 0.25 * personal * (outcome === 'win' ? 0.2 : 1));
    }
    if (healer) injP *= 0.5;
    if (team.some((x) => x.rank === 'captain')) injP *= 0.75;
    if (speed) injP *= 0.75;
    if (h.traits.includes('Tank')) injP *= 0.5;
    if ((h.fatigue || 0) > 70) injP *= 1.4;
    injP *= gearMult(h).inj;
    // A would-be fatal blow on someone who can't die
    if (h.traits.includes('Immortal') && outcome === 'loss' && rnd() < DANGER[dl].death * personal) {
      h.injury = Math.max(h.injury, rint(4, 6)); h.assign = null; lines.push(`☠ ${h.alias} took a fatal blow, and got back up. Out for ${h.injury} turns.`); return;
    }
    if (rnd() < deathP) {
      if (has('cryo') && rnd() < 0.4) { h.injury = Math.max(h.injury, 7); h.assign = null; lines.push(`❄ ${h.alias} flatlined, and was saved by a cryo-stasis pod. Out for 7 turns.`); return; }
      killHero(h, inc); lines.push(`💀 ${h.alias} was killed.`); return;
    }
    if (rnd() < injP) { h.injury = Math.max(h.injury, outcome === 'win' ? 1 : rint(2, 4) + (dl >= 3 ? 1 : 0)); h.assign = null; lines.push(`🩸 ${h.alias} injured (${h.injury}).`); }
    if (h.traits.includes('Unstable') && !has('stabilize') && rnd() < 0.08) { G.org.approval = clamp(G.org.approval - 3, 0, 100); lines.push(`⚡ ${h.alias} lost control and leveled a city block.`); }
  });
  return lines;
}

function killHero(h, inc) {
  h.status = 'dead'; h.assign = null; h.died = G.turn; if (h.rank === 'captain') log(`🎖 Captain ${h.alias} fell leading the team.`, 'bad'); h.rank = null; h.diedAt = inc ? inc.title : '';
  G.stats.deaths++;
  G.org.approval = clamp(G.org.approval - 1, 0, 100);
  G.org.oversight = clamp(G.org.oversight - (h.type === 'agent' ? 1 : 2), 0, 100);
  if (h.special === 'hope') hopeDied(h);
  if (h.special === 'mercy') G.flags.mercyLost = true;
}

function gainXp(h, n) {
  h.xp += n;
  while (h.level < 10 && h.xp >= h.level * 60) { h.xp -= h.level * 60; h.level++; log(`⭐ ${h.alias} reached level ${h.level}.`, 'good'); }
}

function rewardFunds(th) { return Math.round(2 + Math.sqrt(th) * 0.7); }

function incidentSuccess(inc, team, names, lines, tp) {
  const th = effThreat(inc);
  const funds = rewardFunds(th);
  const appr = { crime: 1, disaster: 3, abnormal: 2, villain: 3, rival: 1, alien: 2, salvage: 1, cosmic: 4, coalition: 1, raid: 0 }[inc.kind] || 1;
  G.org.funds += funds;
  G.org.approval = clamp(G.org.approval + Math.round(appr * (1 - G.org.approval / 120) + (rnd() < 0.5 ? 0.4 : 0)), 0, 100);
  G.org.influence += inc.map === 'us' ? 1 : 3;
  G.stats.solved++;
  if (inc.map === 'us') G.us[inc.region].crime = clamp(G.us[inc.region].crime - 12, 0, 100);
  if (inc.map === 'world') addInf(inc.region, 'player', inc.kind === 'disaster' ? 10 : 7);
  let extra = '';
  if (inc.kind === 'salvage') { G.org.rp += 80; extra = ' +80 research.' + awardRelic(); }
  if (inc.kind === 'intel') { const gi = 1 + (th > 100 ? 1 : 0); G.org.intel += gi; extra += ` +${gi} intel.`; }
  if (inc.lead) { const l = spawnLead('abnormal', { map: inc.map, region: inc.region, deadline: 3 }); if (l) { l.diff = Math.max(0, l.diff - 0.15); l.investigated = true; extra = ` The Offshoot is calm now, and might join you (see Recruitment).`; } }
  if (inc.seal) { extra = ' The seal is broken. Stormbringer, the First Viking, is free (see Recruit).'; spawnLead('special', { map: 'space', region: 'sealed', title: 'Stormbringer, the First Viking, stands outside his broken prison', cand: { type: 'galactic', special: 'viking', alias: 'Stormbringer', name: 'The First Viking', power: 4500, traits: ['Tank', 'Blaster', 'Immortal'], bio: 'The only survivor of the Four Guardians. Strength, conquest, unbreakable will.' }, diff: 0.25, intel: 3, deadline: 6, investigated: true }); }
  if (inc.kind === 'villain' && inc.villain) extra = ' ' + villainDefeated(inc.villain);
  if (inc.net) extra += netAdvance(inc);
  if (inc.racket && G.nets[inc.racket]) G.nets[inc.racket].heat = 0;
  if (inc.kind === 'rival' && inc.org) { const o = G.orgs[inc.org]; o.power = Math.round(o.power * 0.88); extra = ` ${orgDef(inc.org).name} lost ground.`; }
  if (inc.kind === 'raid' && inc.org) {
    const o = G.orgs[inc.org]; o.power = Math.round(o.power * 0.65); G.org.rp += 50; addInf(orgDef(inc.org).home, inc.org, -12); addInf(orgDef(inc.org).home, 'player', 8);
    extra = ` ${orgDef(inc.org).name}'s headquarters is in ruins. +50 research from their files.`;
    checkCollapse(o);
  }
  if (inc.kind === 'coalition' && inc.org && G.orgs[inc.org]) { const o = G.orgs[inc.org]; o.loyalty = clamp(o.loyalty + 15, 0, 100); if (o.demand && o.demand.type === 'aid') o.demand = null; extra = ` ${orgDef(inc.org).name} won't forget this.`; }
  log(`✔ ${inc.title}: ${names} succeeded [${tp} vs ${th}]. +$${funds}M, +${appr} approval.${extra} ${lines.join(' ')}`, 'good');
  G.incidents = G.incidents.filter((i) => i !== inc);
  return extra;
}

function villainDefeated(vid) {
  const v = villainDef(vid), st = G.villains[vid];
  if (vid === 'cataclysm') { G.flags.devourerDown = true; return 'GRIEF IS LAID TO REST, AND RAGE SINKS BACK INTO DORMANCY.'; }
  const tier = tierOf(st.power);
  const cap = CONTAIN_CAP[G.fac.containment];
  const canHold = tier <= 1 || (has('suppress') && tier <= 3) || (has('anchor') && tier <= 4);
  if (tier >= 4 || NETWORKS.some((n) => n.boss === vid)) { st.status = 'defeated'; G.org.approval = clamp(G.org.approval + 5, 0, 100); return `${v.alias} has been destroyed for good.`; }
  if (G.prisoners.length < cap && canHold) {
    st.status = 'captured'; G.prisoners.push({ vid, since: G.turn }); G.stats.captured++;
    return `${v.alias} is in Containment.`;
  }
  st.status = 'fled'; st.returnTurn = G.turn + rint(5, 8); st.power = Math.round(st.power * 1.2); st.escapes++;
  return `${v.alias} escaped: you had nowhere to hold them${!canHold ? ' (Containment needs better tech)' : ''}. They'll be back, stronger.`;
}

function incidentExpired(inc) {
  G.stats.failed++;
  if (inc.net) { log(netCold(inc), 'bad'); return; }
  const th = effThreat(inc);
  const sev = th > 300 * G.phase ? 2 : 1;
  let msg = `⌛ Nobody answered: ${inc.title}.`;
  switch (inc.kind) {
    case 'intel': G.org.approval -= 1; G.org.oversight -= 1; msg += ' The trail went cold.'; break;
    case 'crime': case 'abnormal':
      G.org.approval -= 2 * sev;
      if (inc.map === 'us') G.us[inc.region].crime = clamp(G.us[inc.region].crime + 10, 0, 100);
      if (inc.lead && rnd() < 0.5) { msg += ' The Offshoot fled, and someone else will find them.'; }
      break;
    case 'disaster': G.org.approval -= 4; msg += ' Civilians died waiting for help.'; break;
    case 'villain': {
      if (!inc.villain) { G.org.approval -= 3; msg += ' The Church of the Unknown got what it came for.'; break; }
      const st = G.villains[inc.villain];
      if (st) { st.status = 'fled'; st.returnTurn = G.turn + rint(2, 4); st.power = Math.round(st.power * 1.1); }
      G.org.approval -= 4; G.org.oversight -= 2;
      if (inc.map === 'us') G.us[inc.region].crime = clamp(G.us[inc.region].crime + 15, 0, 100);
      msg += ` ${villainDef(inc.villain).alias} got away and is growing stronger.`;
      if (inc.villain === 'cataclysm') { G.over = { type: 'consumed', win: false, turn: G.turn }; msg = '🌑 Grief and Rage meet over the world. Nothing is left to mourn.'; }
      break;
    }
    case 'rival': {
      const o = G.orgs[inc.org];
      const loss = rint(8, 20) * (has('counterintel') ? 0.5 : 1);
      G.org.funds -= Math.round(loss); G.org.approval -= 2;
      if (inc.map === 'world') addInf(inc.region, inc.org, 10);
      if (rnd() < 0.3 && !has('counterintel')) { const ids = Object.keys(G.fac).filter((f) => G.fac[f] > 1); if (ids.length) { const f = pick(ids); G.fac[f]--; msg += ` They sabotaged your ${FACILITIES[f].name} (level ${G.fac[f]} now).`; } }
      msg += ` ${orgDef(inc.org).name} hit you for $${Math.round(loss)}M.`; o.power = Math.round(o.power * 1.05);
      break;
    }
    case 'alien': case 'cosmic': G.org.approval -= 3; G.org.oversight -= 1; msg += ' The world watched it happen live.'; if (inc.map === 'world') Object.keys(G.world).forEach((r) => addInf(r, 'player', -1)); break;
    case 'coalition': if (G.orgs[inc.org]) { G.orgs[inc.org].loyalty -= 15; msg += ` ${orgDef(inc.org).name} asked for help and you didn't come.`; } break;
    case 'raid': msg = `⌛ Your raid window on ${orgDef(inc.org).name} closed.`; break;
    default: G.org.approval -= 2;
  }
  if (inc.map === 'world' && inc.kind !== 'rival' && inc.kind !== 'raid') {
    const rivals = liveOrgs().filter((o) => o.status !== 'coalition');
    const helper = rivals.sort((a, b) => inf(inc.region, b.id) - inf(inc.region, a.id))[0];
    if (helper) { addInf(inc.region, helper.id, 6); msg += ` ${orgDef(helper.id).name} handled it instead, and gained influence.`; }
  }
  if (G.phase >= 6 && th >= 1500 && inc.villain !== 'cataclysm' && rnd() < 0.15) msg += ' ' + rageArrives(inc);
  G.org.approval = clamp(G.org.approval, 0, 100); G.org.oversight = clamp(G.org.oversight, 0, 100);
  if (G.phase >= 6) G.org.oversight = clamp(G.org.oversight + 1, 0, 100); // in wartime, Congress needs you
  log(msg, 'bad');
}

function resolveLeads() {
  for (const lead of G.leads.slice()) {
    const team = leadHeroes(lead);
    if (!team.length) continue;
    G.org.intel -= lead.intel;
    const ch = recruitChance(lead, team);
    if (heroes().length >= rosterCap()) { log(`🚪 No room for ${lead.cand.alias}: your roster is full. Build more Quarters.`, 'warn'); continue; }
    if (lead.fundsCost && G.org.funds < lead.fundsCost) { log(`💸 ${lead.cand.alias} wants $${lead.fundsCost}M up front. You can't pay.`, 'warn'); continue; }
    if (rnd() < ch) {
      if (lead.fundsCost) G.org.funds -= lead.fundsCost;
      const h = addHero({ ...lead.cand, origin: placeName(lead.map, lead.region) });
      if (h.special) unlock(h.special);
      G.stats.recruited++;
      log(`🤝 ${h.alias} (${HERO_TYPES[h.type].label}, ${tierName(heroPower(h))}) joined ${G.org.name}!`, 'good');
      G.leads = G.leads.filter((l) => l !== lead);
      if (h.type === 'abnormal' && !G.flags.firstAbnormal) { G.flags.firstAbnormal = true; }
      
    } else {
      lead.diff += 0.1;
      log(`✋ ${lead.cand.alias} turned you down (${Math.round(ch * 100)}% chance). You can try again before the lead goes cold.`, 'warn');
    }
  }
}

function training() {
  const xp = Math.round([0, 30, 50, 80][G.fac.training] * (has('neural') ? 1.5 : 1));
  heroes().forEach((h) => {
    if (h.assign && h.assign.kind === 'train') {
      gainXp(h, xp);
      h.fatigue = clamp((h.fatigue || 0) - 10, 0, 100);
      if (h.focus != null) { const st = heroStats(h); st[h.focus] = Math.min(2.2, Math.round((st[h.focus] + 0.03) * 100) / 100); }
    } else if (!h.assign) h.fatigue = clamp((h.fatigue || 0) - 30, 0, 100);
    else if (h.assign.kind === 'lead') h.fatigue = clamp((h.fatigue || 0) + 5, 0, 100);
  });
}

function construction() {
  G.building.forEach((b) => b.left--);
  G.building.filter((b) => b.left <= 0).forEach((b) => {
    G.fac[b.id]++;
    log(`🏗 ${FACILITIES[b.id].name} upgraded to level ${G.fac[b.id]}.`, 'good');
  });
  G.building = G.building.filter((b) => b.left > 0);
}

function rpIncome() { return RP_BY_LAB[G.fac.rnd] + coalition().length * 3 + G.phase * 2; }
const crashCost = () => 15 + G.phase * 5;
const crashRP = () => 40 + G.phase * 10;
function crashFund() { const c = crashCost(); if (G.org.funds < c) return `Need $${c}M.`; G.org.funds -= c; G.org.rp += crashRP(); return `Crash program funded: +${crashRP()} research points.`; }
function researchTick() {
  G.org.rp += rpIncome();
  const cur = RESEARCH.find((r) => r.id === G.research.cur);
  if (!cur) return;
  const need = cur.cost - G.research.prog;
  const use = Math.min(need, G.org.rp);
  G.research.prog += use; G.org.rp -= use;
  if (G.research.prog >= cur.cost) {
    G.research.done.push(cur.id); G.research.cur = null; G.research.prog = 0;
    log(`🧪 Research complete: ${cur.name}. ${cur.desc}`, 'good');
    onResearch(cur.id);
  }
}

function soldierProgram() {
  G.soldierQueue.forEach((s) => s.left--);
  G.soldierQueue.filter((s) => s.left <= 0).forEach(() => {
    const roll = rnd();
    if (roll < 0.05) {
      G.org.oversight = clamp(G.org.oversight - 3, 0, 100);
      log('☠ A Vanguard volunteer died on the table. Congress wants answers.', 'bad');
    } else if (roll < 0.09) {
      const pw = Math.round(rint(55, 75) * typeMult('soldier') * 1.6);
      const vid = 'rogue' + G.nextId;
      const alias = pick(['Subject Zero', 'Redline', 'Overdose', 'Breakpoint', 'Fever']);
      makeCustomVillain(vid, alias, pw, 'us', 'A Vanguard volunteer whose body rejected the serum, and whose mind went with it.');
      spawnVillainIncident(vid);
      log(`⚠ A Vanguard volunteer went berserk and escaped. Meet ${alias}.`, 'bad');
    } else {
      const code = pick(NAMES.soldier.filter((n) => !Object.values(G.heroes).some((h) => h.alias === n))) || 'Vanguard-' + G.nextId;
      const h = addHero({ type: 'soldier', alias: code, name: `${pick(['Sgt.', 'Lt.', 'Cpl.', 'Capt.'])} ${pick(NAMES.first)} ${pick(NAMES.last)}`, power: Math.round(rint(55, 75) * (G.fac.training >= 3 ? 1.2 : 1)), traits: [], bio: 'A volunteer who survived the Vanguard process.' });
      log(`🛡 Super soldier ${h.alias} has graduated from the Vanguard program.`, 'good');
    }
  });
  G.soldierQueue = G.soldierQueue.filter((s) => s.left > 0);
}

function makeCustomVillain(vid, alias, power, map, bio) {
  G.customVillains = G.customVillains || {};
  G.customVillains[vid] = { id: vid, alias, power, phase: G.phase, map, bio };
  G.villains[vid] = { status: 'dormant', power, returnTurn: 0, escapes: 0 };
}

function income() {
  const o = G.org;
  let funds = 8 + G.phase * 3 + o.oversight * 0.12 + o.approval * 0.08 + coalition().length * 2;
  if (G.phase >= 4) funds += share('player') * 0.5;
  if (G.flags.dark) funds *= 0.6;
  const upkeep = heroes().reduce((s, h) => s + HERO_TYPES[h.type].upkeep, 0) + Object.values(G.fac).reduce((s, l) => s + l, 0) * 0.6 + G.offices.length * 0.5;
  const influence = 1 + (director() ? 3 : 0) + [0, 0, 2, 4][G.fac.command] + Math.floor(o.approval / 25) + coalition().length + G.offices.length * 0.5;
  const intel = 1 + (has('forensics') ? 1 : 0) + G.fac.beacon * 2 + (has('counterintel') ? 2 : 0) + (has('sigint') ? 2 : 0) + (has('deepcover') ? 2 : 0) + (has('surveillance') ? 4 : 0);
  return { funds: Math.round(funds), upkeep: Math.round(upkeep), net: Math.round(funds - upkeep), influence: Math.round(influence), intel, rp: rpIncome() };
}

function economy() {
  const inc = income();
  const o = G.org;
  o.funds += inc.net;
  o.influence += inc.influence;
  o.intel = Math.min(o.intel + inc.intel, 10 + G.fac.beacon * 6);
  // public opinion and Congress
  if (o.approval >= 65) o.oversight += 1;
  if (o.approval < 35) o.oversight -= 1;
  if (o.funds < 0) { o.oversight -= 2; log(`💸 You're $${-o.funds}M in the red. Congress is asking hard questions.`, 'bad'); }
  o.approval += Math.sign(50 - o.approval) * (rnd() < 0.3 ? 1 : 0) - (o.approval > 70 ? 1 : 0);
  o.approval = clamp(o.approval, 0, 100); o.oversight = clamp(o.oversight, 0, 100);
  // healing
  heroes().forEach((h) => { if (h.injury > 0) h.injury = Math.max(0, h.injury - 1 - (G.fac.medical >= 1 ? 1 : 0) - (has('cellular') ? 1 : 0) - (h.type === 'soldier' && has('regen') ? 1 : 0)); });
  // US crime creeps up
  Object.values(G.us).forEach((r) => (r.crime = clamp(r.crime + (rnd() < 0.5 ? 1 : 0), 0, 100)));
  // offices
  G.offices.forEach((r) => addInf(r, 'player', 2));
  // containment
  const cap = CONTAIN_CAP[G.fac.containment];
  G.prisoners.slice().forEach((p) => {
    const breach = [0.2, 0.05, 0.03, 0.01][G.fac.containment] * (G.prisoners.length > cap ? 4 : 1);
    if (rnd() < breach) {
      G.prisoners = G.prisoners.filter((x) => x !== p);
      const st = G.villains[p.vid]; st.status = 'fled'; st.returnTurn = G.turn + 1; st.power = Math.round(st.power * 1.15);
      G.org.oversight -= 3; G.org.approval -= 3;
      log(`🚨 CONTAINMENT BREACH: ${villainDef(p.vid).alias} broke out!`, 'bad');
    }
  });
  if (o.oversight <= 0 && !G.flags.shutdownPending) { G.flags.shutdownPending = true; G.pending.push({ id: 'shutdown' }); }
}

function villainTick() {
  Object.entries(G.villains).forEach(([vid, st]) => {
    if (st.status === 'fled' && G.turn >= st.returnTurn) spawnVillainIncident(vid);
  });
  if (rnd() < 0.3 + G.phase * 0.03) {
    const dormant = Object.keys(G.villains).filter((vid) => G.villains[vid].status === 'dormant' && !isTrailControlled(vid) && villainDef(vid) && villainDef(vid).phase <= G.phase && vid !== 'devourer' && !(villainDef(vid).phase === 7 && !G.flags.phase7Villains));
    if (dormant.length) {
      const vid = pick(dormant);
      const inc = spawnVillainIncident(vid);
      log(`💀 New villain: ${villainDef(vid).alias}. ${villainDef(vid).bio}`, 'bad');
    }
  }
}

function boardTick() {
  // deadlines
  G.incidents.slice().forEach((inc) => {
    inc.deadline--;
    if (inc.deadline <= 0) { G.incidents = G.incidents.filter((i) => i !== inc); incidentExpired(inc); }
  });
  G.leads.slice().forEach((l) => {
    l.deadline--;
    if (l.deadline <= 0) {
      G.leads = G.leads.filter((x) => x !== l);
      if (l.contested && G.orgs[l.contested] && G.orgs[l.contested].status !== 'collapsed') {
        const o = G.orgs[l.contested]; o.power += Math.round(l.cand.power * 0.6); o.heroes.push([l.cand.alias, l.cand.power]);
        log(`🏳 ${orgDef(o.id).name} recruited ${l.cand.alias} before you could.`, 'warn');
      } else if (l.unstable && l.cand.type === 'abnormal') {
        const vid = 'rogue' + G.nextId++;
        makeCustomVillain(vid, l.cand.alias, Math.round(l.cand.power * 1.3), l.map === 'space' ? 'world' : l.map, `${l.cand.bio} Nobody came for them. Now they've stopped asking for help.`);
        spawnVillainIncident(vid);
        log(`⚠ The abnormal you ignored, ${l.cand.alias}, has lost control and become a villain.`, 'bad');
      } else log(`🍂 The lead on ${l.cand.alias} went cold.`, 'info');
    }
  });
  // new incidents
  const target = Math.min(3 + G.phase, 9);
  let n = rint(1, 2) + (G.incidents.length < target - 2 ? 1 : 0);
  const avgCrime = Object.values(G.us).reduce((s, r) => s + r.crime, 0) / 8;
  if (avgCrime > 60) n++;
  for (let i = 0; i < n && G.incidents.length < target; i++) spawnIncident();
  // leads
  if (rnd() < (G.phase <= 2 ? 0.35 : 0.15)) spawnLead('agent');
  if (G.fac.beacon >= 1 && G.phase >= 3) { const c = 0.25 + G.fac.beacon * 0.2; if (rnd() < c) spawnLead('abnormal'); if (rnd() < c * 0.4) spawnLead('abnormal'); }
  if (G.phase >= 6 && (G.fac.beacon >= 2 || has('xeno')) && rnd() < 0.3) spawnLead('galactic');
}

// ---------------- Rival orgs ----------------
function orgsTick() {
  if (G.phase < 4) return;
  const myShare = share('player');
  liveOrgs().forEach((o) => {
    const d = orgDef(o.id);
    const cap = [0, 0, 0, 0, 700, 1200, 3000, 7000][G.phase];
    o.power = Math.round(o.power + Math.max(1, o.power * o.growth * (1 - o.power / cap)));
    if (o.champCd > 0) o.champCd--;
    // influence growth
    const amt = 1 + Math.min(o.power, 1500) / 500;
    addInf(d.home, o.id, amt * 1.5);
    const present = Object.keys(G.world).filter((r) => inf(r, o.id) > 0);
    addInf(pick(present.length ? present : [d.home]), o.id, amt);
    if (d.style === 'aggressive' || d.style === 'ruthless' || d.style === 'strategic') addInf(pick(Object.keys(G.world)), o.id, amt * 0.8);
    // attitude
    const base = { diplomatic: 15, aggressive: -15, strategic: 0, idealist: 10, ruthless: 0 }[d.style];
    o.attitude += Math.sign(base - o.attitude) * 0.5;
    const lead = myShare - share(o.id);
    if (lead > 8) o.attitude -= (lead - 8) / (o.status === 'coalition' ? 12 : 5);
    o.attitude = clamp(Math.round(o.attitude), -100, 100);
    if (o.status === 'neutral' && o.attitude <= -40) {
      o.status = 'hostile';
      log(`⚔ ${d.name} now considers you an enemy. Expect attacks.`, 'bad');
      if (!G.flags.firstHostile) { G.flags.firstHostile = true; G.pending.push({ id: 'backlash', org: o.id }); }
    } else if (o.status === 'hostile' && o.attitude >= -10) { o.status = 'neutral'; log(`🕊 ${d.name} has stood down.`, 'peace'); }
    if (o.status === 'hostile' && rnd() < 0.3 + (G.phase >= 5 ? 0.1 : 0)) rivalStrike(o);
    // coalition life
    if (o.status === 'coalition') {
      if (lead > 25) o.loyalty -= 1;
      if (o.demand) { o.demand.left--; if (o.demand.left <= 0) { o.loyalty -= 20; log(`😠 You ignored ${d.name}'s request: "${o.demand.text}"`, 'bad'); o.demand = null; } }
      else if (G.turn - o.lastDemand >= 6 && rnd() < 0.35) makeDemand(o);
      if (o.loyalty <= 15) {
        o.status = 'hostile'; o.attitude = -55; o.demand = null;
        const stolen = Math.min(Math.max(0, G.org.funds), rint(10, 30));
        G.org.funds -= stolen;
        G.pending.push({ id: 'betrayal', org: o.id, stolen });
        log(`🗡 ${d.name} has betrayed the coalition and taken $${stolen}M with them.`, 'bad');
      }
    }
  });
}

function rivalStrike(o) {
  const d = orgDef(o.id);
  const mine = Object.keys(G.world).filter((r) => inf(r, 'player') >= 15);
  const useWorld = mine.length && rnd() < 0.7;
  const map = useWorld ? 'world' : 'us';
  const region = useWorld ? pick(mine) : pickRegion('us');
  const targets = ['field office', 'supply convoy', 'research annex', 'safehouse', 'recruitment center'];
  G.incidents.push({ id: nid('i'), kind: 'rival', org: o.id, map, region, title: `${d.name} strike team hitting your ${pick(targets)} in ${cityOf(map, region)}`, threat: Math.round(o.power * rfloat(0.35, 0.6)), deadline: 2, spawned: G.turn });
}

const DEMANDS = [
  { type: 'funds', text: (o) => `Fund our operations: $${15 + G.phase * 5}M.` },
  { type: 'rp', text: () => `Share your research: ${30 * G.phase} research points.` },
  { type: 'aid', text: () => 'Send heroes to help us at home.' },
  { type: 'condemn', text: (o, t) => `Cut ties with ${orgDef(t).name}.` },
];
function makeDemand(o) {
  const d = pick(DEMANDS);
  const others = liveOrgs().filter((x) => x.id !== o.id && x.status !== 'collapsed');
  const target = d.type === 'condemn' ? (others.length ? pick(others).id : null) : null;
  if (d.type === 'condemn' && !target) return;
  o.demand = { type: d.type, text: d.text(o, target), target, left: 4 };
  o.lastDemand = G.turn;
  if (d.type === 'aid') {
    const home = orgDef(o.id).home;
    G.incidents.push({ id: nid('i'), kind: 'coalition', org: o.id, map: 'world', region: home, title: `${orgDef(o.id).name} asks for help: ${pick(['an Ouroboros siege', 'a monster attack', 'a prison riot of powered inmates', 'a collapsing dam'])} in ${cityOf('world', home)}`, threat: Math.round(o.power * rfloat(0.5, 0.9) + 100 * G.phase), deadline: 4, spawned: G.turn });
  }
  log(`📨 ${orgDef(o.id).name} asks: "${o.demand.text}"`, 'warn');
}

function fulfillDemand(oid) {
  const o = G.orgs[oid]; const d = o.demand; if (!d) return 'No request.';
  if (d.type === 'funds') { const c = 15 + G.phase * 5; if (G.org.funds < c) return `Need $${c}M.`; G.org.funds -= c; }
  if (d.type === 'rp') { const c = 30 * G.phase; if (G.org.rp < c) { if (G.research.prog + G.org.rp < c) return `You don't have ${c} research points to spare.`; G.research.prog -= c - G.org.rp; G.org.rp = 0; } else G.org.rp -= c; }
  if (d.type === 'aid') return 'Complete their request on the bulletin board.';
  if (d.type === 'condemn') { const t = G.orgs[d.target]; t.attitude -= 25; if (t.status === 'coalition') { t.loyalty -= 30; } }
  o.loyalty = clamp(o.loyalty + 15, 0, 100); o.demand = null;
  return `${orgDef(oid).name} is grateful.`;
}
function refuseDemand(oid) { const o = G.orgs[oid]; o.loyalty -= 15; o.demand = null; return `${orgDef(oid).name} is unhappy.`; }

// Player politics
function orgAction(oid, act) {
  const o = G.orgs[oid], d = orgDef(oid), I = G.org;
  const spend = (n) => { if (I.influence < n) return false; I.influence -= n; return true; };
  switch (act) {
    case 'improve':
      if (!spend(10)) return 'Need 10 influence.';
      o.attitude = clamp(o.attitude + 12 + (d.style === 'diplomatic' ? 4 : d.style === 'aggressive' ? -4 : 0), -100, 100);
      return `Relations with ${d.name} improved.`;
    case 'coalition':
      if (o.status === 'hostile') return 'They are hostile. Make peace first.';
      if (o.attitude < 35) return `They need attitude 35+ (now ${o.attitude}).`;
      if (!spend(25)) return 'Need 25 influence.';
      o.status = 'coalition'; o.loyalty = 60; o.lastDemand = G.turn;
      log(`🤝 ${d.name} joined your coalition.`, 'peace');
      return `${d.name} joined your coalition!`;
    case 'peace':
      if (!spend(20)) return 'Need 20 influence.';
      o.attitude = clamp(o.attitude + 25, -100, 100);
      if (o.attitude >= -10) { o.status = 'neutral'; return `${d.name} accepted a truce.`; }
      return `${d.name} is listening, but still hostile (attitude ${o.attitude}).`;
    case 'smear':
      if (!spend(20)) return 'Need 20 influence.';
      Object.keys(G.world).forEach((r) => { if (inf(r, 'player') > 0 || r === d.home) addInf(r, oid, -5); });
      o.attitude -= 15; G.org.approval -= 1;
      return `Your leaks are all over the news. ${d.name} loses influence worldwide.`;
    case 'raid': {
      if (G.fac.hangar < 1) return 'You need a Hangar to strike overseas.';
      if (G.incidents.some((i) => i.kind === 'raid' && i.org === oid)) return 'A raid is already planned.';
      if (!spend(30)) return 'Need 30 influence.';
      o.attitude -= 40; if (o.status !== 'hostile') { o.status = 'hostile'; log(`⚔ You've moved against ${d.name}. They are now hostile.`, 'bad'); }
      G.incidents.push({ id: nid('i'), kind: 'raid', org: oid, map: 'world', region: d.home, title: `RAID: ${d.name} headquarters, ${cityOf('world', d.home)}`, threat: Math.round(o.power * 0.7), deadline: 3, spawned: G.turn });
      return 'Raid added to the bulletin board. Assign a strike team.';
    }
    case 'leave':
      o.status = 'neutral'; o.attitude -= 20; o.demand = null;
      return `You left the coalition with ${d.name}.`;
  }
}

function checkCollapse(o) {
  if (o.power < 90 && o.status !== 'collapsed') {
    o.status = 'collapsed';
    Object.keys(G.world).forEach((r) => { const v = inf(r, o.id); if (v) { addInf(r, o.id, -v); addInf(r, 'player', v * 0.5); } });
    log(`🏚 ${orgDef(o.id).name} has collapsed. Their heroes are scattering.`, 'story');
    o.heroes.slice(0, 3).forEach(([alias, p]) => spawnLead('special', { map: 'world', region: orgDef(o.id).home, title: `${alias}, formerly of ${orgDef(o.id).name}, needs a new home`, cand: { type: 'abnormal', alias, name: `ex-${orgDef(o.id).name}`, power: p, traits: [pick(['Leader', 'Tank', 'Blaster', 'Speedster'])], bio: `A veteran hero of ${orgDef(o.id).name}.` }, diff: 0.15, intel: 2, deadline: 5 }));
    G.pending.push({ id: 'collapse', org: o.id });
  }
}

function callAlly(incId, oid) {
  const inc = G.incidents.find((i) => i.id === incId); const o = G.orgs[oid];
  if (!inc || !o || o.status !== 'coalition') return 'Not available.';
  inc.allies = inc.allies || [];
  if (inc.allies.includes(oid)) { inc.allies = inc.allies.filter((x) => x !== oid); o.loyalty += 3; return 'Request cancelled.'; }
  if (o.champCd > 0) return `${orgDef(oid).name} needs ${o.champCd} more turns.`;
  if (inc.map === 'space' && !has('orbital')) return 'They cannot reach space either.';
  inc.allies.push(oid); o.loyalty -= 3;
  return `${orgDef(oid).name} will send help this turn.`;
}

function openOffice(region) {
  if (G.offices.includes(region)) return 'You already have an office there.';
  if (G.org.funds < 15 || G.org.influence < 10) return 'Need $15M and 10 influence.';
  G.org.funds -= 15; G.org.influence -= 10; G.offices.push(region); addInf(region, 'player', 8);
  return `Field office opened in ${WORLD_REGIONS[region].name}.`;
}

// ---------------- World Council ----------------
function newResolution(sponsor) {
  const sp = sponsor || pick(['player', ...liveOrgs().map((o) => o.id)]);
  const types = ['mandate', 'mandate', 'sanctions', 'authority', 'accords'];
  if (G.flags.accordsDone) types.pop();
  const type = pick(types);
  let res = { type, sponsor: sp };
  if (type === 'mandate') {
    const home = sp === 'player' ? null : orgDef(sp).home;
    res.region = pick(Object.keys(G.world).filter((r) => r !== home));
    res.title = `Security mandate for ${WORLD_REGIONS[res.region].name} goes to ${sp === 'player' ? G.org.name : orgDef(sp).name}`;
  } else if (type === 'sanctions') {
    const leaderBoard = ['player', ...liveOrgs().map((o) => o.id)].filter((x) => x !== sp).sort((a, b) => share(b) - share(a));
    res.target = leaderBoard[0];
    res.title = `Sanctions against ${res.target === 'player' ? G.org.name : orgDef(res.target).name}`;
  } else if (type === 'authority') {
    res.title = `Global Response Authority for ${sp === 'player' ? G.org.name : orgDef(sp).name}`;
  } else {
    res.sponsor = sp; res.title = 'The Superhuman Registration Accords';
  }
  return res;
}
function councilTick() {
  if (G.phase < 4 || !G.council) return;
  if (G.turn < G.council.next) return;
  const res = G.council.res;
  const tally = tallyVotes(res);
  const passed = tally.yes > tally.no;
  applyResolution(res, passed, tally);
  G.council = { next: G.turn + 6, res: newResolution(), playerVote: null };
  liveOrgs().forEach((o) => (o.lobby = null));
}
function orgVote(o, res) {
  if (o.lobby) return o.lobby;
  if (res.sponsor === o.id) return 'yes';
  if (res.target === o.id) return 'no';
  if (o.status === 'coalition' && o.loyalty >= 40) return G.council.playerVote || (res.sponsor === 'player' ? 'yes' : 'no');
  if (res.type === 'accords') return ['crown', 'tianmen'].includes(o.id) ? 'yes' : o.id === 'okoro' || o.id === 'helix' ? 'no' : (rnd() < 0.5 ? 'yes' : 'no');
  if (res.sponsor === 'player') return o.attitude >= 20 ? 'yes' : 'no';
  if (res.target === 'player') return o.attitude <= 0 ? 'yes' : 'no';
  // AI-sponsored measures: vote no on the strongest rival's power grabs
  const sponsorShare = share(res.sponsor);
  return sponsorShare > share(o.id) + 10 ? 'no' : (o.id.charCodeAt(0) + res.sponsor.charCodeAt(0) + G.turn) % 3 ? 'yes' : 'no';
}
function tallyVotes(res) {
  const votes = [];
  const pv = G.council.playerVote || (res.sponsor === 'player' ? 'yes' : res.target === 'player' ? 'no' : 'abstain');
  votes.push({ who: 'player', vote: pv, weight: share('player') + 5 });
  liveOrgs().forEach((o) => votes.push({ who: o.id, vote: orgVote(o, res), weight: share(o.id) + 5 }));
  const yes = votes.filter((v) => v.vote === 'yes').reduce((s, v) => s + v.weight, 0);
  const no = votes.filter((v) => v.vote === 'no').reduce((s, v) => s + v.weight, 0);
  return { votes, yes: Math.round(yes), no: Math.round(no) };
}
function applyResolution(res, passed, tally) {
  const nm = (w) => (w === 'player' ? G.org.name : orgDef(w).name);
  log(`🏛 World Council: "${res.title}" ${passed ? 'PASSED' : 'FAILED'} (${tally.yes}–${tally.no}).`, passed ? 'peace' : 'info');
  if (res.sponsor === 'player') G.org.influence += passed ? 5 : 0;
  if (!passed) return;
  if (res.type === 'mandate') addInf(res.region, res.sponsor, 25);
  if (res.type === 'authority') Object.keys(G.world).forEach((r) => addInf(r, res.sponsor, 5));
  if (res.type === 'sanctions') {
    if (res.target === 'player') { G.org.funds -= 20; G.org.oversight -= 5; Object.keys(G.world).forEach((r) => addInf(r, 'player', -4)); log('📉 Sanctions hit you: -$20M, -5 oversight, influence lost worldwide.', 'bad'); }
    else { const o = G.orgs[res.target]; o.power = Math.round(o.power * 0.85); Object.keys(G.world).forEach((r) => addInf(r, res.target, -6)); checkCollapse(o); }
  }
  if (res.type === 'accords') { G.flags.accordsDone = true; G.org.oversight += 8; G.org.approval += 4; liveOrgs().forEach((o) => (o.growth = Math.max(0.02, o.growth - 0.005))); G.orgs.okoro.attitude -= 10; }
  // players who voted against a sponsor annoy them
  tally.votes.forEach((v) => { if (v.who === 'player' || res.sponsor === 'player') return; });
  if (res.sponsor !== 'player' && G.council.playerVote === 'no' && G.orgs[res.sponsor]) G.orgs[res.sponsor].attitude -= 8;
  if (res.sponsor !== 'player' && G.council.playerVote === 'yes' && G.orgs[res.sponsor]) { G.orgs[res.sponsor].attitude += 6; if (G.orgs[res.sponsor].status === 'coalition') G.orgs[res.sponsor].loyalty += 8; }
}
function lobby(oid, vote) {
  const o = G.orgs[oid];
  if (G.org.influence < 15) return 'Need 15 influence.';
  G.org.influence -= 15;
  if (rnd() < clamp((o.attitude + 60) / 100, 0.1, 0.9)) { o.lobby = vote; return `${orgDef(oid).name} will vote ${vote.toUpperCase()}.`; }
  o.attitude -= 3; return `${orgDef(oid).name} wasn't persuaded.`;
}
function proposeResolution(type, arg) {
  if (G.org.influence < 30) return 'Need 30 influence.';
  G.org.influence -= 30;
  const res = { type, sponsor: 'player' };
  if (type === 'mandate') { res.region = arg; res.title = `Security mandate for ${WORLD_REGIONS[arg].name} goes to ${G.org.name}`; }
  if (type === 'sanctions') { res.target = arg; res.title = `Sanctions against ${orgDef(arg).name}`; }
  if (type === 'authority') res.title = `Global Response Authority for ${G.org.name}`;
  G.council.res = res; G.council.playerVote = 'yes'; liveOrgs().forEach((o) => (o.lobby = null));
  return 'Your resolution is on the agenda.';
}

// ---------------- Campaign ----------------
function onResearch(id) {
  if (id === 'serum1' && !G.flags.bulwark) { G.flags.bulwark = true; addHero({ type: 'soldier', spec: 'commando', alias: 'Bulwark', name: 'Maj. Jack Halloran', power: 70, traits: ['Tank'], bio: 'The first super soldier. Still the best.' }); log('🛡 Project Vanguard succeeds: Bulwark, the first super soldier, joins the roster.', 'good'); }
  if (id === 'orbital' && G.phase >= 4) G.flags.orbitalReady = true;
  if (id === 'pacifier') { addHero({ type: 'construct', special: 'pacifier', alias: 'The Pacifier', name: "Faith's counterweight, rebuilt", power: 1500, traits: ['Tank', 'Tactician'], bio: 'Nobody knows whether the original was a being, a weapon or a force. Yours is all three. It exists to stop Rage from reaching his peak.' }); unlock('pacifier'); }
  if (id === 'xeno') unlock('sweat', 'prime');
}

function setPhase(p) {
  if (G.phase >= p) return;
  G.phase = p; G.phaseStart[p] = G.turn;
  log(`🔓 CLEARANCE LEVEL ${p}: ${PHASES[p].name}. ${PHASES[p].blurb}`, 'story');
  G.pending.push({ id: 'phase', p });
}

function phaseChecks() {
  G.flags.ladyNear = G.incidents.some((i) => i.villain === 'cryinglady');
  if (G.phase === 1 && has('serum1')) setPhase(2);
  if (G.phase === 2 && G.fac.beacon >= 1) {
    setPhase(3);
    spawnLead('special', { map: 'us', region: 'southeast', title: 'The fastest man alive keeps showing up before 911 calls finish ringing', cand: { type: 'abnormal', alias: 'Vroom', name: 'Earth-born speedster', power: 230, traits: ['Speedster', 'Leader'], stats: [1.15, 0.9, 1.3], bio: 'His whole identity is speed and momentum: rushing in before anyone else. Never takes his headphones off.', special: 'vroom' }, diff: 0, intel: 1, deadline: 8, investigated: true });
  }
  if (G.phase === 3 && G.fac.hangar >= 1) goGlobal();
  if (G.phase === 4 && G.turn - G.phaseStart[4] === 3 && !G.flags.veyron) {
    G.flags.veyron = true;
    spawnLead('special', { map: 'world', region: 'eeurope', title: 'Shepherds in the Greek hills report a giant, half man and half horse, standing guard over their villages', cand: { type: 'abnormal', alias: 'Veyron', name: 'The Centaur', power: 520, traits: ['Leader', 'Tank'], stats: [1.35, 0.9, 0.8], bio: 'A centaur warrior with a spear and a weathered cloak. He watches the sky and says little.', special: 'veyron' }, diff: 0.15, intel: 2, deadline: 8, investigated: true });
  }
  if (G.phase === 4 && G.turn - G.phaseStart[4] === 6 && !G.flags.helix) { G.flags.helix = true; G.pending.push({ id: 'helix' }); }
  if (G.phase === 4 && (share('player') >= 22 || G.turn - G.phaseStart[4] >= 16)) { setPhase(5); G.pending.push({ id: 'wardens' }); }
  if (G.phase === 5 && ((has('orbital') && G.fac.hangar >= 3) || G.turn - G.phaseStart[5] >= 22)) setPhase(6);
  if (G.phase === 6) {
    const t = G.turn - G.phaseStart[6];
    if (t === 2) spawnLead('galactic', { id: 'mercy' });
    if (t === 5) spawnLead('galactic', { id: 'hope' });
    if (t === 8) spawnLead('galactic', { id: 'enden' });
    if (has('fold') && !G.flags.sealSpawned) { G.flags.sealSpawned = true; G.incidents.push({ id: nid('i'), kind: 'alien', map: 'space', region: 'sealed', seal: true, title: 'Break the seal of the Sealed Realm: the First Viking has been raging inside for eons', threat: 3800, deadline: 8, spawned: G.turn }); }
    if ((G.nets.weeping && G.nets.weeping.done) || t >= 20) { G.flags.phase7Villains = true; setPhase(7); }
  }
  if (G.phase === 7 && G.flags.faithFallen && G.devourerETA === null) { G.devourerETA = 10; log('🌑 With Faith broken, something worse is coming: Grief and Rage, together. They reach Earth in 10 turns.', 'story'); }
}

function hopeDied(h) {
  log(pick(['Hope tripped over his own robe on the way to a press conference, and did not get up.', 'Hope was hit by a falling vending machine. Nobody could believe it.', 'Hope choked on an olive at a state dinner.', 'Hope was struck down in the field. Physically, he was only ever mortal.']), 'bad');
}

// Mercy erases an act from reality: removes a case as though it never happened.
function mercyErase(incId) {
  const m = findSpecial('mercy');
  if (!m || m.injury > 0) return 'Mercy is not available.';
  if (G.flags.mercyUsedTurn === G.turn) return 'Mercy can only erase one act per turn.';
  const inc = G.incidents.find((i) => i.id === incId);
  if (!inc || inc.final || inc.villain === 'cryinglady' || inc.villain === 'faith') return 'Some things are too large even for Mercy to erase.';
  G.incidents = G.incidents.filter((i) => i !== inc);
  heroes().forEach((h) => { if (h.assign && h.assign.kind === 'inc' && h.assign.id === incId) h.assign = null; });
  G.flags.mercyUsedTurn = G.turn; G.mercyErasures++;
  if (inc.villain && G.villains[inc.villain]) G.villains[inc.villain].status = 'dormant';
  let msg = `Mercy erased "${inc.title}" from reality. Nobody remembers it happened. Something in her goes blank.`;
  if (G.mercyErasures >= 3 && rnd() < (G.mercyErasures - 2) * 0.25) {
    m.status = 'gone'; m.assign = null;
    makeCustomVillain('blank', 'Blank', Math.round(heroPower(m) * 1.4), 'world', 'What is left of Mercy after she erased too much of herself: a mindless void that consumes without choice.');
    spawnVillainIncident('blank'); unlock('blank');
    msg = 'Mercy erased one act too many. She is gone. In her place is Blank.';
  }
  log('🕳 ' + msg, 'story');
  return msg;
}

// Hope grants wishes, but only ones that align with God's will. Wishing for himself frees Faith.
const WISHES = {
  heal: { label: 'Heal everyone', desc: 'All injuries are healed.' },
  protect: { label: 'Protect the people', desc: '+10 approval. Crime drops by 15 across the United States.' },
  bless: { label: 'Bless a hero', desc: 'Your strongest non-Prime hero gains +50% power permanently.' },
  self: { label: 'Wish for himself', desc: 'Hope becomes an immortal Prime-tier powerhouse. Faith grows 40% stronger.' },
};
function hopeWish(kind) {
  const h = findSpecial('hope');
  if (!h) return 'Hope is not with you.';
  if (G.hopeCd > G.turn) return `Hope needs ${G.hopeCd - G.turn} more turns.`;
  G.hopeCd = G.turn + 6;
  if (kind === 'heal') heroes().forEach((x) => (x.injury = 0));
  if (kind === 'protect') { G.org.approval = clamp(G.org.approval + 10, 0, 100); Object.values(G.us).forEach((r) => (r.crime = clamp(r.crime - 15, 0, 100))); }
  if (kind === 'bless') { const t = heroes().filter((x) => x.type !== 'galactic').sort((a, b) => heroPower(b) - heroPower(a))[0]; if (t) t.power = Math.round(t.power * 1.5); }
  if (kind === 'self') { h.power = 5000; h.fragile = false; h.ascended = true; h.traits = Array.from(new Set(h.traits.concat(['Blaster', 'Immortal']))); G.villains.faith.power = Math.round(G.villains.faith.power * 1.4); log("✨ Hope wished for himself. Somewhere, Faith felt the crack in his restraint and grew stronger.", 'warn'); }
  const msg = `Hope granted a wish: ${WISHES[kind].label}.`;
  log('✨ ' + msg, 'good');
  return msg;
}

// Rage: neither hero nor villain. Arrives when defenders have fallen.
function rageArrives(inc) {
  unlock('rage');
  const half = has('pacifier');
  G.org.approval -= half ? 3 : 6; G.org.oversight -= half ? 2 : 4;
  if (inc.map === 'us') G.us[inc.region].crime = clamp(G.us[inc.region].crime + (half ? 10 : 25), 0, 100);
  if (inc.map === 'world') Object.keys(G.world).forEach((r) => addInf(r, 'player', half ? -1 : -3));
  return `💢 RAGE ARRIVED. The defenders had fallen, so he came. The threat is gone, and so is most of ${placeName(inc.map, inc.region)}.${half ? ' The Pacifier forced him to hold back.' : ''}`;
}

function awardRelic() {
  G.relics = G.relics || [];
  const r = RELICS.find((x) => !G.relics.includes(x.id));
  if (!r) return '';
  const h = heroes().filter((x) => !x.relic).sort((a, b) => heroPower(b) - heroPower(a))[0];
  if (!h) return '';
  G.relics.push(r.id); h.relic = r.name; h.power = Math.round(h.power * r.mult); if (!h.traits.includes(r.trait)) h.traits.push(r.trait);
  return ` ${h.alias} now carries ${r.name}.`;
}

function goGlobal() {
  setPhase(4);
  log('🌍 Your Hangar can reach the world. Rival institutions are operating overseas, and the World Council is convening.', 'story');
  liveOrgsAll().forEach((o) => { o.discovered = true; addInf(orgDef(o.id).home, o.id, 40); addInf(pick(Object.keys(G.world)), o.id, 10); addInf(pick(Object.keys(G.world)), o.id, 8); });
  addInf('namerica', 'player', 45);
  G.council = { next: G.turn + 6, res: newResolution(), playerVote: null };
}
function liveOrgsAll() { return Object.values(G.orgs); }

function cosmicTick() {
  if (G.flags.devourerDown && !G.over) { G.over = { type: 'ascendant', win: true, turn: G.turn }; return; }
  if (G.devourerETA === null || G.flags.devourerDown) return;
  if (G.devourerETA > 0) {
    G.devourerETA--;
    if (G.devourerETA === 0 && !G.flags.devourerArrived) {
      G.flags.devourerArrived = true;
      G.villains.cataclysm = { status: 'active', power: CATACLYSM.power, returnTurn: 0, escapes: 0 };
      G.incidents.push({ id: nid('i'), kind: 'villain', villain: 'cataclysm', map: 'world', region: 'namerica', title: 'GRIEF AND RAGE, THE CATACLYSM LOVERS, HAVE COME FOR EARTH', threat: CATACLYSM.power, deadline: 4, spawned: G.turn, final: true });
      log('🌑 GRIEF AND RAGE HAVE REACHED EARTH. You have 4 turns.', 'bad');
      unlock('siblings');
    }
  }
}

function autosave() { try { localStorage.setItem('ascendant_auto', JSON.stringify(G)); } catch (e) { /* storage unavailable */ } }
function saveGame() { try { localStorage.setItem('ascendant_manual', JSON.stringify(G)); return true; } catch (e) { return false; } }
function loadGame(slot) { try { const s = localStorage.getItem('ascendant_' + slot); if (!s) return false; const g = JSON.parse(s); if (g.v !== 4) return false; G = g; return true; } catch (e) { return false; } }
function hasSave(slot) { try { return !!localStorage.getItem('ascendant_' + slot); } catch (e) { return false; } }

// ---------------- Prisoners ----------------
function prisonerAction(vid, act) {
  const p = G.prisoners.find((x) => x.vid === vid); if (!p) return 'Gone.';
  const v = villainDef(vid), st = G.villains[vid];
  if (act === 'transfer') {
    G.prisoners = G.prisoners.filter((x) => x !== p); st.status = 'defeated'; G.org.oversight = clamp(G.org.oversight + 2, 0, 100);
    return `${v.alias} was transferred to a federal supermax. +2 oversight.`;
  }
  if (act === 'reform') {
    if (G.org.intel < 2) return 'Need 2 intel.';
    if (p.tried === G.turn) return 'Give them time. Try again next turn.';
    G.org.intel -= 2; p.tried = G.turn;
    if (heroes().length >= rosterCap()) return 'Your roster is full.';
    const ch = clamp(0.12 + (G.turn - p.since) * 0.03 + (heroes().some((h) => h.traits.includes('Psychic')) ? 0.15 : 0), 0.05, 0.6);
    if (rnd() < ch) {
      G.prisoners = G.prisoners.filter((x) => x !== p); st.status = 'defeated';
      if (v.fromHero && G.heroes[v.fromHero]) { const o = G.heroes[v.fromHero]; o.status = 'ok'; o.injury = 2; o.name = 'Reformed'; o.traits = Array.from(new Set(o.traits.concat(['Unstable']))); o.wavering = 0; o.joined = G.turn; G.org.approval = clamp(G.org.approval - 2, 0, 100); return `${v.alias} came home. Keep an eye on them.`; }
      addHero({ type: 'abnormal', alias: v.alias, name: 'Reformed', power: Math.round(st.power * 0.8), traits: ['Unstable'], bio: `${v.bio} Now working off their sentence.` });
      G.org.approval = clamp(G.org.approval - 2, 0, 100);
      return `${v.alias} agreed to work for you. The press is not thrilled.`;
    }
    return `${v.alias} refused (${Math.round(ch * 100)}% chance).`;
  }
}

// ---------------- Advisor / auto-assign ----------------
// Assigns idle heroes greedily to the board. Used by the "Auto-assign" button and the simulator.
function autoAssign() {
  const idle = () => heroes().filter((h) => (!h.assign || h.assign.kind === 'train') && h.injury === 0 && h.rank !== 'director');
  const prio = { intel: 2, villain: 0, cosmic: 0, rival: 1, coalition: 1, alien: 1, disaster: 2, abnormal: 2, raid: 2, crime: 3, salvage: 4 };
  const incs = G.incidents.filter((i) => !incidentHeroes(i).length).sort((a, b) => (a.final ? -1 : 0) - (b.final ? -1 : 0) || a.deadline - b.deadline || prio[a.kind] - prio[b.kind]);
  let assigned = 0;
  for (const inc of incs) {
    if (activeMissions() >= missionCap()) break;
    const pool = idle().filter((h) => canReach(h, inc.map, inc.region) && canTake(h, inc) && (h.fatigue || 0) <= 80).sort((a, b) => statPower(b, inc.kind) - statPower(a, inc.kind));
    const th = effThreat(inc);
    const team = [];
    for (const h of pool) { if (successChance(teamPower(team, inc), th) >= 0.8) break; team.push(h); }
    if (successChance(teamPower(team, inc), th) < 0.6) continue;
    // drop surplus heroes, weakest-first removal of the strongest that isn't needed
    for (const h of team.slice()) { const t2 = team.filter((x) => x !== h); if (t2.length && successChance(teamPower(t2, inc), th) >= 0.8) team.splice(team.indexOf(h), 1); }
    team.forEach((h) => assignHero(h.id, 'inc', inc.id));
    assigned++;
  }
  for (const l of G.leads) {
    if (leadHeroes(l).length || activeMissions() >= missionCap()) continue;
    const c = idle().filter((h) => canReach(h, l.map, l.region)).sort((a, b) => recruitChance(l, [b]) - recruitChance(l, [a]))[0];
    if (c && !assignHero(c.id, 'lead', l.id)) assigned++;
  }
  if (G.fac.training >= 1) idle().forEach((h) => { if (!h.assign && (h.fatigue || 0) < 50) assignHero(h.id, 'train'); });
  return assigned;
}
