// ============================================================
//  Engine: state, rules, combat, economy, diplomacy
// ============================================================

let G = null; // the whole game state (plain JSON, so it can be saved)

const rnd = () => Math.random();
const rint = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const shuffle = (arr) => {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};

const ADJ = {};
REGION_DEFS.forEach((r) => (ADJ[r.id] = []));
ADJ_PAIRS.forEach(([a, b]) => { ADJ[a].push(b); ADJ[b].push(a); });
const EARTH_IDS = REGION_DEFS.filter((r) => !r.cosmic).map((r) => r.id);
const regionDef = (id) => REGION_DEFS.find((r) => r.id === id);

// ---------------- Lookups ----------------
const F = (id) => G.factions[id];
const R = (id) => G.regions[id];
const C = (id) => G.chars[id];
const player = () => G.factions[G.player];
const isPlayer = (fid) => fid === G.player;
const fname = (fid) => (fid ? (G.factions[fid] ? G.factions[fid].name : fid) : 'Independent');
const aliveFactions = () => Object.values(G.factions).filter((f) => f.alive);
const regionsOf = (fid) => Object.values(G.regions).filter((r) => r.owner === fid);
const earthRegionsOf = (fid) => regionsOf(fid).filter((r) => !r.cosmic);
const charsOf = (fid) => Object.values(G.chars).filter((c) => c.faction === fid && c.status !== 'dead' && c.status !== 'sealed');
const activeChars = (fid) => charsOf(fid).filter((c) => c.status === 'ok');
const freeAgents = () => Object.values(G.chars).filter((c) => !c.faction && c.status === 'ok' && c.region && R(c.region).unlocked);
const prisonersHeldBy = (fid) => Object.values(G.chars).filter((c) => c.status === 'captured' && c.captor === fid);

function compat(a, b) {
  if (a === b) return 1;
  if (a === 'anti' || b === 'anti') return 0;
  return -1;
}

function charPower(c) {
  let p = c.power * (1 + 0.1 * (c.level - 1));
  if (c.injury > 0) p *= 0.6;
  return Math.round(p);
}

function rosterPower(fid) {
  return activeChars(fid).reduce((s, c) => s + charPower(c), 0);
}

function garrisonEff(r) {
  return Math.round(r.garrison * (r.owner ? 0.5 + r.stability / 200 : 1));
}

function log(text, opts = {}) {
  const entry = { turn: G.turn, text, kind: opts.kind || 'info', mine: !!opts.mine };
  G.log.push(entry);
  if (G.log.length > 600) G.log.shift();
  if (opts.mine) G.report.push(entry);
}

// ---------------- Diplomacy helpers ----------------
const dk = (a, b) => (a < b ? a + '|' + b : b + '|' + a);
function dip(a, b) {
  const k = dk(a, b);
  if (!G.dip[k]) G.dip[k] = { rel: baseRel(a, b), status: 'peace' };
  return G.dip[k];
}
function baseRel(a, b) {
  if (a === 'void' || b === 'void') return -100;
  const c = compat(F(a).align, F(b).align);
  return c === 1 ? 25 : c === 0 ? 0 : -30;
}
const statusOf = (a, b) => (a === b ? 'self' : dip(a, b).status);
const atWar = (a, b) => a && b && a !== b && statusOf(a, b) === 'war';
const allied = (a, b) => a && b && a !== b && statusOf(a, b) === 'ally';
function changeRel(a, b, d) { if (!a || !b || a === b || !G.factions[a] || !G.factions[b]) return; const x = dip(a, b); x.rel = clamp(x.rel + d, -100, 100); }
function setStatus(a, b, s) { if (a === 'void' || b === 'void') s = 'war'; dip(a, b).status = s; }
const alliesOf = (fid) => aliveFactions().filter((f) => allied(fid, f.id)).map((f) => f.id);

function declareWar(a, b, quiet) {
  if (atWar(a, b)) return;
  const wasAlly = allied(a, b);
  setStatus(a, b, 'war');
  changeRel(a, b, -30);
  if (wasAlly) {
    F(a).renown = Math.max(0, F(a).renown - 15);
    aliveFactions().forEach((f) => { if (f.id !== a && f.id !== b) changeRel(a, f.id, -10); });
  }
  if (!quiet) log(`⚔ ${fname(a)} declared war on ${fname(b)}${wasAlly ? ' — betraying their coalition!' : '.'}`, { kind: 'war', mine: isPlayer(a) || isPlayer(b) });
}

// ---------------- Character creation ----------------
function makeChar(def) {
  const [id, alias, name, align, tier, power, traits, faction, region, bio] = def;
  return {
    id, alias, name, align, tier, power, traits: traits.slice(), faction, region, bio,
    status: 'ok', injury: 0, xp: 0, level: 1, loyalty: faction ? 72 : 50,
    order: { type: 'idle', target: null }, banish: 0, captor: null, capturedTurn: 0, kills: 0,
    generated: false, recruitTried: 0,
  };
}

function genName() {
  return pick(NAME_PARTS.pre) + pick(NAME_PARTS.suf);
}

function generateChar(opts) {
  const align = opts.align || pick(['hero', 'villain', 'anti']);
  const tier = opts.tier || (rnd() < 0.7 ? 1 : 2);
  const base = { 1: rint(14, 22), 2: rint(32, 46), 3: rint(58, 72), 4: rint(120, 150) }[tier];
  const traits = [];
  const nTraits = tier >= 3 ? 2 : 1;
  while (traits.length < nTraits) { const t = pick(RANDOM_TRAITS); if (!traits.includes(t)) traits.push(t); }
  if (align === 'hero' && traits.includes('Merciless')) traits.splice(traits.indexOf('Merciless'), 1, 'Code');
  if (align === 'villain' && traits.includes('Code')) traits.splice(traits.indexOf('Code'), 1, 'Merciless');
  const id = 'g' + (G.nextId++);
  const c = makeChar([id, opts.alias || genName(), opts.name || pick(NAME_PARTS.first) + ' ' + pick(NAME_PARTS.last), align, tier, opts.power || base, traits, opts.faction || null, opts.region || null, opts.bio || 'Awakened by the Ember.']);
  c.generated = true;
  if (opts.faction) c.loyalty = 65;
  G.chars[id] = c;
  return c;
}

