// ============================================================
//  ASCENDANT — boss trails and comic-book showdowns
//  Powerful bosses never appear at random: you uncover a trail of
//  their people, link by link, up to them. Boss fights play out as
//  a short comic.
// ============================================================

const BOSSES = {
  pinstripe: {
    phase: 3, map: 'us', name: 'Pinstripe', power: 480,
    intro: {
      title: 'Somebody Is Organizing the Streets',
      text: `<p>The robberies have a pattern now. The same fences, the same getaway routes, and the same cut taken off the top. Street crews that used to fight each other are suddenly working together.</p>
<p>Someone is running the city's crime like a business. Nobody will say his name. Your analysts have a lead on the crews at the bottom of the ladder. Follow it up.</p>`,
    },
    steps: [
      { title: 'Organized corner crews moving black-market serum in {city}', threat: [70, 120], clue: 'One of the dealers carried a business card: a pinstripe embossed on black, and no name.' },
      { title: 'The syndicate\'s bookkeeper is laundering money through a {city} pawn shop', threat: [120, 180], clue: 'The ledgers show payments to someone called "the Collector". Every debt gets collected, with a hammer.' },
      { villain: 'grudge', title: 'Grudge, the Collector, is breaking legs in {city}', clue: 'Grudge never talks. He doesn\'t have to. His phone has one number saved, labeled "The Office".' },
      { boss: true, title: 'SHOWDOWN: Pinstripe\'s penthouse office in {city}' },
    ],
    quotes: {
      open: ['"You\'re late. I had a feeling you\'d come."', '"Sit down. Let\'s talk business before we talk broken bones."', '"Everybody in this city owes me something. Now so do you."'],
      hit: ['"Nothing personal."', '"That\'s the interest on what you owe."', '"Stay down."'],
      lose: ['"...Call my lawyer."', '"This isn\'t over. This city is mine."', '"You think locking me up ends it?"'],
      win: ['"Clean this up."', '"Tell your bosses the price just went up."', '"Business as usual."'],
    },
  },
  kessel: {
    phase: 4, map: 'world', name: 'Baron Viktor Kessel', power: 1100,
    intro: {
      title: 'The Church Has a Shepherd',
      text: `<p>The Church of the Unknown isn't a loose cult. Its temples are funded, its sermons are coordinated, and its fighters are trained. Every road leads back to one man, a prophet the faithful only call <b>the Baron</b>.</p>
<p>He gathers belief for someone imprisoned, and every prayer makes that someone stronger. Find him. Start with his recruiters.</p>`,
    },
    steps: [
      { title: 'Church of the Unknown recruiters are radicalizing Offshoots in {city}', threat: [180, 280], clue: 'The recruiters were given scripture printed at a single press, and a map to a temple outside the city.' },
      { title: 'A Church temple-arsenal is stockpiling Ember weapons near {city}', threat: [300, 450], clue: 'Inside the temple: orders signed with a serpent sigil. The Baron\'s personal assassin is cleaning up loose ends.' },
      { villain: 'serpentine', title: 'Serpentine, the Baron\'s assassin, is hunting witnesses in {city}', clue: 'Serpentine\'s venom vials came from a cathedral the Church calls the First Sanctuary. The Baron is there.' },
      { boss: true, title: 'SHOWDOWN: Baron Kessel\'s First Sanctuary, {city}' },
    ],
    quotes: {
      open: ['"You stand in a house of belief. Kneel, and be forgiven."', '"There is a power above God. Shall I introduce you?"', '"Every prayer in this building is a weapon. Listen to them sing."'],
      hit: ['"Doubt is the only cage. You are full of it."', '"Your faith is weak."', '"The Unknown sees you."'],
      lose: ['"It does not matter. He is already waking."', '"You cannot arrest a prayer."', '"The faithful will remember this."'],
      win: ['"Another soul for the harvest."', '"Go home and tell them what you saw."', '"Your God is not listening."'],
    },
  },
};
const BOSS_LIEUTENANTS = ['grudge', 'serpentine'];
const isTrailControlled = (vid) => !!BOSSES[vid] || BOSS_LIEUTENANTS.includes(vid);

