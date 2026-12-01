// ============================================================
//  Storyline, story events and random events
// ============================================================

const PROLOGUE = `Twenty years ago a crack opened in the sky above Meridian City. For eleven minutes it rained light: the <b>Ember</b>. When it stopped, ten thousand people around the world had changed. Some could fly. Some could burn. Some could unmake a city block with a thought.

For two decades the <b>Sentinel Accord</b> kept the peace. Its founder, <b>Paragon</b>, was the strongest of them all and the closest thing the world had to a conscience.

Three days ago, Paragon was murdered on a live broadcast. The feed cut to black. When it came back, he was dead, and no one could say who had done it.

The Accord shattered overnight. Heroes, villains and everyone in between are choosing sides. Nations are falling into the gaps. And far beyond the Moon, something has noticed that Earth's greatest protector is gone.`;

const START_TEXT = {
  hero: 'You can hold the line: protect the innocent, build a coalition and bring the world back to peace. Or you can decide that the only way to keep everyone safe is to rule them.',
  villain: 'With Paragon gone, there is nobody left who can stop you. Take the world. Then take the stars.',
  anti: "Heroes are too soft. Villains are too greedy. Somebody has to do what's necessary, and you've stopped asking permission.",
};

// Each event: title, text(ev), choices(ev) -> [{label, desc, apply(ev)}]
const EVENTS = {
  prologue: {
    title: 'The Age of Ember',
    art: '🌠',
    text: () => `${PROLOGUE}<br><br><b>You lead ${player().name}.</b> ${START_TEXT[player().align]}`,
    choices: () => [{ label: 'Begin', desc: 'Assign your heroes on the Roster tab, then press End Turn.', apply() {} }],
  },

  registration: {
    title: 'The Ember Registration Act',
    art: '📜',
    text: () => 'With the Accord gone, a coalition of world governments proposes the Ember Registration Act: every powered person must register their identity and powers, or be hunted. The cameras turn to you. Where do you stand?',
    choices: () => [
      { label: 'Support registration', desc: '+10 renown, +5 stability in your regions. Heroes in your ranks approve (+5 loyalty), villains resent it (-10 loyalty).', apply() {
        const p = player(); p.renown += 10;
        regionsOf(G.player).forEach((r) => (r.stability = clamp(r.stability + 5, 0, 100)));
        charsOf(G.player).forEach((c) => { c.loyalty = clamp(c.loyalty + (c.align === 'hero' ? 5 : c.align === 'villain' ? -10 : 0), 0, 100); });
        aliveFactions().forEach((f) => { if (!f.isPlayer && f.id !== 'void') changeRel(G.player, f.id, f.align === 'hero' ? 10 : -10); });
      } },
      { label: 'Oppose it publicly', desc: '+20 influence. Antiheroes and villains in your ranks respect it (+5 loyalty).', apply() {
        const p = player(); p.influence += 20; p.infamy += 3;
        charsOf(G.player).forEach((c) => { if (c.align !== 'hero') c.loyalty = clamp(c.loyalty + 5, 0, 100); });
        aliveFactions().forEach((f) => { if (!f.isPlayer && f.id !== 'void') changeRel(G.player, f.id, f.align === 'hero' ? -5 : 8); });
      } },
      { label: 'Steal the registry database', desc: '+90 funds and +10 infamy. Every faction trusts you a little less.', apply() {
        const p = player(); p.funds += 90; p.infamy += 10;
        aliveFactions().forEach((f) => { if (!f.isPlayer) changeRel(G.player, f.id, -6); });
      } },
    ],
  },

  tapes: {
    title: 'The Paragon Tapes',
    art: '📼',
    text: () => "Your people recover the missing eleven seconds of Paragon's final broadcast. The footage is corrupted, but one frame is clear: a figure in armor <i>blacker than shadow</i>, standing over his body. It doesn't match anyone on Earth. Its armor is covered in symbols no linguist has ever seen.",
    choices: () => [
      { label: 'Release the footage', desc: '+10 renown. Every faction warms to you (+10 relations), now that they know the killer is out there.', apply() {
        player().renown += 10; aliveFactions().forEach((f) => { if (!f.isPlayer) changeRel(G.player, f.id, 10); });
      } },
      { label: 'Sell it to the highest bidder', desc: '+130 funds, +5 infamy.', apply() { player().funds += 130; player().infamy += 5; } },
      { label: 'Keep it and study the symbols', desc: '+30 influence. Your Mystic characters gain a level.', apply() {
        player().influence += 30;
        charsOf(G.player).forEach((c) => { if (c.traits.includes('Mystic') && c.level < 6) c.level++; });
      } },
    ],
  },

  moon: {
    title: 'A Signal From the Moon',
    art: '🌙',
    text: () => "Every radio telescope on Earth picks it up at once: a pulse from the far side of the Moon, repeating Paragon's heartbeat. A fortress has woken up there, and the <b>Lunar Citadel</b> and the <b>Red Expanse</b> (Mars) are now reachable through it.<br><br>The Lunar Citadel borders Meridian City and Jade Coast. Ancient beings wait out there, and some of them could be recruited.",
    choices: () => [{ label: 'Look to the stars', desc: 'Two cosmic regions are now open. Cosmic-tier characters can be recruited there.', apply() {} }],
    onTrigger() { R('luna').unlocked = true; R('red').unlocked = true; },
  },

  hollow: {
    title: 'The Hollow King',
    art: '👑',
    text: () => `The sky over Old Albion tears open. Behind it is nothing at all: a <b>Void</b>, and a throne floating in it. A voice speaks in every language at once:<br><br><i>"Your guardian is dead. I killed him so that I could feed. Kneel, and be eaten last."</i><br><br><b>The Hollow Host</b> has arrived. It holds <b>The Veil</b>, the <b>Starforge Nexus</b> and the <b>Throne of the Void</b>. To end this, someone has to take the Throne.`,
    choices: () => {
      const ch = [
        { label: 'Rally the world', desc: 'Spend 20 influence. All factions +15 relations with you. +10 renown.', apply() {
          const p = player(); p.influence = Math.max(0, p.influence - 20); p.renown += 10;
          aliveFactions().forEach((f) => { if (!f.isPlayer && f.id !== 'void') changeRel(G.player, f.id, 15); });
        } },
        { label: 'Prepare in silence', desc: '+100 funds. Your people train harder: all characters gain 30 XP.', apply() {
          player().funds += 100; charsOf(G.player).forEach((c) => gainXp(c, 30));
        } },
      ];
      if (player().align !== 'hero') ch.push({ label: 'Strike a bargain with the King', desc: 'The Void will leave you alone for 8 turns. +15 infamy. Every other faction hates you for it (-25 relations).', apply() {
        G.voidPact = 8; player().infamy += 15;
        aliveFactions().forEach((f) => { if (!f.isPlayer && f.id !== 'void') changeRel(G.player, f.id, -25); });
      } });
      return ch;
    },
    onTrigger() {
      const v = F('void'); v.alive = true; v.funds = 200;
      ['veil', 'starforge', 'throne'].forEach((id) => { R(id).unlocked = true; R(id).owner = 'void'; R(id).stability = 30; });
      R('veil').unlocked = true;
      aliveFactions().forEach((f) => { if (f.id !== 'void') { setStatus('void', f.id, 'war'); dip('void', f.id).rel = -100; } });
      for (let i = 0; i < 4; i++) generateChar({ align: 'villain', tier: 1, faction: 'void', alias: 'Voidborn', name: 'Hollow thrall', power: rint(20, 28), bio: 'A husk filled with nothing.' }).traits = ['Merciless'];
    },
  },

  rifts: {
    title: 'The Rifts Open',
    art: '🕳',
    text: () => 'Black wounds open in the sky above every continent. Voidborn pour through them. <b>The Hollow Host can now attack any region on Earth.</b> Garrisons will not hold on their own: defend your territory.',
    choices: () => [{ label: 'Hold the line', desc: 'The war for Earth begins.', apply() {} }],
    onTrigger() { G.flags.voidRaids = true; },
  },

  sleeper: {
    title: 'The Sleeper',
    art: '🗡',
    text: (ev) => {
      const c = C(ev.cid);
      if (!c) return 'Rumors spread of a Void sleeper agent, but nothing happens. Yet.';
      return `In the middle of a strategy meeting, <b>${c.alias}</b> of ${fname(ev.from)} stops talking. Their eyes go black. <i>"The Hollow King sends his regards."</i><br><br>${c.alias} was the one in the armor all along: the one who held Paragon down. They tear through the wall and vanish into a rift to join the Hollow Host.`;
    },
    choices: () => [{ label: 'Never again', desc: 'The traitor now fights for the Void.', apply() {} }],
    onTrigger(ev) {
      // pick a T2/T3 non-leader from some faction (could be yours!)
      const cands = Object.values(G.chars).filter((c) => c.faction && c.faction !== 'void' && c.status === 'ok' && c.tier >= 2 && c.tier <= 3 && F(c.faction).leader !== c.id && !c.generated);
      if (!cands.length || !F('void').alive) { ev.cid = null; return; }
      const c = pick(cands);
      ev.cid = c.id; ev.from = c.faction;
      c.faction = 'void'; c.align = 'villain'; c.loyalty = 100; c.power += 15; c.order = { type: 'idle', target: null };
      if (!c.traits.includes('Merciless')) c.traits.push('Merciless');
      log(`🗡 ${c.alias} was revealed as the Hollow King's sleeper agent, and Paragon's killer.`, { kind: 'story', mine: true });
    },
  },

  broadcast: {
    title: "Paragon's Last Broadcast",
    art: '📡',
    text: () => 'Deep inside the Accord\'s old servers, your technicians find a dead man\'s switch: a digital copy of Paragon\'s mind, built in case he ever fell. It is fragile and it is confused, but it can still be <i>used</i>.',
    choices: () => {
      const p = player();
      const ch = [{ label: 'Let him teach your people', desc: 'Every character on your roster gains a level.', apply() { charsOf(G.player).forEach((c) => { if (c.level < 6) c.level++; }); } }];
      if (p.align !== 'villain') ch.push({ label: 'Rebuild him', desc: 'Paragon Echo (Elite Hero, Leader, Code) joins you.', apply() {
        const e = generateChar({ align: 'hero', tier: 3, faction: G.player, alias: 'Paragon Echo', name: 'Paragon (copy)', power: 78, bio: 'Not quite the man he was. Close enough.' });
        e.traits = ['Leader', 'Code', 'Flyer']; e.loyalty = 90;
      } });
      if (p.align !== 'hero') ch.push({ label: 'Reprogram him', desc: 'Paragon Null (Elite Villain, Merciless, Brute) joins you. +15 infamy.', apply() {
        const e = generateChar({ align: 'villain', tier: 3, faction: G.player, alias: 'Paragon Null', name: 'Paragon (corrupted)', power: 82, bio: "The world's greatest hero, rewritten to serve." });
        e.traits = ['Merciless', 'Brute', 'Flyer']; e.loyalty = 100; p.infamy += 15;
      } });
      return ch;
    },
  },

  voidFalls: {
    title: 'The Throne Falls',
    art: '✨',
    text: () => "The Throne of the Void shatters. The Hollow King screams as the rifts close around him, and he is sealed away. For the first time since Paragon died, the sky is just the sky.<br><br>The question now is what everyone does with the peace. If no faction is at war for 5 turns and average stability stays at 60 or more, a lasting peace (Pax) will take hold.",
    choices: () => [{ label: 'What comes next is up to us', desc: '', apply() {} }],
  },

  // ---- diplomacy offers ----
  peaceOffer: {
    title: 'Envoy Under a White Flag',
    art: '🕊',
    text: (ev) => `${fname(ev.fid)} sends an envoy. They are tired of this war and are offering a ceasefire.`,
    choices: (ev) => [
      { label: 'Accept peace', desc: 'The war ends. +5 renown.', apply() { setStatus(G.player, ev.fid, 'peace'); changeRel(G.player, ev.fid, 15); player().renown += 5; log(`🕊 You made peace with ${fname(ev.fid)}.`, { kind: 'peace', mine: true }); } },
      { label: 'Send the envoy back in pieces', desc: '+10 infamy. They will never trust you again.', apply() { player().infamy += 10; changeRel(G.player, ev.fid, -40); } },
      { label: 'Refuse politely', desc: 'The war goes on.', apply() { changeRel(G.player, ev.fid, -5); } },
    ],
  },
  allyOffer: {
    title: 'A Coalition Proposal',
    art: '🤝',
    text: (ev) => `${fname(ev.fid)} proposes a formal coalition: shared borders, a mutual defense pact, and a common enemy.`,
    choices: (ev) => [
      { label: 'Join forces', desc: 'Form a coalition. Allies cannot attack each other, and you can launch attacks from their territory.', apply() { setStatus(G.player, ev.fid, 'ally'); changeRel(G.player, ev.fid, 10); log(`🤝 You formed a coalition with ${fname(ev.fid)}.`, { kind: 'peace', mine: true }); } },
      { label: 'Decline', desc: '', apply() { changeRel(G.player, ev.fid, -5); } },
    ],
  },

  // ---- falls & rebuilding ----
  fallen: {
    title: 'The Fall',
    art: '🏚',
    text: () => `${player().name} has lost every territory it held. Your remaining people scatter to a hidden base.<br><br><b>It isn't over.</b> While you have no territory, your strike teams can hit <i>any</i> Earth region (no adjacency needed), and the hidden base pays a small income. Take something back.`,
    choices: () => [{ label: 'We rebuild', desc: 'Falls so far: ' + G.falls, apply() { player().funds += 60; player().influence += 15; } }],
  },
  legacy: {
    title: 'The Mantle Passes',
    art: '🔥',
    text: (ev) => { const c = C(ev.cid); return `Every member of ${player().name} is dead or in chains. But the cause did not die with them.<br><br><b>${c ? c.alias : 'A successor'}</b> takes up the mantle and swears to rebuild it from nothing.`; },
    choices: () => [{ label: 'Rise again', desc: '', apply() {} }],
  },

  // ---- random events ----
  emberstorm: {
    title: 'Ember Storm',
    art: '🌩',
    text: (ev) => `An Ember storm rolls over ${R(ev.rid).name}. By morning, new powered people have woken up there, scared and looking for someone to follow.`,
    choices: () => [{ label: 'Find them first', desc: 'New free agents can be recruited.', apply() {} }],
    onTrigger(ev) {
      ev.rid = pick(EARTH_IDS);
      for (let i = 0; i < 2; i++) generateChar({ region: ev.rid, tier: rnd() < 0.25 ? 2 : 1 });
    },
  },
  riot: {
    title: 'Riots',
    art: '🔥',
    text: (ev) => `Riots break out in ${R(ev.rid).name}, your territory. Stability drops by 20.`,
    choices: (ev) => [
      { label: 'Send aid', desc: 'Spend 40 funds to restore 15 stability. +3 renown.', apply() { const p = player(); if (p.funds >= 40) { p.funds -= 40; R(ev.rid).stability += 15; p.renown += 3; } } },
      { label: 'Crack down', desc: 'Restore 20 stability. +8 infamy. Heroes in your ranks are disgusted (-6 loyalty).', apply() { R(ev.rid).stability += 20; player().infamy += 8; charsOf(G.player).forEach((c) => { if (c.align === 'hero') c.loyalty -= 6; }); } },
      { label: 'Let it burn', desc: '', apply() {} },
    ],
    onTrigger(ev) { const r = pick(regionsOf(G.player)); ev.rid = r.id; r.stability = clamp(r.stability - 20, 0, 100); },
  },
  endorse: {
    title: 'Viral Moment',
    art: '📱',
    text: () => 'Footage of your people saving a school bus (or crushing one, depending on who you ask) goes viral around the world.',
    choices: () => [
      { label: 'Lean into heroism', desc: '+8 renown, +10 influence.', apply() { player().renown += 8; player().influence += 10; } },
      { label: 'Lean into fear', desc: '+8 infamy, +10 influence.', apply() { player().infamy += 8; player().influence += 10; } },
    ],
  },
  defector: {
    title: 'A Knock at the Door',
    art: '🚪',
    text: (ev) => { const c = C(ev.cid); return `<b>${c.alias}</b> (${TIER_NAMES[c.tier]} ${ALIGN_LABEL[c.align]}) of ${fname(ev.from)} shows up at your door. They're sick of their leaders and want to switch sides. All they ask is a ${ev.cost}-fund signing bonus.`; },
    choices: (ev) => [
      { label: `Welcome them (${ev.cost} funds)`, desc: `${fname(ev.from)} will be furious (-20 relations).`, apply() {
        const c = C(ev.cid); const p = player();
        if (p.funds < ev.cost || c.faction !== ev.from || c.status !== 'ok') return;
        p.funds -= ev.cost; c.faction = G.player; c.loyalty = 55; c.order = { type: 'idle', target: null };
        changeRel(G.player, ev.from, -20);
        log(`🚪 ${c.alias} defected to your side from ${fname(ev.from)}.`, { kind: 'good', mine: true });
      } },
      { label: 'Turn them away', desc: '', apply() {} },
      { label: 'Report them to their faction', desc: `+15 relations with ${fname(ev.from)}.`, apply() { changeRel(G.player, ev.from, 15); } },
    ],
    onTrigger(ev) {
      const cands = Object.values(G.chars).filter((c) => c.faction && !F(c.faction).isPlayer && c.faction !== 'void' && c.status === 'ok' && F(c.faction).leader !== c.id && compat(c.align, player().align) >= 0);
      if (!cands.length) { ev.skip = true; return; }
      const c = pick(cands); ev.cid = c.id; ev.from = c.faction; ev.cost = c.tier * 35;
    },
  },
  breakout: {
    title: 'Prison Break',
    art: '⛓',
    text: (ev) => `Alarms are blaring. ${ev.names} broke out of your cells during the night.`,
    choices: () => [{ label: 'Tighten security', desc: '', apply() {} }],
    onTrigger(ev) {
      const ps = prisonersHeldBy(G.player);
      if (!ps.length) { ev.skip = true; return; }
      const esc = ps.filter(() => rnd() < 0.5);
      if (!esc.length) esc.push(ps[0]);
      esc.forEach((p) => releasePrisoner(p));
      ev.names = esc.map((p) => p.alias).join(', ');
    },
  },
  windfall: {
    title: 'Ember Cache',
    art: '💎',
    text: () => 'Your scouts find a cache of raw Ember in an abandoned lab.',
    choices: () => [
      { label: 'Sell it', desc: '+110 funds.', apply() { player().funds += 110; } },
      { label: 'Experiment', desc: 'Your weakest character gains +12 permanent power. (There is a risk.)', apply() {
        const cs = charsOf(G.player).filter((c) => c.status === 'ok').sort((a, b) => a.power - b.power);
        if (!cs.length) return; const c = cs[0];
        if (rnd() < 0.8) { c.power += 12; log(`💎 The Ember worked: ${c.alias} is stronger (+12 power).`, { kind: 'good', mine: true }); if (c.tier < 2 && c.power > 30) c.tier = 2; }
        else { c.injury = 4; log(`💎 The Ember burned ${c.alias}. They're out for 4 turns.`, { kind: 'bad', mine: true }); }
      } },
    ],
  },
};