// ---------------- New game ----------------
function newGame(startChoice, customName) {
  G = {
    version: 1, turn: 1, player: null, factions: {}, chars: {}, regions: {}, dip: {}, log: [], report: [],
    flags: {}, peaceStreak: 0, falls: 0, over: null, continued: false, nextId: 1, pending: [], voidPact: 0,
    dipUsed: {}, stats: { kills: 0, captured: 0, conquered: 0, lost: 0, deaths: 0 },
  };
  REGION_DEFS.forEach((d) => {
    G.regions[d.id] = { id: d.id, name: d.name, cosmic: !!d.cosmic, owner: null, stability: 50, garrison: d.garrison, unlocked: !d.cosmic };
  });
  FACTION_DEFS.forEach((d) => {
    G.factions[d.id] = {
      id: d.id, name: d.name, align: d.align, color: d.color, perk: d.perk, aggression: d.aggression,
      leader: d.leader, funds: 150, influence: 30, renown: d.align === 'hero' ? 25 : d.align === 'anti' ? 10 : 0,
      infamy: d.align === 'villain' ? 25 : d.align === 'anti' ? 10 : 0, alive: !d.hidden, homeless: false, isPlayer: false,
    };
    d.regions.forEach((rid) => { G.regions[rid].owner = d.id; G.regions[rid].stability = 60; });
  });
  CHAR_DEFS.forEach((def) => { G.chars[def[0]] = makeChar(def); });

  if (startChoice.startsWith('indie:')) {
    const lid = startChoice.slice(6);
    const L = C(lid);
    const f = {
      id: 'indie', name: customName || `${L.alias}'s Circle`, align: L.align, color: '#22c55e', perk: 'Self-Made', aggression: 0.5,
      leader: lid, funds: 220, influence: 40, renown: L.align === 'hero' ? 20 : 8, infamy: L.align === 'villain' ? 20 : 8,
      alive: true, homeless: false, isPlayer: true,
    };
    G.factions.indie = f;
    L.faction = 'indie'; L.loyalty = 100; L.region = null;
    const home = R(lid === 'atlas' ? 'sahel' : lid === 'nephthys' ? 'nile' : lid === 'kalira' ? 'monsoon' : 'atlantica');
    home.owner = 'indie'; home.stability = 65;
    // a loyal sidekick
    generateChar({ align: L.align === 'villain' ? 'villain' : L.align, tier: 2, faction: 'indie', bio: `${L.alias}'s oldest friend.` }).loyalty = 85;
    generateChar({ align: L.align, tier: 1, faction: 'indie', bio: 'A recruit who believed the speeches.' });
    G.player = 'indie';
  } else {
    G.player = startChoice;
    if (customName) G.factions[startChoice].name = customName;
  }
  player().isPlayer = true;
  // leader loyalty
  Object.values(G.factions).forEach((f) => { if (C(f.leader)) C(f.leader).loyalty = 100; });

  // starting diplomacy
  const ids = Object.keys(G.factions);
  ids.forEach((a) => ids.forEach((b) => { if (a < b) dip(a, b); }));
  if (G.factions.sentinel.alive) setStatus('sentinel', 'obsidian', 'war'), changeRel('sentinel', 'obsidian', -30);
  setStatus('wardens', 'crimson', 'war'); changeRel('wardens', 'crimson', -30);
  setStatus('sentinel', 'dawnstar', 'ally'); changeRel('sentinel', 'dawnstar', 35);

  G.pending.push({ id: 'prologue' });
  log('The Accord is dead. The Age of Ember begins.', { kind: 'story', mine: true });
  defaultOrders();
}

function defaultOrders() {
  // Give player's idle chars a sensible default: defend their first region
  const mine = regionsOf(G.player);
  activeChars(G.player).forEach((c) => {
    if (c.order.type === 'idle' && mine.length) c.order = { type: 'defend', target: mine[0].id };
  });
}

// ---------------- Reachability ----------------
function reachable(fid, rid, flyer) {
  const r = R(rid);
  if (!r.unlocked) return false;
  const f = F(fid);
  if (fid === 'void') return true; // rifts can open anywhere
  if (f.homeless) return !r.cosmic || r.id === 'luna';
  if (flyer && !r.cosmic) return true;
  const friendly = (x) => R(x).owner === fid || allied(fid, R(x).owner);
  return ADJ[rid].some((n) => R(n).unlocked && friendly(n));
}

function canAttack(fid, rid, flyer) {
  const r = R(rid);
  if (!r.unlocked || r.owner === fid) return false;
  if (r.owner && allied(fid, r.owner)) return false;
  if (r.owner === 'void' && fid !== 'void' && G.voidPact > 0 && isPlayer(fid)) return false;
  return reachable(fid, rid, flyer);
}

// valid targets for a given character & order type (used by the UI and validation)
function validTargets(c, type) {
  const fid = c.faction;
  const flyer = c.traits.includes('Flyer');
  const all = Object.values(G.regions).filter((r) => r.unlocked);
  switch (type) {
    case 'attack': return all.filter((r) => canAttack(fid, r.id, flyer)).map((r) => r.id);
    case 'defend': case 'patrol': return all.filter((r) => r.owner === fid).map((r) => r.id);
    case 'scheme': return all.filter((r) => r.owner !== fid && !allied(fid, r.owner)).map((r) => r.id);
    case 'recruit': return freeAgents().map((a) => a.id);
    default: return [];
  }
}

function validateOrders(fid) {
  charsOf(fid).forEach((c) => {
    if (c.status !== 'ok') { c.order = { type: 'idle', target: null }; return; }
    const o = c.order;
    if (['attack', 'defend', 'patrol', 'scheme', 'recruit'].includes(o.type)) {
      if (!validTargets(c, o.type).includes(o.target)) {
        // an attack on a region we now own becomes a defence of it
        if (o.type === 'attack' && R(o.target) && R(o.target).owner === fid) c.order = { type: 'defend', target: o.target };
        else c.order = { type: 'idle', target: null };
      }
    }
  });
}