// Villains whose fights play out as a comic
const COMIC_VILLAINS = { pinstripe: 1, kessel: 1, faith: 1, cryinglady: 1, cataclysm: 1, blank: 1 };
const STORY_QUOTES = {
  faith: { open: ['"Believe in me. Everyone else already does."', '"I was the first drop. You are the last."'], hit: ['"Every victory makes me more."', '"Kneel."'], lose: ['"...I can feel the belief leaving me."', '"This is not the end of faith."'], win: ['"Another victory. Another multiplier."', '"Your world believes in me now."'] },
  cryinglady: { open: ['(She only weeps.)', '(The wailing starts before she arrives.)'], hit: ['(Her grief hits like a tide.)'], lose: ['(Her wail fades into the dark.)'], win: ['(Somewhere, a city stops laughing.)'] },
  cataclysm: { open: ['"WE ARE WHAT IS LEFT."', '"Loss, and the answer to loss."'], hit: ['"FEEL IT."'], lose: ['"...Rest. At last."'], win: ['"NOTHING REMAINS TO MOURN."'] },
  blank: { open: ['(It does not speak. It only consumes.)'], hit: ['(The light inside it flickers.)'], lose: ['(For a moment, it almost smiles.)'], win: ['(Something else is gone.)'] },
};

// ---------------- Trails ----------------
function trailTick() {
  G.trails = G.trails || {};
  Object.entries(BOSSES).forEach(([id, b]) => {
    const t = G.trails[id];
    if (!t && G.phase >= b.phase) {
      G.trails[id] = { step: 0, done: false, resume: G.turn };
      if (G.villains[id]) G.villains[id].power = Math.max(G.villains[id].power, b.power);
      G.pending.push({ id: 'trailStart', boss: id });
      log(`🔎 ${b.intro.title}. A new trail is on the bulletin board.`, 'story');
      spawnTrailStep(id);
      return;
    }
    if (t && !t.done && t.resume && G.turn >= t.resume && !G.incidents.some((i) => i.trail === id)) spawnTrailStep(id);
  });
}

function spawnTrailStep(id) {
  const b = BOSSES[id], t = G.trails[id];
  const s = b.steps[t.step];
  t.resume = null;
  const map = s.villain ? (villainDef(s.villain).map === 'world' && G.phase < 4 ? 'us' : villainDef(s.villain).map) : b.map;
  const region = pickRegion(map);
  const inc = {
    id: nid('i'), kind: s.boss || s.villain ? 'villain' : 'trail', map, region, trail: id, step: t.step,
    title: s.title.replace('{city}', cityOf(map, region)), deadline: s.boss ? 5 : 4, spawned: G.turn, reality: false,
  };
  if (s.boss) { inc.villain = id; inc.threat = G.villains[id].power; G.villains[id].status = 'active'; unlock(id); inc.boss = true; }
  else if (s.villain) { inc.villain = s.villain; inc.threat = G.villains[s.villain].power; G.villains[s.villain].status = 'active'; if (CODEX[s.villain]) unlock(s.villain); }
  else inc.threat = rint(s.threat[0], s.threat[1]);
  G.incidents.push(inc);
  return inc;
}

function trailAdvance(inc) {
  const b = BOSSES[inc.trail], t = G.trails[inc.trail];
  const s = b.steps[inc.step];
  if (s.boss) { t.done = true; return ` ${b.name}'s organization is broken.`; }
  t.step = inc.step + 1;
  t.resume = G.turn + 1;
  G.org.intel += 1;
  return ` 🔎 Clue: ${s.clue} Next link: ${b.steps[t.step].boss ? b.name + ' himself' : 'on the board next turn'}.`;
}

function trailCold(inc) {
  const b = BOSSES[inc.trail], t = G.trails[inc.trail];
  t.step = Math.max(0, inc.step - 1);
  t.resume = G.turn + 2;
  G.villains[inc.trail].power = Math.round(G.villains[inc.trail].power * 1.1);
  if (inc.villain && G.villains[inc.villain]) G.villains[inc.villain].status = 'dormant';
  G.org.approval = clamp(G.org.approval - 2, 0, 100);
  return `🥶 The trail to ${b.name} went cold: "${inc.title}" slipped away. You've lost a step, and ${b.name} is getting stronger (power ${G.villains[inc.trail].power}).`;
}

