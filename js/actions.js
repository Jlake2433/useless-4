// ============================================================
//  Player actions (diplomacy, prisoners, region management)
//  Each returns a message string to toast.
// ============================================================

function dipCost(base) { return Math.round(base * (player().perk === 'Unity' ? 0.7 : 1)); }
const DIP_COST = { improve: 15, coalition: 30, peace: 25, broker: 40 };

function dipLocked(key) { return !!G.dipUsed[key]; }
function spendInf(n) { const p = player(); if (p.influence < n) return false; p.influence -= n; return true; }

function actImprove(fid) {
  if (dipLocked('imp' + fid)) return 'Already sent an envoy there this turn.';
  if (!spendInf(dipCost(DIP_COST.improve))) return 'Not enough influence.';
  G.dipUsed['imp' + fid] = true;
  const c = compat(player().align, F(fid).align);
  const d = c === 1 ? 14 : c === 0 ? 11 : 7;
  changeRel(G.player, fid, d);
  return `Relations with ${fname(fid)} improved by ${d}.`;
}

function actCoalition(fid) {
  if (dipLocked('coa' + fid)) return 'They are still considering your last proposal.';
  if (atWar(G.player, fid)) return 'Make peace first.';
  if (!spendInf(dipCost(DIP_COST.coalition))) return 'Not enough influence.';
  G.dipUsed['coa' + fid] = true;
  const d = dip(G.player, fid);
  const c = compat(player().align, F(fid).align);
  const need = c === 1 ? 35 : c === 0 ? 45 : 70;
  if (d.rel >= need) {
    setStatus(G.player, fid, 'ally'); changeRel(G.player, fid, 10);
    log(`🤝 ${fname(fid)} agreed to form a coalition with you.`, { kind: 'peace', mine: true });
    return `${fname(fid)} joined your coalition!`;
  }
  changeRel(G.player, fid, -3);
  return `${fname(fid)} refused. (They need relations of at least ${need}; you're at ${d.rel}.)`;
}

function actPeace(fid) {
  if (dipLocked('pea' + fid)) return 'They already answered this turn.';
  if (!spendInf(dipCost(DIP_COST.peace))) return 'Not enough influence.';
  G.dipUsed['pea' + fid] = true;
  const d = dip(G.player, fid);
  const ratio = (rosterPower(G.player) + regionsOf(G.player).length * 30) / Math.max(1, rosterPower(fid) + regionsOf(fid).length * 30);
  const ch = clamp(0.25 + (d.rel + 30) / 120 + (ratio - 1) * 0.3, 0.05, 0.9);
  if (rnd() < ch) {
    setStatus(G.player, fid, 'peace'); changeRel(G.player, fid, 10);
    log(`🕊 ${fname(fid)} accepted your offer of peace.`, { kind: 'peace', mine: true });
    return `Peace with ${fname(fid)}!`;
  }
  changeRel(G.player, fid, 2);
  return `${fname(fid)} rejected peace (${Math.round(ch * 100)}% chance).`;
}

function actWar(fid) {
  declareWar(G.player, fid);
  return `You are now at war with ${fname(fid)}.`;
}

function actLeave(fid) {
  setStatus(G.player, fid, 'peace'); changeRel(G.player, fid, -15);
  log(`💔 You left your coalition with ${fname(fid)}.`, { mine: true });
  return 'Coalition dissolved.';
}

function actBroker(a, b) {
  if (!a || !b || a === b) return 'Pick two different factions.';
  if (!atWar(a, b)) return 'Those two are not at war.';
  if (a === 'void' || b === 'void') return 'The Void does not negotiate.';
  if (dipLocked('bro' + dk(a, b))) return 'Already tried this turn.';
  if (!spendInf(dipCost(DIP_COST.broker))) return 'Not enough influence.';
  G.dipUsed['bro' + dk(a, b)] = true;
  const p = player();
  const ch = clamp(0.3 + p.renown / 250 + (dip(G.player, a).rel + dip(G.player, b).rel) / 400, 0.05, 0.9);
  if (rnd() < ch) {
    setStatus(a, b, 'peace'); changeRel(a, b, 20);
    changeRel(G.player, a, 8); changeRel(G.player, b, 8); p.renown += 6;
    log(`🕊 You brokered peace between ${fname(a)} and ${fname(b)}.`, { kind: 'peace', mine: true });
    return 'Peace brokered! +6 renown.';
  }
  return `The talks collapsed (${Math.round(ch * 100)}% chance).`;
}