// ---------------- Combat ----------------
function teamPower(chars, ctx) {
  // ctx: {attacking, region, vsVoid, fid}
  let mult = 1;
  if (chars.some((c) => c.traits.includes('Leader'))) mult += 0.1;
  if (chars.some((c) => c.traits.includes('Tactician'))) mult += 0.08;
  if (ctx.attacking && ctx.fid && F(ctx.fid) && F(ctx.fid).perk === 'Dominion') mult += 0.1;
  let sum = 0;
  chars.forEach((c) => {
    let p = charPower(c);
    if (ctx.attacking && c.traits.includes('Brute')) p *= 1.15;
    if (!ctx.attacking && c.traits.includes('Tank')) p *= 1.15;
    if (!ctx.attacking && c.traits.includes('Tech')) p *= 1.1;
    if (c.traits.includes('Swift')) p *= 1.05;
    if (c.traits.includes('Mystic') && (ctx.region.cosmic || ctx.vsVoid)) p *= 1.25;
    sum += p;
  });
  return sum * mult;
}

function charLabel(c) { return `${c.alias}`; }

// Resolve one fight. Returns {attWon, survivorsAtt, survivorsDef, text}
function battle(attFid, attackers, defFid, defenders, garrison, region, kind) {
  const vsVoidA = defFid === 'void';
  const vsVoidD = attFid === 'void';
  const aP = teamPower(attackers, { attacking: true, region, vsVoid: vsVoidA, fid: attFid }) * (0.8 + rnd() * 0.4);
  const dP = (teamPower(defenders, { attacking: false, region, vsVoid: vsVoidD, fid: defFid }) + garrison) * (0.8 + rnd() * 0.4);
  const attWon = aP > dP;
  const margin = Math.abs(aP - dP) / Math.max(aP, dP, 1);
  const lines = [];
  const casualties = (losers, loserFid, winners, winnerFid, lost) => {
    let killMult = 1;
    if (winners.some((c) => c.traits.includes('Merciless'))) killMult *= 1.5;
    if (winners.some((c) => c.traits.includes('Code'))) killMult *= 0.4;
    if (winnerFid === 'void') killMult *= 1.25;
    const healer = losers.some((c) => c.traits.includes('Healer'));
    const survivors = [];
    losers.forEach((c) => {
      const tankMod = c.traits.includes('Tank') ? 0.5 : 1;
      let deathP = lost ? TIER_DEATH[c.tier] * (0.6 + margin) * killMult * tankMod : TIER_DEATH[c.tier] * 0.08 * killMult * tankMod;
      if (c.generated && c.faction === 'void') deathP = lost ? 0.6 : 0.05;
      const evasive = c.traits.includes('Swift') || c.traits.includes('Stealth');
      if (rnd() < deathP || (c.tier === 4 && lost && rnd() < 0.35)) {
        if (c.tier === 4 || c.traits.includes('Immortal')) {
          c.status = 'banished'; c.banish = c.id === 'hollowking' ? 4 : 3; c.order = { type: 'idle', target: null };
          lines.push(`🌀 ${charLabel(c)} was banished from this reality (${c.banish} turns).`);
        } else {
          killChar(c, winnerFid, winners);
          lines.push(`💀 ${charLabel(c)} (${fname(loserFid)}) was KILLED.`);
        }
        return;
      }
      if (lost && winnerFid && winnerFid !== 'void' && !c.generated) {
        let capP = 0.2 * (evasive ? 0.5 : 1) * (F(winnerFid).perk === 'Shadows' ? 2 : 1);
        if (rnd() < capP) {
          c.status = 'captured'; c.captor = winnerFid; c.capturedTurn = G.turn; c.order = { type: 'idle', target: null };
          G.stats.captured += isPlayer(winnerFid) ? 1 : 0;
          lines.push(`⛓ ${charLabel(c)} was CAPTURED by ${fname(winnerFid)}.`);
          return;
        }
      }
      const injP = lost ? 0.55 : 0.15;
      if (rnd() < injP * (healer ? 0.5 : 1)) {
        c.injury = Math.max(c.injury, lost ? rint(2, 4) : rint(1, 2)) - (healer ? 1 : 0);
        if (c.injury > 0) lines.push(`🩸 ${charLabel(c)} was injured (${c.injury} turns).`);
      }
      survivors.push(c);
    });
    return survivors;
  };
  let sA, sD;
  if (attWon) {
    sD = casualties(defenders, defFid, attackers, attFid, true);
    sA = casualties(attackers, attFid, defenders, defFid, false);
  } else {
    sA = casualties(attackers, attFid, defenders, defFid, true);
    sD = casualties(defenders, defFid, attackers, attFid, false);
  }
  const xpGain = (cs, won) => cs.forEach((c) => { if (c.status === 'ok') gainXp(c, won ? 22 : 10); c.loyalty = clamp(c.loyalty + (won ? 3 : -2), 0, 100); });
  xpGain(attackers, attWon); xpGain(defenders, !attWon);
  return { attWon, aP: Math.round(aP), dP: Math.round(dP), survivorsAtt: sA.filter((c) => c.status === 'ok'), survivorsDef: sD.filter((c) => c.status === 'ok'), lines };
}

function killChar(c, killerFid, killers) {
  c.status = 'dead'; c.order = { type: 'idle', target: null }; c.diedTurn = G.turn;
  if (killerFid && isPlayer(killerFid)) G.stats.kills++;
  if (isPlayer(c.faction)) G.stats.deaths++;
  if (killers) killers.forEach((k) => { k.kills++; });
  if (killerFid && F(killerFid)) F(killerFid).infamy += killers && killers.some((k) => k.traits.includes('Merciless')) ? 3 : 1;
  if (c.faction && c.faction !== 'void' && killerFid && F(killerFid)) changeRel(c.faction, killerFid, -12);
  if (c.generated && c.faction === 'void') delete G.chars[c.id];
}

function gainXp(c, amt) {
  if (c.faction && F(c.faction) && F(c.faction).perk === 'Self-Made') amt = Math.round(amt * 1.3);
  c.xp += amt;
  while (c.level < 6 && c.xp >= c.level * 50) {
    c.xp -= c.level * 50; c.level++;
    if (isPlayer(c.faction)) log(`⭐ ${c.alias} reached level ${c.level}.`, { kind: 'good', mine: true });
  }
}

