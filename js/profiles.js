// ============================================================
//  ASCENDANT — character dossiers (origin story + abilities)
//  Lore characters follow the creator's universe documents.
//  Everyone else gets an origin built from their type and history.
// ============================================================

const PROFILES = {
  // ---------------- Heroes ----------------
  mercy: {
    origin: [
      'Born from the earliest whispers of compassion, when humanity first wished not just to survive but to protect each other. The planet itself recognized her spirit and gave her gifts beyond mortal understanding.',
      'She and Rage fell as two drops of Divine Sweat at the same moment, when Justice and Love clashed inside God and split mid-fall. Mercy took all the empathy and the desire to protect. She smiles in battle because she loves protecting people.',
    ],
    abilities: [
      ['Supersonic flight', 'Faster than the fastest jet. Breaks the sound barrier instantly.'],
      ['Superspeed', 'Reflexes that make her nearly untouchable in combat.'],
      ['Telekinesis', 'Moves objects, weapons and enemies with her mind.'],
      ['Matter manipulation', 'Alters density, reshapes metal, disperses harmful energy.'],
      ['Superskin', 'Impervious to physical harm and extremes.'],
      ['Force harnessing', 'Every strike draws on her velocity. At top speed her punches carry the force of meteors.'],
      ['Planetary link', 'Draws strength from Earth itself. Virtually limitless on her home world.'],
      ['Erasure', 'In game: erases one case per turn from reality. Each use takes a piece of who she is; too many and she becomes Blank.'],
    ],
  },
  hope: {
    origin: [
      'The only being gifted directly into existence by God rather than sweated into creation. He was once the most powerful being in existence, and Faith\'s guardian knight, carrying mortals\' wishes to God.',
      'When Faith rebelled, he tore Hope\'s soul out of his body and kept the body as a slave. Hope lives on in a fragile human form, sandals and an old robe. People assume his power is stretchy skin. When Faith walks free in the stolen body, Hope is forced to watch.',
    ],
    abilities: [
      ['Divine wish granting', 'Grants any wish, however impossible, if it aligns with God\'s will. In game: one wish every 6 turns.'],
      ['Paradox overwrite', 'His wishes can resolve contradictions that would challenge creation itself.'],
      ['Iron will', 'Immune to temptation and corruption, even from infinite power.'],
      ['Immortal essence', 'Cannot be destroyed, only transferred or bound. When Hope dies, Faith takes his place.'],
      ['Glass cannon', 'Physically mortal and slow to act. In game: dies as easily as a street agent.'],
      ['Pure joy', 'In game: doubles a team\'s strength against the Crying Lady.'],
    ],
  },
  enden: {
    origin: [
      'A rogue assassin and super-being for hire. Half his body surges with red fire, the other half with yellow electricity, behind a dark faceless mask with glowing elemental eyes.',
      'When the great powers fell silent, Enden watched and did not interfere. He works for whoever pays.',
    ],
    abilities: [
      ['Twin elements', 'Red fire on one side, yellow lightning on the other, used together.'],
      ['Assassin\'s speed', 'Strikes before targets know he is there.'],
      ['Peak form', 'In game: from level 5 his mask gives way to a roaring face of fire and lightning.'],
      ['For hire', 'In game: recruited with money, not intel.'],
    ],
  },
  vroom: {
    origin: [
      'The fastest man alive, and the first Earth-born hero. His whole identity is speed and momentum: rushing in before anyone else. He never takes his headphones off.',
    ],
    abilities: [
      ['Superspeed', 'Faster than any instrument can track.'],
      ['Momentum', 'Can run against a current to cancel it with an equal and opposite force.'],
      ['First in', 'He always acts first. That is his greatest strength, and it will be what kills him.'],
    ],
  },
  viking: {
    origin: [
      'The First Viking, Stormbringer: one of the Four Guardians, 400-foot titans Faith created from humanity\'s purest belief to protect Earth, and secretly to make war on God.',
      'He was the only Guardian to survive the war. He was banished to a sealed realm, where his fury grew for eons.',
    ],
    abilities: [['Domain: strength and conquest', 'Unbreakable will.'], ['Mountain-splitting axe', 'His axe can split mountains.'], ['Titan', 'Four hundred feet tall, born of pure belief.']],
  },
  pacifier: {
    origin: [
      'Faith built the original after watching Rage survive a blow from God and keep coming. No one knows if it was a being, a weapon or a force. Yours was rebuilt from its schematics.',
    ],
    abilities: [['Rage limiter', 'Stops Rage from chaining his powers at peak output.'], ['Counterweight', 'In game: halves the damage Rage does, and strengthens teams in the final battle.']],
  },
  veyron: {
    origin: ['A centaur warrior who stood guard over the villages of the Greek hills. He watches the sky and says little. Nothing else is recorded about where he came from yet.'],
    abilities: [['Spear and hooves', 'A warrior\'s spear and the power of a horse beneath him.']],
  },
  bulwark: {
    origin: ['Major Jack Halloran, volunteer #11 of Project Vanguard, and the world\'s first super soldier. He walked out of the chamber, picked up a 400-pound steel door, and asked what was for lunch. He reads to kids in hospitals on his days off.'],
    abilities: [['Super soldier serum', 'Peak human strength, speed and endurance, and beyond.']],
  },

  // ---------------- Villains ----------------
  faith: {
    origin: [
      'Born from the first drop of Divine Sweat, when God conceived free will. Faith is the strongest being in the universe short of an entity. He once served God, channeling belief back to the Creator, until jealousy took root.',
      'He invented the Lie of the Unknown to make creation doubt God, created the Four Guardians to fight Him, and lost. He was sealed away, and his Church has been gathering belief to free him ever since. He wears Hope\'s stolen body.',
    ],
    abilities: [
      ['Belief reserve', 'A finite pool of power that lets him use any ability at a baseline level.'],
      ['Belief harnessing', 'Draws power from the belief of others and stacks it without limit.'],
      ['Victory multiplier', 'Every win multiplies the ability he used. Every loss strips the multipliers and drains his reserve. In game: unopposed wins grow him (up to ×3); three defeats break him.'],
      ['The ancient sword', 'Carried by the galactic knight\'s body he stole from Hope.'],
    ],
  },
  cryinglady: {
    origin: [
      'The Endless Widow, She Who Weeps, the Black Spiral. Believed to have been a mortal woman who lost her children, her people and her world, not to war or murder, but to apathy. Her grief pierced existence and she was reborn as a cosmic entity of ruin. Not even Faith can recall her true name.',
    ],
    abilities: [
      ['Grief Spin', 'Her legs are a spinning spiral of flesh and wind. She moves at 2 mph but slows everyone else\'s perception of time.'],
      ['Sympathy of reality', 'Gravity, physics and probability bend in her favor.'],
      ['Agony Imprint', 'Overwhelms everyone near her with unfiltered grief.'],
      ['Planetkiller', 'Her despair collapses ecosystems and civilizations.'],
      ['Immune to force', 'In game: mortal heroes do nothing against her, and Offshoots fight at half strength.'],
      ['Cosmic prisoner', 'Can only be driven back into her prison, never destroyed. The prison always lets her go.'],
    ],
  },
  cataclysm: {
    origin: [
      'When Faith fell, the universe was left leaderless and numb. In that void, Grief was born, and Grief found Rage. The pain of loss and the response to pain, united at last.',
      'They are not villains. They are inevitability.',
    ],
    abilities: [['Grief', 'Despair that ends worlds.'], ['Rage', 'A fury that survived a blow from God.'], ['Counters', 'In game: Mercy, Hope and the Pacifier each make your team stronger against them.']],
  },
  blank: {
    origin: ['What remains of Mercy after she erased too much of herself from reality: a soft black silhouette full of drifting lights.'],
    abilities: [['Void', 'A mindless cosmic void that consumes without choice.']],
  },
  pinstripe: {
    origin: ['A mountain of a man who took the city\'s warring street crews and turned them into a business. Every fence, every getaway route and every debt runs through his office. Nobody says his name.'],
    abilities: [['The organization', 'In game: you have to uncover his trail of crews, money men and his enforcer before you can reach him.'], ['Raw strength', 'He doesn\'t need a weapon, and rarely needs to raise his voice.']],
  },
  grudge: {
    origin: ['Pinstripe\'s collector. A red-bearded enforcer in a three-piece suit who settles debts with a sledgehammer. He never forgets one.'],
    abilities: [['Sledgehammer', 'Breaks legs, doors and armored trucks.'], ['Loyalty', 'He never talks. His phone has one number saved: "The Office".']],
  },
  kessel: {
    origin: ['The prophet of the Church of the Unknown, called only "the Baron" by the faithful. He preaches that a power stands above God, and gathers belief for someone imprisoned who is listening to every prayer.'],
    abilities: [['The congregation', 'Every prayer in his sanctuary is a weapon.'], ['Protected', 'In game: you must uncover his recruiters, his arsenal and his assassin to reach him.']],
  },
  mammoth: {
    origin: ['Nobody knows his real name. He first appeared walking straight through a National Guard roadblock outside Detroit, then through the bank vault behind it. He has never been seen to stop, or to run.'],
    abilities: [['Unstoppable momentum', 'Once he starts moving, he keeps moving: walls, vehicles and people get out of the way or go down.'], ['Armored vest and helmet', 'Red plate over a frame that bullets barely bruise.'], ['Chained fists', 'Broken chains wrapped around his forearms turn every punch into a wrecking ball.']],
  },
  serpentine: { origin: ['The Baron\'s personal assassin, who cleans up the Church\'s loose ends.'], abilities: [['Venom', 'Dissolves armor.']] },
};

