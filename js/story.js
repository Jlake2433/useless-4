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
    choices: () => [{ label: 'Open the bulletin board', desc: '', apply() {} }],
  },

  phase: {
    art: '🔓', title: 'Clearance Raised',
    text: (ev) => `<h3 style="margin:0 0 6px">Level ${ev.p}: ${PHASES[ev.p].name}</h3><p>${PHASES[ev.p].blurb}</p><p><b>Now available:</b></p><ul>${PHASE_UNLOCKS[ev.p].map((u) => `<li>${u}</li>`).join('')}</ul>`,
    choices: () => [{ label: 'Continue', desc: '', apply() {} }],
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

  shutdown: {
    art: '🔒', title: 'Program Terminated',
    text: () => `<p>Congress has pulled your funding. ${esc2(G.org.name)} is finished, at least officially.</p><p>Your heroes are still loyal. Your facilities are still standing, and the threats haven't gone away.</p>`,
    choices: () => [
      { label: 'Go dark: keep operating as a black-ops organization', desc: 'Funding drops 40% permanently. Oversight resets to 30, -10 approval.', apply() { G.flags.dark = true; O().oversight = 30; O().approval = clamp(O().approval - 10, 0, 100); O().funds = Math.max(O().funds, 10); G.flags.shutdownPending = false; G.stats.shutdowns++; } },
      { label: 'Stand down', desc: 'End the campaign.', apply() { G.over = { type: 'shutdown', win: false, turn: G.turn }; G.flags.shutdownPending = false; } },
    ],
  },

  rogue: {
    art: '💔', title: 'Gone Rogue',
    text: (ev) => { const h = G.heroes[ev.hid]; return `<p><b>${esc2(h.alias)}</b> ${esc2(ev.reason)}.</p><p>Last night ${esc2(h.alias)} walked out of headquarters with everything they knew about our people, our safehouses and our weaknesses. This morning they hit us back.</p><p>${esc2(h.alias)} is now a villain on the bulletin board. Bring them in, and you might still be able to bring them home: a captured rogue can be reformed from Containment.</p>`; },
    choices: () => [{ label: 'Bring them in', desc: '', apply() {} }],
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