function captureRegion(r, fid) {
  const old = r.owner;
  r.owner = fid;
  r.garrison = Math.round(regionDef(r.id).garrison * 0.5);
  r.stability = Math.max(F(fid).perk === 'Dominion' ? 35 : 15, r.stability - 20);
  F(fid).homeless = false;
  if (isPlayer(fid)) G.stats.conquered++;
  if (old && isPlayer(old)) G.stats.lost++;
  if (old) {
    // liberate prisoners the old owner was holding from the conqueror (and its allies)
    prisonersHeldBy(old).forEach((p) => {
      if (p.faction === fid || allied(fid, p.faction)) {
        p.status = 'ok'; p.captor = null; p.injury = Math.max(p.injury, 1);
        log(`🔓 ${p.alias} was liberated from ${fname(old)}'s cells in ${r.name}.`, { kind: 'good', mine: isPlayer(p.faction) || isPlayer(fid) });
      }
    });
  }
  const f = F(fid);
  if (fid !== 'void') {
    if (old === 'void') { f.renown += 8; }
    else if (!old) { f.infamy += f.align === 'hero' ? 0 : 2; }
    else { f.infamy += 3; if (f.align === 'hero' && F(old).align === 'villain') f.renown += 5; }
  }
}

// ---------------- Turn resolution ----------------
function endTurn() {
  if (G.over && !G.continued) return;
  G.report = [];
  G.dipUsed = {};
  aliveFactions().forEach((f) => { if (!f.isPlayer) aiOrders(f); });
  aliveFactions().forEach((f) => validateOrders(f.id));

  resolveSimpleOrders();
  resolveRecruits();
  resolveSchemes();
  resolveAttacks();
  resolvePatrols();
  economy();
  prisonerAI();
  loyalty();
  regionDrift();
  aiDiplomacy();
  checkFactions();

  G.turn++;
  if (G.voidPact > 0) G.voidPact--;
  storyEvents();
  randomEvent();
  checkVictory();
  aliveFactions().forEach((f) => validateOrders(f.id));
  defaultOrders();
  saveGame('autosave');
}

function ordersOf(type) {
  return Object.values(G.chars).filter((c) => c.faction && c.status === 'ok' && c.order.type === type && F(c.faction).alive);
}

function resolveSimpleOrders() {
  ordersOf('train').forEach((c) => gainXp(c, 25));
  // healing & banishment timers handled in economy/loyalty step
}

function recruitChance(recruiters, agent, fid) {
  const f = F(fid);
  let ch = 0.35 + 0.1 * (recruiters.length - 1);
  recruiters.forEach((r) => { if (r.traits.includes('Stealth') || r.traits.includes('Leader')) ch += 0.08; ch += (r.tier - 1) * 0.03; });
  ch += compat(agent.align, f.align) * 0.22;
  const rep = agent.align === 'hero' ? (f.renown - f.infamy) / 250 : agent.align === 'villain' ? (f.infamy - f.renown) / 250 : (f.renown + f.infamy) / 400;
  ch += clamp(rep, -0.2, 0.2);
  ch -= (agent.tier - 1) * 0.09;
  if (f.perk === 'Shadows') ch += 0.15;
  if (agent.id === 'atlas' && f.align !== 'hero') ch -= 0.5;
  return clamp(ch, 0.03, 0.92);
}
const recruitCost = (agent) => agent.tier * 30 + (agent.tier === 4 ? 60 : 0);

function resolveRecruits() {
  const byAgent = {};
  ordersOf('recruit').forEach((c) => {
    const k = c.order.target;
    byAgent[k] = byAgent[k] || {};
    (byAgent[k][c.faction] = byAgent[k][c.faction] || []).push(c);
  });
  Object.entries(byAgent).forEach(([aid, byF]) => {
    const agent = C(aid);
    if (!agent || agent.faction || agent.status !== 'ok') return;
    let best = null;
    Object.entries(byF).forEach(([fid, rs]) => {
      const f = F(fid);
      const cost = recruitCost(agent);
      if (f.funds < cost) { if (isPlayer(fid)) log(`💸 Not enough funds to sign ${agent.alias} (${cost} needed).`, { kind: 'bad', mine: true }); return; }
      const roll = rnd();
      const ch = recruitChance(rs, agent, fid);
      if (roll < ch && (!best || roll / ch < best.score)) best = { fid, score: roll / ch, cost };
      else if (isPlayer(fid)) log(`✋ ${agent.alias} turned down your offer.`, { kind: 'bad', mine: true });
    });
    if (best) {
      F(best.fid).funds -= best.cost;
      agent.faction = best.fid; agent.region = null; agent.loyalty = 55; agent.order = { type: 'idle', target: null };
      log(`🤝 ${agent.alias} (${TIER_NAMES[agent.tier]} ${ALIGN_LABEL[agent.align]}) joined ${fname(best.fid)}.`, { kind: isPlayer(best.fid) ? 'good' : 'info', mine: isPlayer(best.fid) || agent.tier >= 3 });
    }
  });
}

