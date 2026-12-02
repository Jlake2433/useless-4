// ============================================================
//  ASCENDANT — campaign events (modal choices)
//  The cosmic story follows the creator's universe lore.
// ============================================================

const O = () => G.org;
const oname = (id) => orgDef(id).name;

const EVENTS = {
  intro: {
    art: '🏛', title: 'Executive Order 14-Ω',
    text: () => STORY.intro(G.org.name),
    choices: () => [{ label: 'Open the bulletin board', desc: 'Assign agents to cases, then press End turn. Start researching the Super Soldier Serum in the R&D tab.', apply() {} }],
  },

  vanguard: {
    art: '🛡', title: 'Project Vanguard Succeeds',
    text: () => `<p>Volunteer #11 walks out of the chamber, picks up a 400-pound steel door, and asks what's for lunch.</p>
<p><b>Major Jack Halloran</b> is the world's first super soldier. His codename is <b>BULWARK</b>. The Hero Wing can now put more volunteers through the program (Recruit tab).</p>
<p>Within hours, the CIA reports that Moscow, Beijing, London and Lagos have all reactivated programs of their own. The race is on.</p>`,
    choices: () => [
      { label: 'Unveil him at a press conference', desc: '+12 approval, +10 influence. Foreign programs speed up (rivals start stronger).', apply() { O().approval += 12; O().influence += 10; Object.values(G.orgs).forEach((o) => (o.power = Math.round(o.power * 1.15))); } },
      { label: 'Keep it classified', desc: '+8 oversight and $10M in black-budget funding.', apply() { O().oversight += 8; O().funds += 10; } },
    ],
    onShow() { if (!G.flags.bulwark) { G.flags.bulwark = true; addHero({ type: 'soldier', alias: 'Bulwark', name: 'Maj. Jack Halloran', power: 70, traits: ['Leader', 'Tank'], bio: 'The first. Still the best. He reads to kids in hospitals on his days off.' }); } },
  },

  abnormals: {
    art: '💧', title: 'The Flood of Sweat',
    text: () => `<p>The Beacon Array comes online at 3:12 a.m. By 3:15 the screen is covered in lights: <b>hundreds of signatures</b>, all carrying the same trace energy.</p>
<p>Your scientists borrow a word from an old theological text: <b>Divine Sweat</b>. When God performs acts of monumental creation, drops of pure divine essence overflow. Each drop births a cosmic being, a <b>Prime Offshoot</b>. And the blood, tears and essence those beings shed create lesser ones: <b>Corrupted Offshoots</b>, the unstable B-list of the superhuman world.</p>
<p>The signatures are multiplying. Something has been pushing God to sweat more than He naturally would. Your Beacon will turn up <b>recruitment leads</b>. Ignore an unstable Offshoot too long and they may become a villain.</p>
<p>One signature is moving faster than any instrument can track. The analysts call him <b>Vroom</b>.</p>`,
    choices: () => [
      { label: 'Announce an amnesty: come to us', desc: '+5 approval. Recruiting Offshoots is easier (all leads -10% difficulty).', apply() { O().approval += 5; G.flags.amnesty = true; G.leads.forEach((l) => (l.diff = Math.max(0, l.diff - 0.1))); } },
      { label: 'Keep the program classified', desc: '+6 oversight, +3 intel.', apply() { O().oversight += 6; O().intel += 3; } },
      { label: 'Register them all', desc: '+10 oversight, -6 approval.', apply() { O().oversight += 10; O().approval -= 6; G.flags.registry = true; } },
    ],
  },

  lagos: {
    art: '🌍', title: 'The Lagos Incident',
    text: () => `<p>Your first overseas strike team lands in Lagos to stop an arms deal, and finds the dealers already beaten and tied up. Standing over them are three heroes in green and gold: <b>the Okoro Institute</b>.</p>
<p>Within a week, the truth comes out. Every major power has been doing what you've been doing: <b>Crown Division</b> (UK), <b>Project Zarya</b> (Russia), <b>the Tianmen Bureau</b> (China), <b>the Okoro Institute</b> (Nigeria) and the private <b>Helix Consortium</b>.</p>
<p>Behind a string of attacks worldwide is a fast-growing cult: <b>the Church of the Unknown</b>. They preach that a power greater than God, the Unknown, is the true source of free will. Belief in their sermons is spreading faster than anyone can explain.</p>
<p>The <b>World Council</b> is convening. Influence over the world's regions now matters.</p>`,
    choices: () => [
      { label: 'Offer the Okoro Institute a partnership', desc: 'Okoro attitude +25. Crown Division +10.', apply() { G.orgs.okoro.attitude += 25; G.orgs.crown.attitude += 10; } },
      { label: 'Assert American jurisdiction', desc: '+15 influence, +10 influence in West Africa. Okoro -15, Zarya and Tianmen -10.', apply() { O().influence += 15; addInf('wafrica', 'player', 10); G.orgs.okoro.attitude -= 15; G.orgs.zarya.attitude -= 10; G.orgs.tianmen.attitude -= 10; } },
    ],
  },

  helix: {
    art: '🧬', title: 'Follow the Money',
    text: () => `<p>Your analysts trace the funding behind three Church of the Unknown temples. Every path leads to shell companies owned by the <b>Helix Consortium</b>.</p>
<p>Helix is selling heroes to governments with one hand and bankrolling the cult with the other. Their board seems to genuinely believe.</p>`,
    choices: () => [
      { label: 'Expose them to the World Council', desc: 'Helix loses half its influence everywhere and becomes hostile. +8 approval. The others respect you (+8 attitude).', apply() { Object.keys(G.world).forEach((r) => addInf(r, 'helix', -inf(r, 'helix') / 2)); G.orgs.helix.attitude = -60; G.orgs.helix.status = 'hostile'; O().approval += 8; ['crown', 'zarya', 'tianmen', 'okoro'].forEach((o) => (G.orgs[o].attitude += 8)); } },
      { label: 'Blackmail them quietly', desc: '+$45M and +4 intel. Helix attitude +10 (fear looks like friendship).', apply() { O().funds += 45; O().intel += 4; G.orgs.helix.attitude += 10; } },
      { label: 'Use it later', desc: '+20 influence.', apply() { O().influence += 20; } },
    ],
  },

  wardens: {
    art: '🤖', title: 'The Warden Program',
    text: () => `<p>Your success has scared people. Congress has quietly funded a contractor to build <b>Warden Engines</b>: thirty-foot robots designed to track and subdue any superhuman, including yours.</p><p>The first units are ready. The Pentagon wants your answer.</p>`,
    choices: () => {
      const c = [
        { label: 'Endorse the program', desc: '+15 oversight. Wardens patrol American cities, but malfunctions will happen, and whatever controls them later will be stronger.', apply() { O().oversight += 15; G.flags.wardens = true; G.villains.wardenprime.power = Math.round(G.villains.wardenprime.power * 1.3); } },
        { label: 'Oppose it publicly', desc: '-10 oversight, +8 approval. Warden Prime will be weaker if it ever wakes up.', apply() { O().oversight -= 10; O().approval += 8; G.villains.wardenprime.power = Math.round(G.villains.wardenprime.power * 0.7); } },
      ];
      if (O().influence >= 40) c.push({ label: 'Take control of the program (40 influence)', desc: 'Two Warden units join your roster as constructs. Malfunctions are possible.', apply() { O().influence -= 40; G.flags.wardens = true; for (let i = 1; i <= 2; i++) addHero({ type: 'construct', alias: `Warden Unit ${i}`, name: 'Warden Engine', power: 260, traits: ['Tank'], bio: 'Thirty feet of anti-superhuman hardware. Mostly obedient.' }); } });
      return c;
    },
  },

  lie: {
    art: '📜', img: 'faith', title: 'The Lie of the Unknown',
    text: () => `<p>A Church of the Unknown archivist defects to you with a single document, older than any language your linguists can name. It describes the cosmic hierarchy: <b>God</b>, Creator of <b>All Things</b>, and above Him a phantom called <b>the Unknown</b>.</p>
<p>The archivist's hands shake as he explains: <i>the Unknown does not exist.</i> God Himself is the origin of free will. The Unknown is a lie, seeded by the first being ever born from Divine Sweat: <b>Faith, the First Drip</b>. Faith turns belief into raw power, and he wanted all of it. He convinced creation that God answered to something higher, and that doubt pushed God to shed more Sweat. That is why the Offshoots keep appearing.</p>
<p>Faith lost his war against God long ago and was sealed away. Every prayer the Church collects goes to him. He is getting stronger, and he is almost awake.</p>`,
    choices: () => [
      { label: 'Go public with the truth', desc: '+10 approval. The Church loses followers, and every rival respects you (+10 attitude).', apply() { O().approval += 10; liveOrgs().forEach((o) => (o.attitude += 10)); G.faith.base = Math.round(G.faith.base * 0.85); } },
      { label: 'Keep it secret and study it', desc: '+150 research points.', apply() { O().rp += 150; } },
    ],
  },

  cryingLady: {
    art: '😢', img: 'vroom', title: 'The Death of Vroom',
    text: (ev) => `<p><b>The Crying Lady</b> drifts toward Earth. The Endless Widow, She Who Weeps. She was a mortal woman once, who lost her children, her people and her world, not to war but to apathy. Her grief pierced existence and remade her as a cosmic entity of ruin. Her wailing spins storms and currents that tear reality apart.</p>
<p>The heroes sense her coming, but <b>Vroom</b> is the first to act${ev.vroomYours ? ' (against your orders)' : ''}. It's who he is. He straps on his headphones to drown out her cries and runs at impossible velocity against her spin, trying to cancel her current with an equal and opposite force.</p>
<p>For a moment, it works. The winds shift. The tremors steady.</p>
<p>Then he gets too close. Her wail tears the headphones away and her grief hits him at full force. He is still human, and his mind breaks instantly. To the people watching, there is only a blur of motion, and then stillness.</p>
<p>The fastest man alive could not outrun her grief. If he fell that fast, even gods must be wary. <b>Mortal heroes can't touch her.</b> Offshoots fight her at half strength. Only beings born of Divine Sweat stand a real chance, and Hope can weaken her with pure joy. She can't be destroyed, only driven back into her prison.</p>`,
    choices: () => [
      { label: 'A state funeral', desc: '+12 approval. Humanity will remember the first Earth-born hero who stood up to her.', apply() { O().approval += 12; } },
      { label: 'Study what happened', desc: '+200 research points. Your scientists build sound-dampening gear from what was left of his headphones.', apply() { O().rp += 200; } },
    ],
  },

  rigor: {
    art: '🪞', img: 'rigor', title: 'The Chrome Silence',
    text: () => `<p>Your Beacon picks up a signature it can only describe as <i>everything</i>. It belongs to <b>Rigor</b>: a being of pure chrome, the only entity besides God with total mastery over reality and true omniscience.</p>
<p>He never fought in the first war. He keeps to himself. Only once has he acted without God's command: an arrogant A-tier being provoked him, believing he would never act. Rigor imploded the being's head without moving and cast the remains into a lightless realm outside time, forever.</p>
<p>Your advisors are split. With Rigor on your side, nothing could stand against you.</p>`,
    choices: () => [
      { label: 'Leave him alone', desc: 'Nothing happens. This is the wise choice.', apply() {} },
      { label: 'Send an envoy to ask for his help', desc: 'He does not answer. He does not care about worldly matters.', apply() { log('🪞 Your envoy stood before Rigor for nine hours. He never looked up.', 'info'); } },
      { label: 'Provoke him into acting', desc: 'Surely he will respond to a show of strength.', apply() {
        const h = heroes().sort((a, b) => heroPower(b) - heroPower(a))[0];
        if (h) { killHero(h, null); h.diedAt = 'provoked Rigor'; log(`🪞 ${h.alias} challenged Rigor. Rigor willed their head to implode, then cast what was left into the Lightless Realm. There was no second chance.`, 'bad'); }
      } },
    ],
  },

  viking: {
    art: '🪓', img: 'guardians', title: 'Stormbringer',
    text: () => `<p>The seal shatters. Out of the Sealed Realm steps <b>the First Viking, Stormbringer</b>, a 400-foot titan born of pure belief, wielding an axe that splits mountains.</p>
<p>Faith created the <b>Four Guardians</b> (the First Knight, the First Viking, the First Samurai and the First African Warrior, the Lion of the Sun) to protect Earth, and secretly to make war on God. They lost. The Knight was cleaved in two by God's chosen blade, the Samurai fell to a single divine arrow, and the Lion's body was shattered. Only the Viking survived, banished, his fury growing for eons.</p>
<p>He looks down at your people. He does not know who you are.</p>`,
    choices: () => [
      { label: 'Offer him a place among you', desc: 'He may join you (better odds with high approval), or turn on you.', apply() {
        if (rnd() < 0.45 + O().approval / 200) { addHero({ type: 'galactic', alias: 'Stormbringer', name: 'The First Viking', power: 4500, traits: ['Tank', 'Blaster'], bio: 'The only survivor of the Four Guardians. Strength, conquest, unbreakable will.', special: 'viking' }); log('🪓 Stormbringer has joined you. His axe is pointed at Faith now.', 'good'); }
        else { makeCustomVillain('stormbringer', 'Stormbringer', 5200, 'world', 'The First Viking, mad with eons of banishment.'); spawnVillainIncident('stormbringer'); log('🪓 Stormbringer roared and went looking for a war.', 'bad'); }
      } },
      { label: 'Tell him Faith is free, and point him at the enemy', desc: 'He fights on his own terms: Faith loses 20% of his belief reserve.', apply() { G.faith.base = Math.round(G.faith.base * 0.8); if (G.villains.faith.status !== 'dormant') G.villains.faith.power = Math.round(G.villains.faith.power * 0.8); } },
    ],
  },

  rage: {
    art: '💢', img: 'rage', title: 'Rage',
    text: (ev) => `<p>Your defenders in ${esc2(ev.where)} had fallen, so <b>Rage</b> came.</p>
<p>He is neither hero nor villain. He is untamable, and he acts only when he is challenged or the defenders have failed. Once, God struck him with a blow that should have killed him, and he kept coming. That is why Faith built <b>the Pacifier</b>: to stop Rage from ever reaching his peak.</p>
<p>When Rage arrives, the threat ends. So does almost everything around it. Cases you leave unanswered late in the war may draw him in. Researching <b>The Pacifier Schematics</b> halves the damage he does.</p>`,
    choices: () => [{ label: 'Pray he stays away', desc: '', apply() {} }],
  },

  hopeAscends: {
    art: '✨', img: 'hope_powered', title: 'Hope Grants Himself a Wish',
    text: () => `<p>For the first time since Faith tore his soul from his body, Hope makes a wish for himself.</p>
<p>He rises off the ground. Light pours out of him, the power he has always had and always refused. The frail man in sandals is gone, and in his place is one of the most dangerous beings in existence.</p>
<p>But Hope's restraint was the lock on Faith's prison. And it just cracked.</p>`,
    choices: () => [{ label: 'It was worth it', desc: 'Hope is now a Prime-tier powerhouse.', apply() {} }],
  },

  faithFree: {
    art: '👑', img: 'faith_hope_street', title: 'The First Drip Awakens',
    text: (ev) => `<p>${ev.why === 'hope' ? 'Hope is dead. When Hope dies, Faith takes his place: their souls are bound, each the other\'s prison.' : ev.why === 'wish' ? 'Hope granted a wish to himself. The crack in his restraint was all Faith needed.' : 'The Church of the Unknown has gathered enough belief.'} <b>Faith breaks free.</b></p>
<p>He wears Hope's stolen galactic knight form, the body Faith tore Hope's soul out of in the first war. He carries an ancient sword. He is the strongest being in the universe short of an entity.</p>
<p>Faith fights on momentum. <b>Every victory multiplies his power. Every defeat strips the multipliers away</b> and drains his belief reserve. Beat him three times to break him. Without <b>Belief Shielding</b>, the faith of billions makes him three times stronger.</p>`,
    choices: () => [
      { label: 'Rally the world', desc: 'All rivals: attitude +25, hostility ends. +20 influence.', apply() { liveOrgs().forEach((o) => { o.attitude += 25; if (o.status === 'hostile') o.status = 'neutral'; }); O().influence += 20; } },
      { label: 'Starve him of belief', desc: '+250 research points toward breaking his hold. -$30M.', apply() { O().rp += 250; O().funds -= 30; } },
    ],
  },

  trailStart: {
    art: '🔎', img: (ev) => ev.boss, silhouette: true, title: 'A Name Nobody Will Say',
    text: (ev) => `<h3 style="margin:0 0 8px">${BOSSES[ev.boss].intro.title}</h3>${BOSSES[ev.boss].intro.text}<p><b>A trail case is now on your bulletin board.</b> Each link you solve reveals a clue and the next link. Let one expire and the trail goes cold: you lose a step, and the boss gets stronger.</p>`,
    choices: () => [{ label: 'Follow the trail', desc: '', apply() {} }],
  },
  comic: {
    art: '💥', title: 'Showdown',
    text: () => '',
    choices: () => [{ label: 'Close the issue', desc: '', apply() {} }],
  },

  rogue: {
    art: '💔', title: 'Gone Rogue',
    text: (ev) => { const h = G.heroes[ev.hid]; return `<p><b>${esc2(h.alias)}</b> ${esc2(ev.reason)}.</p><p>Last night ${esc2(h.alias)} walked out of headquarters with everything they knew about our people, our safehouses and our weaknesses. This morning they hit us back.</p><p>${esc2(h.alias)} is now a villain on the bulletin board. Bring them in, and you might still be able to bring them home: a captured rogue can be reformed from Containment.</p>`; },
    choices: () => [{ label: 'Bring them in', desc: '', apply() {} }],
  },

  torment: {
    art: '😔', img: 'hope_torment', title: 'The Torment',
    text: () => `<p>Hope sits alone among the ruins and does not speak.</p>
<p>Somewhere out there, Faith is wearing the galactic knight's body that used to be Hope's own: a vessel of pure goodness, now beheading his enemies with its ancient sword. Their souls are bound. Every time Faith walks free, Hope is forced to feel it, and to watch.</p>
<p>He will still fight for you. But he is carrying something no one else can see.</p>`,
    choices: () => [{ label: 'Sit with him a while', desc: '', apply() {} }],
  },

  fallOfFaith: {
    art: '🕊', img: 'faith_hope_shadow', title: 'The Fall of Faith',
    text: () => `<p><i>"In a realm of belief, doubt is the only cage."</i></p>
<p>Faith loses: not just the war, but the will of the universe. He is sealed in a realm of his own mind, the only place more cruel than death for someone who believes in everything.</p>
<p>But now the universe is leaderless. With Faith gone, no one leads. With Hope detached, no one inspires. With Mercy mourning, there is no healing. With Rigor silent, no fear holds the line. In that void of emotion, <b>Grief is born</b>.</p>
<p>And Grief has found Rage. The pain of loss and the response to pain, united at last: <b>the Cataclysm Lovers</b>. They will reach Earth in <b>10 turns</b>.</p>
<p>Get ready. Mercy can balance her brother Rage. Hope's joy weakens grief. The Pacifier holds Rage back.</p>`,
    choices: () => [{ label: 'Prepare', desc: '', apply() {} }],
  },

  cataclysm: {
    art: '🌑', img: 'cataclysm', title: 'The Cataclysm Lovers',
    text: () => `<p>They aren't villains. They are inevitability.</p><p>Grief and Rage descend on Earth together. You have <b>4 turns</b>. Send everyone. Call in every ally. Bring Mercy and Hope if you have them.</p>`,
    choices: () => [{ label: 'For Earth', desc: '', apply() {} }],
  },

  blank: {
    art: '🕳', img: 'blank', title: 'Blank',
    text: () => `<p>Every time Mercy erased an act from reality, she erased a little of herself too. This time there was nothing left to give.</p><p>Where Mercy stood is <b>Blank</b>: a soft black silhouette full of drifting lights, a mindless cosmic void that consumes without choice. And somewhere, her brother Rage felt it.</p>`,
    choices: () => [{ label: 'Forgive us, Mercy', desc: '', apply() {} }],
  },

  backlash: {
    art: '⚔', title: 'Backlash',
    text: (ev) => `<p><b>${oname(ev.org)}</b> has decided you are getting too powerful. Their strike teams will hit your field offices, convoys and research sites.</p><p>Rival attacks appear on the bulletin board. Ignore them and you lose money, influence, and sometimes facility levels. You can make peace, smear them, or raid them from the <b>Politics</b> tab.</p>`,
    choices: () => [{ label: 'Let them come', desc: '', apply() {} }],
  },
  betrayal: {
    art: '🗡', title: 'Betrayal',
    text: (ev) => `<p><b>${oname(ev.org)}</b> has walked out of your coalition, and taken $${ev.stolen}M and their files on you with them. They are now hostile.</p>`,
    choices: () => [{ label: 'Noted', desc: '', apply() {} }],
  },
  collapse: {
    art: '🏚', title: 'An Institution Falls',
    text: (ev) => `<p><b>${oname(ev.org)}</b> is finished. Their heroes are looking for somewhere to go. Check the Recruit tab before someone else finds them.</p>`,
    choices: () => [{ label: 'Find them first', desc: '', apply() {} }],
  },
  firstGalactic: {
    art: '☄', img: (ev) => ({ Mercy: 'mercy', Hope: 'hope', Enden: 'enden' })[ev.name], title: 'A Prime Offshoot Joins You',
    text: (ev) => `<p><b>${esc2(ev.name)}</b> has joined ${esc2(G.org.name)}: a being born of Divine Sweat, standing with mortals.</p><p>Prime Offshoots can reach the realms on their own and are very hard to kill. Check the Codex tab to learn more about them.</p>`,
    choices: () => [{ label: 'Welcome', desc: '', apply() {} }],
  },

  shutdown: {
    art: '🔒', title: 'Program Terminated',
    text: () => `<p>Congress has pulled your funding. ${esc2(G.org.name)} is finished, at least officially.</p><p>Your heroes are still loyal. Your facilities are still standing, and the threats haven't gone away.</p>`,
    choices: () => [
      { label: 'Go dark: keep operating as a black-ops organization', desc: 'Funding drops 40% permanently. Oversight resets to 30, -10 approval.', apply() { G.flags.dark = true; O().oversight = 30; O().approval = clamp(O().approval - 10, 0, 100); O().funds = Math.max(O().funds, 10); G.flags.shutdownPending = false; G.stats.shutdowns++; } },
      { label: 'Stand down', desc: 'End the campaign.', apply() { G.over = { type: 'shutdown', win: false, turn: G.turn }; G.flags.shutdownPending = false; } },
    ],
  },
};

function esc2(s) { return String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }

function chooseEvent(i) {
  const ev = G.pending.shift(); if (!ev) return;
  showEventHook(ev);
  const c = EVENTS[ev.id].choices(ev)[i];
  if (c) c.apply(ev);
  const o = G.org; o.approval = clamp(o.approval, 0, 100); o.oversight = clamp(o.oversight, 0, 100);
  liveOrgsAll().forEach((x) => (x.attitude = clamp(x.attitude, -100, 100)));
}
function showEventHook(ev) { const d = EVENTS[ev.id]; if (d.onShow && !ev.shown) { ev.shown = true; d.onShow(ev); } }
