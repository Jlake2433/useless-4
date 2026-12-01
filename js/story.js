// ============================================================
//  ASCENDANT — campaign events (modal choices)
// ============================================================

const O = () => G.org;
const oname = (id) => orgDef(id).name;

const EVENTS = {
  intro: {
    art: '🏛', title: 'Executive Order 14-Ω',
    text: () => STORY.intro(G.org.name),
    choices: () => [{ label: 'Open the bulletin board', desc: 'Assign agents to incidents, then press End Turn. Start researching the Super Soldier Serum in the R&D tab.', apply() {} }],
  },

  vanguard: {
    art: '🛡', title: 'Project Vanguard Succeeds',
    text: () => `<p>Volunteer #11 walks out of the chamber, picks up a 400-pound steel door, and asks what's for lunch.</p>
<p><b>Major Jack Halloran</b> is the world's first super soldier. His codename is <b>BULWARK</b>. The Hero Wing can now put more volunteers through the program (Recruitment tab).</p>
<p>Within hours, the CIA reports that Moscow, Beijing, London and Lagos have all reactivated programs of their own. The race is on.</p>
<p>The question is whether the world finds out from you or from a leak.</p>`,
    choices: () => [
      { label: 'Unveil him at a press conference', desc: '+12 approval, +10 influence. Foreign programs speed up (rivals start stronger).', apply() { O().approval += 12; O().influence += 10; Object.values(G.orgs).forEach((o) => (o.power = Math.round(o.power * 1.15))); } },
      { label: 'Keep it classified', desc: '+8 oversight. Congress likes discretion. $10M in black budget funding.', apply() { O().oversight += 8; O().funds += 10; } },
    ],
    onShow() { if (!G.flags.bulwark) { G.flags.bulwark = true; addHero({ type: 'soldier', alias: 'Bulwark', name: 'Maj. Jack Halloran', power: 70, traits: ['Leader', 'Tank'], bio: 'The first. Still the best. He reads to kids in hospitals on his days off.' }); } },
  },

  abnormals: {
    art: '📡', title: 'They Were Here All Along',
    text: () => `<p>The Beacon Array comes online at 3:12 a.m. By 3:15 the screen is covered in lights. There are <b>hundreds of signatures</b> across the country: people born with powers who have been hiding for years.</p>
<p>Your scientists call them <b>abnormals</b>. Some are scared kids. Some are already criminals. All of them are about to be noticed by someone.</p>
<p>New <b>recruitment leads</b> will appear as the Beacon finds them. Ignore an unstable one too long and they may become a villain.</p>`,
    choices: () => [
      { label: 'Announce an amnesty: come to us', desc: '+5 approval. Recruiting abnormals is easier from now on (all leads -10% difficulty).', apply() { O().approval += 5; G.flags.amnesty = true; G.leads.forEach((l) => (l.diff = Math.max(0, l.diff - 0.1))); } },
      { label: 'Keep the program classified', desc: '+6 oversight, +3 intel.', apply() { O().oversight += 6; O().intel += 3; } },
      { label: 'Register them all', desc: '+10 oversight, -6 approval. Abnormal villains appear less, but recruits trust you less.', apply() { O().oversight += 10; O().approval -= 6; G.flags.registry = true; } },
    ],
  },

  lagos: {
    art: '🌍', title: 'The Lagos Incident',
    text: () => `<p>Your first overseas strike team lands in Lagos to stop an arms deal, and finds the dealers already beaten and tied up. Standing over them are three heroes in green and gold: <b>the Okoro Institute</b>.</p>
<p>Within a week, the truth comes out. Every major power has been doing what you've been doing, some of them for decades: <b>Crown Division</b> (UK), <b>Project Zarya</b> (Russia), <b>the Tianmen Bureau</b> (China), <b>the Okoro Institute</b> (Nigeria) and the private <b>Helix Consortium</b>. And behind a string of attacks worldwide is a terror network called <b>Ouroboros</b>.</p>
<p>The <b>World Council</b> is convening. Influence over the world's regions now matters: it pays, it wins votes, and it decides who the world turns to.</p>`,
    choices: () => [
      { label: 'Offer the Okoro Institute a partnership', desc: 'Okoro attitude +25. Crown Division +10.', apply() { G.orgs.okoro.attitude += 25; G.orgs.crown.attitude += 10; } },
      { label: 'Assert American jurisdiction', desc: '+15 influence, +10 influence in West Africa. Okoro -15, Zarya and Tianmen -10.', apply() { O().influence += 15; addInf('wafrica', 'player', 10); G.orgs.okoro.attitude -= 15; G.orgs.zarya.attitude -= 10; G.orgs.tianmen.attitude -= 10; } },
    ],
  },

  helix: {
    art: '🧬', title: 'Follow the Money',
    text: () => `<p>Your analysts trace the funding behind three Ouroboros cells. Every path leads to shell companies registered in Singapore, owned by the <b>Helix Consortium</b>.</p>
<p>Helix is selling heroes to governments with one hand and funding the villains they fight with the other.</p>`,
    choices: () => [
      { label: 'Expose them to the World Council', desc: 'Helix loses half its influence everywhere and becomes hostile. +8 approval. Others respect you (+8 attitude).', apply() { Object.keys(G.world).forEach((r) => addInf(r, 'helix', -inf(r, 'helix') / 2)); G.orgs.helix.attitude = -60; G.orgs.helix.status = 'hostile'; O().approval += 8; ['crown', 'zarya', 'tianmen', 'okoro'].forEach((o) => (G.orgs[o].attitude += 8)); } },
      { label: 'Blackmail them quietly', desc: '+$45M and +4 intel every... well, once. Helix attitude +10 (fear looks like friendship).', apply() { O().funds += 45; O().intel += 4; G.orgs.helix.attitude += 10; } },
      { label: 'Use it later', desc: '+20 influence.', apply() { O().influence += 20; } },
    ],
  },

  wardens: {
    art: '🤖', title: 'The Warden Program',
    text: () => `<p>Your success has scared people. Congress has quietly funded a contractor to build <b>Warden Engines</b>: thirty-foot robots designed to track and subdue any superhuman, including yours.</p>
<p>The first units are ready. The Pentagon wants your answer.</p>`,
    choices: () => {
      const c = [
        { label: 'Endorse the program', desc: '+15 oversight. Wardens patrol American cities, but malfunctions will happen, and whatever controls them later will be stronger.', apply() { O().oversight += 15; G.flags.wardens = true; G.villains.wardenprime.power = Math.round(G.villains.wardenprime.power * 1.3); } },
        { label: 'Oppose it publicly', desc: '-10 oversight, +8 approval. Warden Prime will be weaker if it ever wakes up.', apply() { O().oversight -= 10; O().approval += 8; G.villains.wardenprime.power = Math.round(G.villains.wardenprime.power * 0.7); } },
      ];
      if (O().influence >= 40) c.push({ label: 'Take control of the program (40 influence)', desc: 'Two Warden units join your roster as constructs. Malfunctions are possible.', apply() { O().influence -= 40; G.flags.wardens = true; for (let i = 1; i <= 2; i++) addHero({ type: 'construct', alias: `Warden Unit ${i}`, name: 'Warden Engine', power: 260, traits: ['Tank'], bio: 'Thirty feet of anti-superhuman hardware. Mostly obedient.' }); } });
      return c;
    },
  },

  backlash: {
    art: '⚔', title: 'Backlash',
    text: (ev) => `<p><b>${oname(ev.org)}</b> has decided you are getting too powerful. Their strike teams will start hitting your field offices, convoys and research sites.</p>
<p>Rival attacks appear on the bulletin board as ⚔ strikes. Ignore them and you lose money, influence, and sometimes facility levels. You can make peace, smear them, or raid their headquarters from the <b>Politics</b> tab.</p>`,
    choices: () => [{ label: 'Let them come', desc: '', apply() {} }],
  },

  betrayal: {
    art: '🗡', title: 'Betrayal',
    text: (ev) => `<p><b>${oname(ev.org)}</b> has walked out of your coalition, and taken $${ev.stolen}M in shared funds and their files on your operations with them.</p><p>They are now hostile.</p>`,
    choices: () => [{ label: 'Noted', desc: '', apply() {} }],
  },

  collapse: {
    art: '🏚', title: 'An Institution Falls',
    text: (ev) => `<p><b>${oname(ev.org)}</b> is finished. Their buildings are empty and their funding is gone. Their heroes are looking for somewhere to go: check the Recruitment tab before someone else finds them.</p>`,
    choices: () => [{ label: 'Find them first', desc: '', apply() {} }],
  },

  contact: {
    art: '🛸', title: 'First Contact',
    text: () => `<p>A ship the size of Manhattan drops out of nothing above the Pacific. It broadcasts on every frequency at once:</p>
<p><i>"Earth. You have produced superhumans. The Vashti Hegemony claims all superhumans. Surrender them for cataloguing."</i></p>
<p>The <b>Vashti Hegemony</b> has arrived, led by <b>Admiral Thessaly Vor</b>. Space missions are now on the board. With <b>Orbital Launch Systems</b> and a level 3 Hangar you can take the fight to them, and the Beacon will pick up signals from <b>galactic heroes</b> who want to help.</p>`,
    choices: () => [
      { label: 'Address the world: Earth will not surrender', desc: '+10 approval, all rival attitudes +15. A common enemy changes things.', apply() { O().approval += 10; liveOrgs().forEach((o) => { o.attitude += 15; if (o.status === 'hostile' && o.attitude > -10) o.status = 'neutral'; }); } },
      { label: 'Open a back channel to the Vashti', desc: '+150 research points from their "gifts". -10 approval when it leaks.', apply() { O().rp += 150; O().approval -= 10; } },
    ],
    onShow() { spawnIncident('world'); const inc = spawnIncident('world'); if (inc) { inc.kind = 'alien'; inc.title = 'Vashti scout ship over the Pacific: it is abducting powered people'; inc.region = 'oceania'; inc.threat = 900; inc.deadline = 3; } },
  },

  firstGalactic: {
    art: '☄', title: 'Not From Around Here',
    text: (ev) => `<p><b>${ev.name}</b> has joined ${G.org.name}. They are the first being from beyond Earth to stand with humanity.</p><p>Galactic heroes can reach space on their own and are rarely killed.</p>`,
    choices: () => [{ label: 'Welcome aboard', desc: '', apply() {} }],
  },

  herald: {
    art: '🌌', title: 'The Herald',
    text: () => `<p>A silver figure appears in orbit and speaks once, in every mind on Earth:</p>
<p><i>"This world has been chosen. My master comes to feed. You have time to make your peace."</i></p>
<p><b>The Devourer</b> is coming. It will reach Earth in about <b>${G.devourerETA} turns</b>. Before then, reality itself is starting to tear: the <b>Unwriter</b>, <b>Warden Prime</b> and the <b>Herald</b> are all now active.</p>
<p>Research <b>Reality Anchors</b> and the <b>Ascension Protocol</b>. Gather every cosmic ally you can. When the Devourer arrives, you will have <b>4 turns</b> to stop it.</p>`,
    choices: () => [
      { label: 'Call a summit of every institution on Earth', desc: 'All rivals: attitude +25, hostility ends. +20 influence.', apply() { liveOrgs().forEach((o) => { o.attitude += 25; if (o.status === 'hostile') o.status = 'neutral'; }); O().influence += 20; } },
      { label: 'Pour everything into research', desc: '+300 research points. -$30M.', apply() { O().rp += 300; O().funds -= 30; } },
    ],
  },

  aeon: {
    art: '✨', title: 'The Last Edit',
    text: () => `<p>As the Unwriter falls, his final act is to try to erase a nine-year-old boy in Boston, the only person whose existence he couldn't rewrite.</p><p>The boy is still here. And he can do everything the Unwriter could. Find him (Recruitment tab).</p>`,
    choices: () => [{ label: 'Find him', desc: '', apply() {} }],
  },

  devourer: {
    art: '🌑', title: 'The Devourer',
    text: () => `<p>The sun goes dim. Something larger than the Moon settles into orbit and begins to <i>eat</i>.</p><p>This is it. Send everyone. Call in every ally. You have <b>4 turns</b>.</p>`,
    choices: () => [{ label: 'For Earth', desc: '', apply() {} }],
  },

  shutdown: {
    art: '🔒', title: 'Program Terminated',
    text: () => `<p>Congress has pulled your funding. The President has rescinded the executive order. ${G.org.name} is finished, at least officially.</p><p>Your heroes are still loyal. Your facilities are still standing, and the threats haven't gone away.</p>`,
    choices: () => [
      { label: 'Go dark: keep operating as a black-ops organization', desc: 'Your funding drops 40% permanently. Oversight resets to 30, -10 approval. You keep everything else.', apply() { G.flags.dark = true; O().oversight = 30; O().approval = clamp(O().approval - 10, 0, 100); O().funds = Math.max(O().funds, 10); G.flags.shutdownPending = false; G.stats.shutdowns++; } },
      { label: 'Stand down', desc: 'End the campaign.', apply() { G.over = { type: 'shutdown', win: false, turn: G.turn }; G.flags.shutdownPending = false; } },
    ],
  },
};

function chooseEvent(i) {
  const ev = G.pending.shift(); if (!ev) return;
  showEventHook(ev);
  const c = EVENTS[ev.id].choices(ev)[i];
  if (c) c.apply(ev);
  const o = G.org; o.approval = clamp(o.approval, 0, 100); o.oversight = clamp(o.oversight, 0, 100);
  liveOrgsAll().forEach((x) => (x.attitude = clamp(x.attitude, -100, 100)));
}
function showEventHook(ev) { const d = EVENTS[ev.id]; if (d.onShow && !ev.shown) { ev.shown = true; d.onShow(ev); } }