function resolveSchemes() {
  ordersOf('scheme').forEach((c) => {
    if (c.status !== 'ok') return;
    const r = R(c.order.target);
    const f = F(c.faction);
    const stealth = c.traits.includes('Stealth');
    // detection by patrols
    if (r.owner) {
      const patrols = Object.values(G.chars).filter((p) => p.faction === r.owner && p.status === 'ok' && p.order.type === 'patrol' && p.order.target === r.id);
      if (patrols.length && rnd() < (stealth ? 0.3 : 0.6)) {
        const res = battle(r.owner, patrols, c.faction, [c], 0, r, 'scheme');
        // here "attackers" are the patrol
        const mine = isPlayer(c.faction) || isPlayer(r.owner);
        log(`🔦 ${c.alias}'s scheme in ${r.name} was discovered by ${fname(r.owner)} patrols! ${res.attWon ? 'The patrol won.' : `${c.alias} fought their way out.`} ${res.lines.join(' ')}`, { kind: 'battle', mine });
        changeRel(r.owner, c.faction, -8);
        return;
      }
    }
    let ch = 0.6 + (stealth ? 0.2 : 0) + (f.perk === 'Shadows' ? 0.15 : 0);
    if (rnd() < ch) {
      r.stability = clamp(r.stability - 10, 0, 100);
      const infl = 6 + c.tier * 2;
      f.influence += infl;
      f.infamy += 1;
      let stolen = 0;
      if (r.owner && r.owner !== c.faction) {
        const o = F(r.owner);
        stolen = Math.min(o.funds > 0 ? o.funds : 0, rint(12, 25) * c.tier * (f.perk === 'Racket' ? 2 : 1));
        o.funds -= stolen; f.funds += stolen;
        changeRel(r.owner, c.faction, -3);
      }
      log(`🕸 ${c.alias} schemed in ${r.name}: +${infl} influence${stolen ? `, stole ${stolen} funds from ${fname(r.owner)}` : ''}, stability -10.`, { kind: 'info', mine: isPlayer(c.faction) || isPlayer(r.owner) });
    } else if (isPlayer(c.faction)) {
      log(`🕸 ${c.alias}'s scheme in ${r.name} came to nothing.`, { mine: true });
    }
  });
}

function resolveAttacks() {
  const groups = {}; // region -> fid -> chars
  ordersOf('attack').forEach((c) => {
    const t = c.order.target;
    groups[t] = groups[t] || {};
    (groups[t][c.faction] = groups[t][c.faction] || []).push(c);
  });
  shuffle(Object.keys(groups)).forEach((rid) => {
    const r = R(rid);
    let defenders = Object.values(G.chars).filter((c) => r.owner && c.faction === r.owner && c.status === 'ok' && (c.order.type === 'defend' || c.order.type === 'patrol') && c.order.target === rid);
    shuffle(Object.keys(groups[rid])).forEach((fid) => {
      const team = groups[rid][fid].filter((c) => c.status === 'ok');
      if (!team.length || !F(fid).alive) return;
      if (r.owner === fid || (r.owner && allied(fid, r.owner))) return;
      const flyer = team.some((c) => c.traits.includes('Flyer'));
      if (!reachable(fid, rid, flyer)) {
        if (isPlayer(fid)) log(`🚫 Your strike team couldn't reach ${r.name}.`, { mine: true });
        return;
      }
      const owner = r.owner;
      if (owner && !atWar(fid, owner)) declareWar(fid, owner);
      const res = battle(fid, team, owner, defenders, garrisonEff(r), r, 'attack');
      const mine = isPlayer(fid) || isPlayer(owner);
      const who = team.map(charLabel).join(', ');
      const vs = defenders.length ? defenders.map(charLabel).join(', ') + (r.garrison ? ' + garrison' : '') : owner ? `${fname(owner)}'s garrison` : 'local defenders';
      let head;
      if (res.attWon) {
        captureRegion(r, fid);
        head = `⚔ ${fname(fid)} (${who}) CAPTURED ${r.name} from ${owner ? fname(owner) : 'local forces'} [${res.aP} vs ${res.dP}].`;
        defenders = res.survivorsAtt;
        // surviving attackers now hold the region
        res.survivorsAtt.forEach((c) => { c.order = { type: 'defend', target: rid }; });
      } else {
        head = `🛡 ${owner ? fname(owner) : 'Local forces'} (${vs}) held ${r.name} against ${fname(fid)} (${who}) [${res.aP} vs ${res.dP}].`;
        defenders = res.survivorsDef;
        r.garrison = Math.max(10, r.garrison - rint(5, 15));
      }
      r.stability = clamp(r.stability - 8, 0, 100);
      log(head + (res.lines.length ? ' ' + res.lines.join(' ') : ''), { kind: 'battle', mine: mine || (fid === 'void' && !r.cosmic) });
    });
  });
}

function resolvePatrols() {
  ordersOf('patrol').forEach((c) => {
    const r = R(c.order.target);
    if (r.owner !== c.faction) return;
    const f = F(c.faction);
    r.stability = clamp(r.stability + (f.perk === 'Beacon' ? 12 : 8), 0, 100);
    if (c.align === 'hero') f.renown += 1;
    gainXp(c, 6);
  });
  ordersOf('defend').forEach((c) => gainXp(c, 3));
}

function income(fid) {
  const f = F(fid);
  let funds = 0, inf = 0;
  regionsOf(fid).forEach((r) => {
    const d = regionDef(r.id);
    funds += d.funds * (0.5 + r.stability / 100);
    inf += d.inf;
  });
  if (f.homeless) { funds += 25; inf += 3; }
  if (f.perk === 'Racket') funds *= 1.25;
  if (f.perk === 'Unity') inf += 3 * alliesOf(fid).length;
  inf += alliesOf(fid).length;
  inf += Math.floor((f.renown + f.infamy) / 40);
  const upkeep = charsOf(fid).filter((c) => c.status !== 'captured').reduce((s, c) => s + (c.generated && c.faction === 'void' ? 0 : TIER_UPKEEP[c.tier]), 0);
  return { funds: Math.round(funds), inf: Math.round(inf), upkeep };
}