// ---------- Generated origins for everyone else ----------
function genericOrigin(h) {
  if (h.backstory && h.backstory.length) {
    const when = `Joined ${G.org.name} in week ${h.joined}${h.origin ? `, recruited in ${h.origin}` : ''}.`;
    return h.type === 'abnormal' ? h.backstory.concat([when]) : h.backstory.concat(h.joined ? [when] : []);
  }
  const org = G.org.name;
  const when = `Joined ${org} in week ${h.joined}${h.origin ? `, recruited in ${h.origin}` : ''}.`;
  switch (h.type) {
    case 'agent': return [h.bio, `A mortal with no powers, only training and nerve. ${when}`];
    case 'soldier': return [`A volunteer who survived Project Vanguard, the super soldier serum that pushes a human body past its limits. Not everyone who goes into the chamber comes out.`, h.bio, when];
    case 'abnormal': return [`A Corrupted Offshoot. Beings like this are born from the residue of Prime Offshoots: their spilled blood, tears and essence, carried into ordinary people.`, h.bio, when];
    case 'construct': return [h.bio, `Built, not born. ${when}`];
    case 'galactic': return [h.bio, when];
    default: return [h.bio];
  }
}
function genericVillainOrigin(vid) {
  const v = villainDef(vid);
  if (v.fromHero && G.heroes[v.fromHero]) return (G.heroes[v.fromHero].backstory || []).concat([v.bio]);
  return [v.bio];
}