// ---------------- Comics ----------------
const MOVES = {
  Speedster: (n) => `${n} becomes a blur: forty punches before anyone can blink.`,
  Blaster: (n) => `${n} unloads everything at point-blank range.`,
  Tank: (n) => `${n} plants their feet, takes the hit, and pushes back.`,
  Psychic: (n) => `${n} reaches into the villain's mind and finds the fear.`,
  Leader: (n) => `${n} calls the play, and the whole team moves as one.`,
  Tactician: (n) => `${n} has already read the room. The trap springs.`,
  Healer: (n) => `${n} keeps everyone on their feet one round longer than they should be.`,
  Phaser: (n) => `${n} steps straight through the villain's guard.`,
  Teleporter: (n) => `${n} blinks behind them and strikes before they can turn.`,
  Tech: (n) => `${n}'s gear finds the weak point.`,
};
const ARRIVE = ['"Light it up."', '"Remember the plan."', '"This ends tonight."', '"Stay together."', '"I\'ve got point."'];
const TIMES = ['Midnight.', 'Dawn.', 'Pouring rain.', 'Sirens in the distance.', 'High noon.', 'The power just went out.'];

function quotesFor(vid) { return (BOSSES[vid] && BOSSES[vid].quotes) || STORY_QUOTES[vid] || { open: ['"You shouldn\'t have come."'], hit: ['"Too slow."'], lose: ['"...This isn\'t over."'], win: ['"Pathetic."'] }; }

// results: [{ id, alias, died, injured }]
function buildComic(inc, team, results, outcome, tp, th, extra) {
  const vid = inc.villain, v = villainDef(vid), q = quotesFor(vid);
  const place = inc.map === 'us' ? `${US_REGIONS[inc.region].name}, USA` : placeName(inc.map, inc.region);
  const byPower = team.slice().sort((a, b) => heroPower(b) - heroPower(a));
  const star = byPower[0];
  const panels = [];
  panels.push({ wide: true, villain: vid, caption: `${place}. ${pick(TIMES)}`, says: v ? `${v.alias}: ${pick(q.open)}` : '' });
  panels.push({ heroes: team.slice(0, 4).map((h) => h.id), caption: `${G.org.name} moves in: ${team.map((h) => h.alias).join(', ')}.`, says: star ? `${star.alias}: ${pick(ARRIVE)}` : '' });
  const fallen = results.filter((r) => r.died), hurt = results.filter((r) => r.injured && !r.died);
  const victim = fallen[0] || hurt[0];
  if (victim) panels.push({ heroes: [victim.id], villain: vid, hurt: true, caption: `${v ? v.alias : 'The enemy'} hits ${victim.alias} like a freight train.`, says: v ? `${v.alias}: ${pick(q.hit)}` : '' });
  else { const tank = team.find((h) => h.traits.includes('Tank')) || star; panels.push({ heroes: [tank.id], caption: `${tank.alias} takes the first blow, and doesn't go down.`, says: v ? `${v.alias}: ${pick(q.hit)}` : '' }); }
  if (outcome === 'win') {
    const trait = Object.keys(MOVES).find((t) => star.traits.includes(t));
    panels.push({ wide: true, heroes: [star.id], fight: true, caption: trait ? MOVES[trait](star.alias) : `${star.alias} sees the opening and takes it.`, sfx: pick(['KRAKOOM!', 'WHAM!', 'THOOM!', 'KRA-KOW!', 'SKRAAANG!']) });
    panels.push({ villain: vid, down: true, caption: extra || `${v ? v.alias : 'The enemy'} goes down.`, says: v ? `${v.alias}: ${pick(q.lose)}` : '' });
  } else {
    panels.push({ wide: true, heroes: [star.id], caption: outcome === 'partial' ? `${star.alias} lands a hit that should have ended it. It doesn't.` : `${star.alias} throws everything they have. It isn't enough.`, sfx: outcome === 'partial' ? 'KRAK!' : 'thud.' });
    panels.push({ villain: vid, caption: outcome === 'partial' ? `Wounded, ${v ? v.alias : 'the enemy'} slips away into the dark. The threat is weaker now. Finish it.` : `${G.org.name} is forced to retreat.`, says: v ? `${v.alias}: ${pick(outcome === 'partial' ? q.lose : q.win)}` : '' });
  }
  if (fallen.length) panels.push({ heroes: fallen.map((r) => r.id), mourn: true, caption: `${fallen.map((r) => r.alias).join(' and ')} didn't come home.` });
  else panels.push({ heroes: team.filter((h) => h.status === 'ok').slice(0, 3).map((h) => h.id), caption: outcome === 'win' ? pick(['The city sleeps a little easier tonight.', 'Tomorrow the headlines will get it wrong. Tonight, it doesn\'t matter.', 'For once, the good guys won clean.']) : 'Regroup. Heal. Come back stronger.', final: true });
  G.comicNo = (G.comicNo || 0) + 1;
  return { no: G.comicNo, title: inc.title.replace(/^SHOWDOWN: /, ''), villain: vid, outcome, tp, th, panels };
}