function economy() {
  aliveFactions().forEach((f) => {
    const inc = income(f.id);
    f.funds += inc.funds - inc.upkeep;
    f.influence += inc.inf;
    if (f.id === 'void') f.funds = Math.max(f.funds, 0);
    if (f.funds < 0 && isPlayer(f.id)) log(`💸 You can't make payroll! Your people are losing faith (funds ${f.funds}).`, { kind: 'bad', mine: true });
    // AI fortifies with spare cash
    if (!f.isPlayer && f.funds > 220) {
      const rs = regionsOf(f.id).sort((a, b) => a.garrison - b.garrison);
      if (rs.length && rs[0].garrison < 120) { rs[0].garrison += 25; f.funds -= 60; }
    }
  });
  // Hollow Host spawns
  const v = F('void');
  if (v.alive) {
    const spawned = Object.values(G.chars).filter((c) => c.faction === 'void' && c.generated && c.status !== 'dead').length;
    const n = G.turn >= 24 ? 2 : 1;
    for (let i = 0; i < n && spawned + i < 10; i++) {
      generateChar({ align: 'villain', tier: 1, faction: 'void', alias: 'Voidborn', name: 'Hollow thrall', power: rint(18, 24), bio: 'A husk filled with nothing.' }).traits = ['Merciless'];
    }
  }
  // healing and banishment
  Object.values(G.chars).forEach((c) => {
    if (c.status === 'dead' || c.status === 'sealed' || c.status === 'captured') return;
    if (c.injury > 0) {
      let heal = 1 + (c.order.type === 'rest' ? 1 : 0);
      if (c.faction && charsOf(c.faction).some((h) => h.traits.includes('Healer') && h.status === 'ok' && h !== c)) heal += 1;
      c.injury = Math.max(0, c.injury - heal);
    }
    if (c.status === 'banished') {
      c.banish--;
      if (c.banish <= 0) {
        c.status = 'ok'; c.injury = 1;
        log(`🌀 ${c.alias} has returned from banishment.`, { kind: 'info', mine: isPlayer(c.faction) || c.id === 'hollowking' });
        if (c.faction && !F(c.faction).alive) { c.faction = null; c.region = pick(EARTH_IDS); }
      }
    }
  });
}

function prisonerAI() {
  Object.values(G.chars).filter((c) => c.status === 'captured').forEach((p) => {
    const captor = F(p.captor);
    if (!captor || !captor.alive) { releasePrisoner(p, true); return; }
    if (captor.isPlayer) return;
    const held = G.turn - p.capturedTurn;
    if (captor.align === 'hero') {
      if (held >= 3) { releasePrisoner(p); changeRel(captor.id, p.faction, 10); }
    } else {
      const roll = rnd();
      if (compat(p.align, captor.align) >= 0 && roll < 0.2) {
        p.faction = captor.id; p.status = 'ok'; p.captor = null; p.loyalty = 40;
        log(`🔁 ${p.alias} broke under ${captor.name}'s pressure and switched sides.`, { kind: 'bad', mine: true });
      } else if (roll < 0.28 && C(captor.leader) && C(captor.leader).traits.includes('Merciless') && held >= 2) {
        const owner = p.faction;
        killChar(p, captor.id, null);
        log(`☠ ${captor.name} executed their prisoner ${p.alias} (${fname(owner)}).`, { kind: 'bad', mine: true });
        if (owner) changeRel(owner, captor.id, -30);
      } else if (held >= 6) {
        releasePrisoner(p);
      }
    }
  });
}

function releasePrisoner(p, freedByCollapse) {
  p.status = 'ok'; p.captor = null;
  if (!p.faction || !F(p.faction).alive) { p.faction = null; p.region = pick(EARTH_IDS); }
  log(`🔓 ${p.alias} was ${freedByCollapse ? 'freed when their captors collapsed' : 'released'}.`, { mine: isPlayer(p.faction) });
}

function loyalty() {
  aliveFactions().forEach((f) => {
    if (f.id === 'void') return;
    charsOf(f.id).filter((c) => c.status === 'ok' || c.status === 'banished').forEach((c) => {
      if (c.id === f.leader) { c.loyalty = 100; return; }
      let d = 0;
      if (c.align === 'hero') d += f.infamy > f.renown + 10 ? -4 : 1;
      if (c.align === 'villain') d += f.renown > f.infamy + 40 ? -2 : 1;
      if (c.align === 'anti') d += 1;
      if (f.funds < 0) d -= 5;
      if (compat(c.align, f.align) < 0) d -= 1;
      c.loyalty = clamp(c.loyalty + d, 0, 100);
      if (c.loyalty < 25 && rnd() < 0.25 && c.status === 'ok') {
        c.faction = null; c.region = pick(EARTH_IDS); c.order = { type: 'idle', target: null }; c.loyalty = 50;
        log(`🚪 ${c.alias} lost faith in ${f.name} and walked out. They were last seen in ${R(c.region).name}.`, { kind: 'bad', mine: f.isPlayer || c.tier >= 3 });
      }
    });
  });
}

function regionDrift() {
  Object.values(G.regions).forEach((r) => {
    if (!r.unlocked) return;
    if (!r.owner) { r.stability += Math.sign(50 - r.stability); r.garrison = Math.min(regionDef(r.id).garrison, r.garrison + 3); return; }
    const f = F(r.owner);
    r.stability += f.renown >= f.infamy ? 1 : -1;
    r.stability += Math.sign(55 - r.stability);
    if (r.owner === 'void' && !r.cosmic) r.stability -= 2; // the Void hollows out what it holds
    r.stability = clamp(r.stability, 0, 100);
    if (r.stability < 15 && rnd() < (r.owner === 'void' ? 0.1 : 0.15)) {
      log(`🔥 ${r.name} rose in revolt and threw out ${f.name}!`, { kind: 'bad', mine: f.isPlayer });
      r.owner = null; r.stability = 40; r.garrison = Math.round(regionDef(r.id).garrison * 0.6);
    }
  });
}

// ---------------- AI ----------------
function estDefense(r) {
  let est = garrisonEff(r);
  if (r.owner) {
    const n = Math.max(1, regionsOf(r.owner).length);
    est += (rosterPower(r.owner) / n) * 0.45;
  }
  return est;
}

function isThreatened(r, fid) {
  if (G.flags.voidRaids && fid !== 'void' && !r.cosmic) return true;
  return ADJ[r.id].some((n) => { const o = R(n).owner; return o && o !== fid && (atWar(fid, o) || F(o).aggression > 0.7 && !allied(fid, o)); });
}