// ---------------- Prisoners ----------------
function actRelease(cid) {
  const c = C(cid); const owner = c.faction;
  releasePrisoner(c);
  player().renown += 5;
  if (owner && F(owner) && F(owner).alive) changeRel(G.player, owner, 15);
  return `${c.alias} was released. +5 renown.`;
}
function actRansom(cid) {
  const c = C(cid); const o = c.faction && F(c.faction);
  if (!o || !o.alive) return 'There is no one left to pay for them.';
  const amt = c.tier * 45;
  if (o.funds < amt) return `${o.name} can't afford it (${amt} needed).`;
  o.funds -= amt; player().funds += amt;
  releasePrisoner(c);
  changeRel(G.player, o.id, 5);
  return `Ransomed ${c.alias} back to ${o.name} for ${amt} funds.`;
}
function prisonerRecruitChance(c) {
  return clamp(0.3 + compat(c.align, player().align) * 0.25 - c.loyalty / 300 + (G.turn - c.capturedTurn) * 0.04, 0.03, 0.85);
}
function actConvert(cid) {
  const c = C(cid);
  if (c.recruitTried === G.turn) return 'They need time to think. Try again next turn.';
  c.recruitTried = G.turn;
  const ch = prisonerRecruitChance(c);
  if (rnd() < ch) {
    const old = c.faction;
    c.faction = G.player; c.status = 'ok'; c.captor = null; c.loyalty = 45; c.order = { type: 'idle', target: null };
    if (old && F(old)) changeRel(G.player, old, -15);
    log(`🔁 ${c.alias} joined you after their capture.`, { kind: 'good', mine: true });
    return `${c.alias} has switched sides!`;
  }
  c.loyalty = Math.max(0, c.loyalty - 10);
  return `${c.alias} refused (${Math.round(ch * 100)}%). Their resolve is weakening.`;
}
function actExecute(cid) {
  const c = C(cid); const owner = c.faction; const p = player();
  killChar(c, G.player, null);
  p.infamy += 10; p.renown = Math.max(0, p.renown - 10);
  if (owner && F(owner)) changeRel(G.player, owner, -40);
  charsOf(G.player).forEach((m) => { m.loyalty = clamp(m.loyalty + (m.align === 'hero' ? -15 : m.align === 'villain' ? 3 : -2), 0, 100); });
  log(`☠ You executed ${c.alias}.`, { kind: 'bad', mine: true });
  return `${c.alias} is dead. The world will remember this.`;
}
function actPayRansom(cid) {
  const c = C(cid); const cost = c.tier * 50; const p = player();
  if (p.funds < cost) return `You need ${cost} funds.`;
  p.funds -= cost; F(c.captor).funds += cost;
  const capt = c.captor;
  c.status = 'ok'; c.captor = null;
  changeRel(G.player, capt, 5);
  log(`💰 You paid ${cost} to free ${c.alias} from ${fname(capt)}.`, { mine: true });
  return `${c.alias} is coming home.`;
}

// ---------------- Regions ----------------
function fortifyCost() { return charsOf(G.player).some((c) => c.traits.includes('Tech') && c.status === 'ok') ? 40 : 55; }
function actFortify(rid) {
  const r = R(rid); const p = player(); const cost = fortifyCost();
  if (r.owner !== G.player) return 'Not your region.';
  if (r.garrison >= 160) return 'The garrison is already at maximum.';
  if (p.funds < cost) return `Need ${cost} funds.`;
  p.funds -= cost; r.garrison += 25;
  return `${r.name} fortified (+25 garrison).`;
}
function actRelief(rid) {
  const r = R(rid); const p = player();
  if (r.owner !== G.player) return 'Not your region.';
  if (p.funds < 35) return 'Need 35 funds.';
  p.funds -= 35; r.stability = clamp(r.stability + 12, 0, 100); p.renown += 1;
  return `Relief sent to ${r.name} (+12 stability).`;
}
function actDismiss(cid) {
  const c = C(cid);
  if (c.id === player().leader) return 'You cannot dismiss your leader.';
  c.faction = null; c.region = pick(regionsOf(G.player).map((r) => r.id).concat(EARTH_IDS)); c.order = { type: 'idle', target: null };
  return `${c.alias} left your faction.`;
}
