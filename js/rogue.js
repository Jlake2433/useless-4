// ============================================================
//  ASCENDANT — heroes going rogue
//  B-List heroes (the unstable Corrupted Offshoots and burned-out
//  super soldiers) can lose faith in you. They waver first, which
//  gives you a few turns to bring them back. Ignore it and they
//  turn villain.
// ============================================================

const WAVER_TURNS = 3;
const WAVER_REASONS = [
  'keeps asking why the people they save still look at them like a monster',
  'has stopped showing up to briefings',
  'was seen drinking alone at a bar near HQ three nights running',
  'says the government only keeps them around as a weapon',
  'got a visit from someone the cameras could not identify',
  'blames command for the last teammate we lost',
  'has started saying the villains might have a point',
];
const ROGUE_REASONS = [
  'decided the people they protected were never going to accept them',
  'got tired of taking orders from people who could never do what they do',
  'was promised freedom by someone who did not ask them to wear a uniform',
  'could not forgive command for the friends they buried',
];

function rogueEligible(h) {
  if (h.status !== 'ok' || h.special || h.rank) return false;
  if (!['abnormal', 'soldier'].includes(h.type)) return false;
  return tierOf(heroPower(h) / (h.injury ? 0.5 : 1)) === 2; // B-List
}

function waverChance(h) {
  let p = 0.004;
  if (h.traits.includes('Unstable')) p *= 2.5;
  if (h.name === 'Reformed') p *= 2;
  if (G.org.approval < 40) p *= 1.5;
  if (G.org.funds < 0) p *= 1.5;
  if (G.turn - (h.lastMission || h.joined) > 8) p *= 1.5; // feels unused
  return p;
}

function startWavering(h, reason) {
  if (h.wavering) return;
  h.wavering = WAVER_TURNS;
  log(`⚠ ${h.alias} is wavering: ${reason || pick(WAVER_REASONS)}. Talk them down from their Roster card, or win a mission with them, within ${WAVER_TURNS} turns.`, 'warn');
}

// Called each turn
function rogueTick() {
  heroes().forEach((h) => {
    if (h.wavering) {
      h.wavering--;
      if (h.wavering <= 0) goRogue(h);
      return;
    }
    if (rogueEligible(h) && rnd() < waverChance(h)) startWavering(h);
  });
}

// A teammate died beside them: B-List survivors may start to waver
function griefCheck(team) {
  team.forEach((h) => { if (rogueEligible(h) && !h.wavering && rnd() < 0.1) startWavering(h, 'blames command for the teammate who just died beside them'); });
}

// Winning a mission together brings a wavering hero back
function rogueMissionWin(team) {
  team.forEach((h) => {
    h.lastMission = G.turn;
    if (h.wavering && h.status === 'ok') { h.wavering = 0; log(`🤝 ${h.alias} found their purpose again after the win.`, 'good'); }
  });
}

function talkDown(hid) {
  const h = G.heroes[hid];
  if (!h || !h.wavering) return 'Nothing to talk about.';
  if (h.talked === G.turn) return 'You already talked this turn. Give them time.';
  if (G.org.influence < 8) return 'Need 8 influence.';
  G.org.influence -= 8; h.talked = G.turn;
  const d = director(), cap = captains()[0];
  let ch = 0.5 + (d ? 0.15 : 0) + (cap ? 0.1 : 0) + (G.org.approval - 50) / 200 - (h.traits.includes('Unstable') ? 0.15 : 0);
  ch = clamp(ch, 0.1, 0.9);
  if (rnd() < ch) {
    h.wavering = 0;
    const who = d ? `Director ${d.alias.replace(/^(Agent|Major)\s+/, '')}` : cap ? `Captain ${cap.alias.replace(/^(Agent|Major)\s+/, '')}` : 'You';
    log(`🤝 ${who} sat down with ${h.alias}. They're staying.`, 'good');
    return `${h.alias} is staying. (${Math.round(ch * 100)}% chance)`;
  }
  return `${h.alias} wouldn't hear it (${Math.round(ch * 100)}% chance). Try again next turn, or win a mission with them.`;
}

function goRogue(h) {
  h.status = 'rogue'; h.assign = null; h.wavering = 0; h.rogueTurn = G.turn;
  const vid = 'rogue_' + h.id;
  const reason = pick(ROGUE_REASONS);
  makeCustomVillain(vid, h.alias, Math.round(heroPower(h) * 1.3), G.phase >= 4 ? 'world' : 'us',
    `Once one of ours. ${h.alias} ${reason}, walked out with everything they knew about us, and came back as an enemy.`);
  G.customVillains[vid].fromHero = h.id;
  h.rogueVillain = vid;
  spawnVillainIncident(vid);
  G.org.approval = clamp(G.org.approval - 4, 0, 100);
  G.org.oversight = clamp(G.org.oversight - 3, 0, 100);
  G.pending.push({ id: 'rogue', hid: h.id, reason });
  log(`💔 ${h.alias} has gone rogue and is now a villain.`, 'bad');
}