function aiOrders(f) {
  const roster = activeChars(f.id);
  roster.forEach((c) => (c.order = { type: 'idle', target: null }));
  let avail = [];
  roster.forEach((c) => { if (c.injury >= 2) c.order = { type: 'rest' }; else avail.push(c); });
  const mine = regionsOf(f.id);

  // Defence
  const threatened = shuffle(mine.filter((r) => isThreatened(r, f.id))).sort((a, b) => regionDef(b.id).funds - regionDef(a.id).funds);
  let defSlots = Math.ceil(avail.length * (f.id === 'void' ? 0.25 : 0.4));
  if (f.id === 'void') {
    const hk = C('hollowking');
    if (hk && hk.status === 'ok' && R('throne').owner === 'void' && rnd() < 0.7) { hk.order = { type: 'defend', target: 'throne' }; avail = avail.filter((c) => c !== hk); }
  }
  for (const r of threatened) {
    if (defSlots <= 0 || !avail.length) break;
    avail.sort((a, b) => (b.traits.includes('Tank') - a.traits.includes('Tank')) || (charPower(a) - charPower(b)));
    const d = avail.find((c) => c.tier <= 3) || avail[0];
    d.order = { type: f.align === 'hero' ? 'patrol' : 'defend', target: r.id };
    avail = avail.filter((c) => c !== d);
    defSlots--;
  }

  // Attacks
  const targets = [];
  Object.values(G.regions).forEach((r) => {
    if (!canAttack(f.id, r.id, avail.some((c) => c.traits.includes('Flyer')))) return;
    if (f.id === 'void' && r.cosmic && r.owner !== null) { /* Void retakes cosmic too */ }
    if (f.id === 'void' && !G.flags.voidRaids && !r.cosmic) return;
    let want = 1;
    if (r.owner) {
      if (!atWar(f.id, r.owner)) {
        if (r.owner === 'void') want = 1;
        else if (f.aggression > 0.6 && dip(f.id, r.owner).rel < -35) want = 0.7;
        else return;
      } else want = 1.3;
      if (f.align === 'hero' && F(r.owner).align === 'villain') want += 0.4;
      if (r.owner === 'void') want += f.align === 'hero' ? 0.8 : 0.4;
    } else {
      want = f.align === 'hero' ? 0.6 : 1.1;
      if (r.cosmic) want += 0.3;
    }
    if (f.id === 'void' && G.voidPact > 0 && isPlayer(r.owner)) return;
    want += regionDef(r.id).funds / 60;
    targets.push({ r, want, est: estDefense(r) });
  });
  targets.sort((a, b) => b.want - b.est / 150 - (a.want - a.est / 150));
  let attacks = 0;
  const maxAttacks = f.id === 'void' ? (G.turn >= 24 ? 2 : 1) : (f.homeless || mine.length === 0 ? 1 : f.aggression > 0.6 ? 2 : 1);
  for (const t of targets) {
    if (attacks >= maxAttacks || avail.length === 0) break;
    if (rnd() > 0.35 + f.aggression * 0.6 && !f.homeless) continue;
    const need = t.est * (1.45 - f.aggression * 0.35);
    const pool = avail.slice().sort((a, b) => charPower(b) - charPower(a));
    const team = []; let pow = 0;
    for (const c of pool) {
      if (pow >= need) break;
      if (t.r.cosmic === false && !reachable(f.id, t.r.id, false) && !c.traits.includes('Flyer') && !team.some((x) => x.traits.includes('Flyer'))) continue;
      team.push(c); pow += teamPower([c], { attacking: true, region: t.r, vsVoid: t.r.owner === 'void', fid: f.id });
    }
    if (pow >= need && team.length) {
      team.forEach((c) => (c.order = { type: 'attack', target: t.r.id }));
      avail = avail.filter((c) => !team.includes(c));
      attacks++;
    }
  }

  // Everyone else
  const agents = freeAgents().filter((a) => compat(a.align, f.align) >= 0 && f.funds > recruitCost(a) + 40);
  avail.forEach((c) => {
    const lowest = mine.slice().sort((a, b) => a.stability - b.stability)[0];
    if (f.id === 'void') { if (lowest) c.order = { type: 'defend', target: pick(mine).id }; return; }
    if (agents.length && rnd() < 0.3) { c.order = { type: 'recruit', target: pick(agents).id }; return; }
    const roll = rnd();
    if (f.align === 'hero') {
      if (lowest && roll < 0.75) c.order = { type: 'patrol', target: lowest.id };
      else c.order = { type: 'train' };
    } else {
      const schemeTargets = Object.values(G.regions).filter((r) => r.unlocked && r.owner !== f.id && !allied(f.id, r.owner) && !r.cosmic);
      if (roll < (f.align === 'villain' ? 0.45 : 0.3) && schemeTargets.length) c.order = { type: 'scheme', target: pick(schemeTargets).id };
      else if (lowest && roll < 0.8) c.order = { type: lowest.stability < 40 ? 'patrol' : 'defend', target: lowest.id };
      else c.order = { type: 'train' };
    }
  });
}

function aiDiplomacy() {
  const fs = aliveFactions().filter((f) => f.id !== 'void');
  let offered = false;
  for (let i = 0; i < fs.length; i++) for (let j = i + 1; j < fs.length; j++) {
    const a = fs[i], b = fs[j];
    const d = dip(a.id, b.id);
    const base = baseRel(a.id, b.id);
    if (G.turn % 2 === 0) d.rel += Math.sign(base - d.rel);
    if (d.status === 'war') d.rel = Math.max(-100, d.rel - 1);
    if (a.isPlayer || b.isPlayer) {
      const ai = a.isPlayer ? b : a;
      const pl = a.isPlayer ? a : b;
      if (offered) continue;
      if (d.status === 'war' && d.rel > -25 && rnd() < 0.25) {
        G.pending.push({ id: 'peaceOffer', fid: ai.id }); offered = true;
      } else if (d.status === 'peace' && d.rel > 55 && compat(ai.align, pl.align) >= 0 && rnd() < 0.2) {
        G.pending.push({ id: 'allyOffer', fid: ai.id }); offered = true;
      } else if (d.status === 'peace' && d.rel < -50 && rnd() < ai.aggression * 0.2) {
        declareWar(ai.id, pl.id);
      }
      continue;
    }
    const aggr = Math.max(a.aggression, b.aggression);
    if (d.status === 'war' && (d.rel > -15 || rnd() < 0.04)) { setStatus(a.id, b.id, 'peace'); d.rel += 15; log(`🕊 ${a.name} and ${b.name} signed a ceasefire.`, { kind: 'peace' }); }
    else if (d.status === 'peace' && d.rel < -40 && rnd() < aggr * 0.2) declareWar(aggr === a.aggression ? a.id : b.id, aggr === a.aggression ? b.id : a.id);
    else if (d.status === 'peace' && d.rel > 50 && compat(a.align, b.align) >= 0 && rnd() < 0.15) { setStatus(a.id, b.id, 'ally'); log(`🤝 ${a.name} and ${b.name} formed a coalition.`, { kind: 'peace' }); }
    else if (d.status === 'ally' && d.rel < 15) { setStatus(a.id, b.id, 'peace'); log(`💔 The coalition between ${a.name} and ${b.name} has dissolved.`); }
  }
  // common enemy: the Void pushes everyone closer together
  if (F('void').alive) fs.forEach((a) => fs.forEach((b) => { if (a.id < b.id && rnd() < 0.3) changeRel(a.id, b.id, 1); }));
}