const STORY_SCHEDULE = [
  { turn: 3, id: 'registration' },
  { turn: 5, id: 'tapes' },
  { turn: 8, id: 'moon' },
  { turn: 12, id: 'hollow' },
  { turn: 14, id: 'rifts' },
  { turn: 17, id: 'sleeper' },
  { turn: 22, id: 'broadcast' },
];

function queueEvent(ev) {
  const def = EVENTS[ev.id];
  if (def.onTrigger) def.onTrigger(ev);
  if (ev.skip) return;
  G.pending.push(ev);
}

function storyEvents() {
  STORY_SCHEDULE.forEach((s) => {
    if (G.turn === s.turn && !G.flags['story_' + s.id]) {
      G.flags['story_' + s.id] = true;
      queueEvent({ id: s.id });
      log(`📖 ${EVENTS[s.id].title}`, { kind: 'story', mine: true });
    }
  });
  // cosmic free agents appear when the Moon opens
}

function randomEvent() {
  if (G.turn < 3 || rnd() > 0.3) return;
  const opts = ['emberstorm', 'endorse', 'defector', 'windfall', 'emberstorm'];
  if (regionsOf(G.player).length) opts.push('riot');
  if (prisonersHeldBy(G.player).length) opts.push('breakout');
  queueEvent({ id: pick(opts) });
}

// resolve a pending event choice from the UI
function chooseEvent(idx) {
  const ev = G.pending.shift();
  if (!ev) return;
  const def = EVENTS[ev.id];
  const choice = def.choices(ev)[idx];
  if (choice) choice.apply(ev);
}
