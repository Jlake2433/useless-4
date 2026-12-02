// A simple scripted player used by tools/simulate.js for balance testing.
const RESEARCH_ORDER = ['serum1', 'tactics', 'kevlar', 'smartrifle', 'forensics', 'trauma', 'tradecraft', 'beacon', 'optics', 'sigint', 'globalops', 'exo', 'serum2', 'medkit', 'gene', 'suppress', 'stabilize', 'neural', 'ember', 'deepcover', 'counterintel', 'regen', 'cryo', 'orbital', 'exo2', 'serum3', 'amplifiers', 'cloak', 'plasma', 'xeno', 'predictive', 'cellular', 'phase', 'fold', 'vashtitech', 'surveillance', 'pacifier', 'anchor', 'ascension'];
const BUILD_ORDER = ['training', 'rnd', 'containment', 'quarters', 'medical', 'beacon', 'hangar', 'command', 'rnd', 'quarters', 'beacon', 'containment', 'training', 'medical', 'hangar', 'command', 'rnd', 'quarters', 'hangar', 'beacon', 'training', 'containment', 'medical'];

function autoTurn() {
  while (G.pending.length) chooseEvent(0);
  if (!G.research.cur) {
    const r = RESEARCH_ORDER.find((id) => !has(id) && researchAvailable(RESEARCH.find((x) => x.id === id)));
    if (r) startResearch(r);
  }
  for (const id of BUILD_ORDER) {
    if (G.building.length >= 2) break;
    const c = facCost(id);
    if (c && canBuild(id) === null && G.org.funds > c.cost + 10) build(id);
  }
  let guard = 0;
  while (guard++ < 5 && heroes().length < Math.min(rosterCap(), 7) && G.org.funds > 20 && G.phase <= 3) {
    if (hireAgent().indexOf('joins') < 0) break;
  }
  guard = 0;
  while (guard++ < 3 && has('serum1') && G.fac.training >= 1 && G.org.funds > soldierCost() + 25) {
    if (queueSoldier().indexOf('enters') < 0) break;
  }
  if (G.phase >= 4) {
    liveOrgs().forEach((o) => {
      if (o.demand && o.demand.type !== 'aid') fulfillDemand(o.id);
      if (o.status === 'hostile' && G.org.influence > 40) orgAction(o.id, 'peace');
      else if (o.status === 'neutral' && o.attitude >= 35 && G.org.influence > 30) orgAction(o.id, 'coalition');
      else if (o.status === 'neutral' && G.org.influence > 50) orgAction(o.id, 'improve');
    });
    const noOffice = Object.keys(G.world).filter((r) => G.offices.indexOf(r) < 0);
    if (noOffice.length && G.org.funds > 60 && G.org.influence > 25) openOffice(noOffice[0]);
    const big = G.incidents.find((i) => i.final) || G.incidents.slice().sort((a, b) => effThreat(b) - effThreat(a))[0];
    coalition().filter((o) => o.champCd === 0).forEach((o, i) => { if (big && (big.final || i === 0) && effThreat(big) > 500) callAlly(big.id, o.id); });
  }
  if (G.org.funds > 120 && G.research.cur) crashFund();
  G.prisoners.slice().forEach((p) => { if (G.org.intel > 4) prisonerAction(p.vid, 'reform'); });
  const fin = G.incidents.find((i) => i.final || i.villain === 'faith' || i.villain === 'cryinglady');
  if (fin) heroes().filter((h) => h.injury === 0 && canReach(h, fin.map, fin.region)).forEach((h) => { h.assign = null; assignHero(h.id, 'inc', fin.id); });
  if (findSpecial('hope') && G.hopeCd <= G.turn && heroes().filter((h) => h.injury > 0).length >= 3) hopeWish('heal');
  if (!director()) { const d = heroes().filter((h) => h.level >= 3 && h.type === 'agent').sort((a, b) => b.level - a.level)[0]; if (d) promote(d.id, 'director'); }
  heroes().filter((h) => !h.rank && (h.level >= 2 || h.missions >= 3)).sort((a, b) => heroPower(b) - heroPower(a)).forEach((h) => { if (captains().length < captainSlots()) promote(h.id, 'captain'); });
  heroes().filter((h) => h.wavering).forEach((h) => talkDown(h.id));
  // gear: best item per slot for the strongest people
  ['armor', 'weapon', 'gadget'].forEach((slot) => {
    const best = Object.entries(GEAR).filter(([id, g]) => g.slot === slot && has(g.req) && id !== 'medkit' && id !== 'optics').sort((a, b) => b[1].cost - a[1].cost)[0];
    if (!best) return;
    heroes().filter((h) => gearAllowed(h, slot) && h.gear[slot] !== best[0]).sort((a, b) => heroPower(b) - heroPower(a)).slice(0, 8).forEach((h) => {
      if (!(G.armory[best[0]] > 0) && G.org.funds > best[1].cost + 40) buildGear(best[0]);
      if (G.armory[best[0]] > 0) equipGear(h.id, best[0]);
    });
  });
  autoAssign();
  endTurn();
}

function playGame(turns, verbose) {
  newGame('Sim Initiative');
  const phaseAt = {};
  for (let t = 0; t < turns && !G.over; t++) {
    autoTurn();
    if (!phaseAt[G.phase]) phaseAt[G.phase] = G.turn;
    if (verbose && G.turn % 10 === 0) {
      const hp = heroes().map(heroPower);
      console.log(`T${G.turn} P${G.phase} $${G.org.funds} appr ${G.org.approval} ovs ${G.org.oversight} inf ${G.org.influence} heroes ${hp.length} top ${Math.max(...hp)} total ${hp.reduce((a, b) => a + b, 0)} board ${G.incidents.length} share ${G.phase >= 4 ? share('player') : '-'} research ${G.research.done.length} ETA ${G.devourerETA}`);
    }
  }
  while (G.pending.length) chooseEvent(0);
  return JSON.stringify({
    over: G.over, turn: G.turn, phase: G.phase, phaseAt, stats: G.stats, heroes: heroes().length, dead: fallen().length,
    power: heroes().reduce((s, h) => s + heroPower(h), 0), share: G.phase >= 4 ? share('player') : null, faith: G.faith, faithV: G.villains.faith, anchor: has('anchor'), eta: G.devourerETA,
    orgs: Object.values(G.orgs).map((o) => o.id + ':' + o.status[0] + Math.round(o.power)).join(' '),
  });
}