// ---------------- Faction status ----------------
function checkFactions() {
  aliveFactions().forEach((f) => {
    const regs = regionsOf(f.id).length;
    const people = charsOf(f.id).filter((c) => c.status !== 'captured').length;
    if (regs === 0 && !f.homeless) {
      f.homeless = true;
      if (f.isPlayer) {
        G.falls++;
        G.pending.push({ id: 'fallen' });
        log(`🏚 ${f.name} has lost its last territory. Survivors flee to a hidden base.`, { kind: 'bad', mine: true });
      } else if (f.id !== 'void') log(`🏚 ${f.name} has been driven out of its last territory.`, { kind: 'war' });
    }
    if (f.isPlayer) {
      if (people === 0) {
        // Legacy: someone always picks up the mantle
        const L = C(f.leader);
        const succ = generateChar({ align: f.align, tier: 2, faction: f.id, alias: (L ? L.alias.replace(/ (II|III|IV)$/, '') : 'Phoenix') + ' ' + (['II', 'III', 'IV', 'V'][clamp(G.falls - 1, 0, 3)]), bio: `Took up the mantle after everyone else fell.` });
        succ.loyalty = 100; f.leader = succ.id; f.funds = Math.max(f.funds, 120);
        G.pending.push({ id: 'legacy', cid: succ.id });
      }
      return;
    }
    if (f.id === 'void') {
      if (regs === 0) {
        f.alive = false;
        charsOf('void').forEach((c) => {
          if (c.id === 'hollowking') { c.status = 'sealed'; }
          else if (c.generated) delete G.chars[c.id];
          else { c.faction = null; c.region = pick(EARTH_IDS); c.status = 'ok'; c.injury = 2; }
        });
        G.flags.voidDefeated = true;
        G.pending.push({ id: 'voidFalls' });
        log('👑 The Throne of the Void has fallen. The Hollow King is sealed away!', { kind: 'story', mine: true });
      }
      return;
    }
    if (regs === 0 && people === 0) {
      f.alive = false;
      prisonersHeldBy(f.id).forEach((p) => releasePrisoner(p, true));
      log(`☠ ${f.name} has been wiped out.`, { kind: 'war', mine: true });
    }
  });
}

// ---------------- Victory ----------------
function avgEarthStability() {
  const rs = EARTH_IDS.map(R);
  return Math.round(rs.reduce((s, r) => s + r.stability, 0) / rs.length);
}
function anyWars() {
  const fs = aliveFactions();
  for (let i = 0; i < fs.length; i++) for (let j = i + 1; j < fs.length; j++) if (atWar(fs[i].id, fs[j].id)) return true;
  return false;
}

function victoryProgress() {
  const p = G.player;
  const unlocked = Object.values(G.regions).filter((r) => r.unlocked);
  return {
    domination: { have: earthRegionsOf(p).length, need: EARTH_IDS.length },
    universe: { have: regionsOf(p).length, need: REGION_DEFS.length, allOpen: unlocked.length === REGION_DEFS.length },
    pax: { voidDown: !!G.flags.voidDefeated, streak: G.peaceStreak, needStreak: 5, stab: avgEarthStability(), needStab: 60, wars: anyWars() },
  };
}

function checkVictory() {
  if (G.over && !G.continued) return;
  const p = G.player;
  if (G.flags.voidDefeated && !anyWars() && avgEarthStability() >= 60) G.peaceStreak++;
  else G.peaceStreak = 0;
  const vp = victoryProgress();
  const win = (type) => { if (!G.over || G.over.type !== type) { G.over = { type, win: true, turn: G.turn }; G.continued = false; } };
  if (vp.universe.allOpen && vp.universe.have === vp.universe.need) return win('universe');
  if (vp.domination.have === vp.domination.need && !(G.over && G.over.win)) return win('domination');
  if (vp.pax.voidDown && G.peaceStreak >= 5 && !player().homeless && !(G.over && G.over.win)) return win('pax');
  if (G.over) return;
  // world-ending losses (you may keep playing as the resistance)
  const voidEarth = earthRegionsOf('void').length;
  if (voidEarth >= 8) { G.over = { type: 'hollowdawn', win: false, turn: G.turn }; return; }
  const top = aliveFactions().find((f) => !f.isPlayer && f.id !== 'void' && earthRegionsOf(f.id).length >= 10);
  if (top) G.over = { type: 'conquered', win: false, by: top.id, turn: G.turn };
}

function score() {
  const p = player();
  return regionsOf(G.player).length * 40 + p.renown + p.infamy + charsOf(G.player).reduce((s, c) => s + c.tier * 10 + c.level * 5, 0)
    + G.stats.conquered * 10 + (G.flags.voidDefeated ? 300 : 0) - G.falls * 100 - G.turn;
}

// ---------------- Save / load ----------------
function saveGame(slot) {
  try { localStorage.setItem('aftershock_' + slot, JSON.stringify(G)); return true; } catch (e) { return false; }
}
function loadGame(slot) {
  try {
    const s = localStorage.getItem('aftershock_' + slot);
    if (!s) return false;
    G = JSON.parse(s);
    return true;
  } catch (e) { return false; }
}
function hasSave(slot) { try { return !!localStorage.getItem('aftershock_' + slot); } catch (e) { return false; } }
