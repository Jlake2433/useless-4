// ============================================================
//  ASCENDANT — Codex: the cosmic hierarchy and its beings.
//  Adapted from the creator's universe lore documents.
//  Entries unlock as the campaign reveals them.
// ============================================================

const CODEX_ORDER = ['unknown', 'god', 'sweat', 'faith', 'prime', 'corrupted', 'mortals', 'hope', 'mercy', 'rage', 'siblings', 'pacifier', 'rigor', 'manipulator', 'veyron', 'grudge', 'pinstripe', 'enden', 'guardians', 'cryinglady', 'vroom', 'grief', 'blank'];

const CODEX = {
  unknown: { tier: 'The Hierarchy', title: 'The Unknown', text: [
    'A phantom in the minds of many, believed to be an entity above God and the source of free will.',
    'In truth it does not exist as a separate being. God Himself is the origin of free will. The Unknown is a lie, seeded to mislead creation, and the myth became the foundation of the greatest cosmic deception.',
  ] },
  god: { tier: 'The Hierarchy', title: 'God and All Things', text: [
    'God is the Creator of All Things: infinite in power, limitless in emotion. He could create without overflow, yet chooses not to, allowing the rare shedding of Divine Sweat as an act of love and sacrifice. That willingness preserves the fragility of creation and keeps it free, even when freedom allows rebellion.',
    'All Things is the totality of matter, energy and reality: every dimension, law and living being. All Things obey God\'s will, yet in rare moments of creation or deep thought, His boundless essence overflows.',
  ] },
  sweat: { tier: 'The Hierarchy', title: 'The Divine Sweat', text: [
    'Not literal perspiration, but overflow creation energy: drops of pure divine essence shed when God performs acts of monumental creation or profound thought.',
    'Each drop contains the full pattern of existence, but without His direct guidance. It is not a flaw but a sacrifice, an intentional contradiction born from love of creation. Only a handful of drops have ever fallen in history, and each one births a cosmic being of unparalleled potential, second only to entities like God.',
  ] },
  faith: { tier: 'Prime Offshoot', title: 'Faith, the First Drip', art: ['faith', 'faith_fight', 'faith_hope_street'], text: [
    'Born from the first drop of Divine Sweat, when God conceived free will: an intentional contradiction between absolute power and the desire to create something delicate and self-determining. Faith is the strongest being in the universe short of an entity.',
    'Belief reserve: a finite internal pool of power that lets him perform any ability at a baseline level. He can harness belief from others and stack it without limit. External belief upgrades every ability he uses.',
    'Victory multiplier: every time Faith wins a battle with an ability, that ability grows permanently, until he loses the belief tied to it. If he loses, those multipliers are stripped away and his belief reserve takes a massive hit. He is terrifying when winning and dangerously fragile when losing.',
    'At first he served God, channeling belief from creation back to the Creator. Then jealousy took root. He crafted the Lie of the Unknown, sowed doubt, and pushed God to sweat more than He naturally would, flooding creation with new beings. He created the Four Guardians and waged war on God, and lost.',
  ] },
  prime: { tier: 'The Hierarchy', title: 'Prime Offshoots', text: [
    'The handful of beings born from the rare drops of Divine Sweat throughout history: monuments to moments when God chose to allow contradiction for the sake of beauty. Some stand with God, others against Him, and others follow only their own designs.',
    'Faith, Rage, Mercy and Rigor usually dominate, but power scales dynamically. In a direct matchup within one domain, the stronger specialist always wins, and arsenal and team composition can beat raw power.',
  ] },
  corrupted: { tier: 'The Hierarchy', title: 'Corrupted Offshoots', text: [
    'Beings formed not from pure Sweat but from the corrupted byproducts of the Prime Offshoots: their blood, their tears, their essence. Lesser in power, unstable in form and often more flawed, they make up the B-list of the superhuman world.',
    'In this game, they are the people your Beacon Array finds.',
  ] },
  mortals: { tier: 'The Hierarchy', title: 'Mortal Beings', text: [
    'Humans and other mortal species who inhabit the worlds shaped by the forces above.',
    'Fragile yet adaptable, they remain the most unpredictable players in the cosmic game. They have the greatest capacity for change, for good or for evil.',
  ] },
  hope: { tier: 'Prime Offshoot', title: 'Hope', art: ['hope', 'hope_torment', 'hope_powered', 'faith_hope_shadow'], text: [
    'The only being gifted directly into existence by God rather than sweated into creation. He was once the most powerful being in existence, able to grant any wish, but only if the wish aligns with God\'s will and the worthiness of the one asking.',
    'He was Faith\'s guardian knight in his galactic form, carrying mortals\' wishes to God through Faith, and their bond was so strong that breaking it would kill them both. When Faith rebelled, he tore Hope\'s soul from his body, kept the body as a slave, and forced Hope into a fragile human form. When Faith walks the world in that stolen knight\'s body, Hope is forced to watch.',
    'People see his sandals and robe and assume his power is stretchy skin. In truth he is a glass cannon: near the top of the hierarchy on paper, but physically fragile, slow to act, and unwilling to grant wishes to himself. When he does, Faith breaks free. When Hope dies, often in absurd ways, Faith takes his place.',
    'In game: Hope dies as easily as a mortal. Once every 6 turns he can grant a wish (on his Roster card). Hope on a team doubles its strength against the Crying Lady.',
  ] },
  mercy: { tier: 'Prime Offshoot', title: 'Mercy', art: ['mercy'], text: [
    'The first to care for Earth and its people, born from the earliest whispers of compassion. Dainty and warm, she smiles in battle because she loves protecting others.',
    'Supersonic flight, superspeed, telekinesis, matter manipulation, superskin, and force harnessing: the faster she moves, the harder she hits, until her punches carry the force of meteors. Rage is stronger, but Mercy is more versatile and adaptable.',
    'She and Rage were born together when Justice and Love clashed inside God and two drops of sweat split mid-fall. She can erase any act from reality as though it never happened, but each erasure takes a fragment of her identity. Too much, and she becomes Blank.',
    'In game: Mercy can erase one case per turn from the bulletin board (each erasure risks losing her). She boosts any team facing Rage or his blood-born.',
  ] },
  rage: { tier: 'Prime Offshoot', title: 'Rage', art: ['rage', 'pacifier'], text: [
    'Neither good nor evil: untamable. He acts only when personally challenged, deeply provoked, or when the defenders have fallen. When he arrives it is a colossal event, and the battlefield, and even political structures, are radically changed afterward.',
    'He once fought God and took a blow that nearly killed him, and kept coming. At his peak he could theoretically defeat Faith. Every act Rage takes also fuels Mercy\'s resolve. Neither sibling can truly be destroyed while the other lives.',
    'In game: from Phase 6, a major case you leave unanswered may draw Rage in. The threat ends, and so does much of the region.',
  ] },
  siblings: { tier: 'Prime Offshoots', title: 'The Sibling Beings', art: ['mercy', 'rage', 'cataclysm'], text: [
    'God\'s second great contradiction was the moment Justice and Love clashed inside Him. Two drops of sweat fell at the same time and split mid-fall. Mercy took all the empathy, compassion and desire to protect. Rage took all the righteous fury and destructive will to punish.',
    'If one is destroyed, they reform inside the other as a dormant consciousness until balance tips again. God never intended them to be separated. Their existence apart is a living reminder of how fragile divine contradictions are.',
  ] },
  pacifier: { tier: 'Construct', title: 'The Pacifier', art: ['pacifier'], text: [
    'Created by Faith after he saw Rage survive God\'s strike and keep coming. Not designed to kill Rage, but to stop him from chaining his powers at peak output and to force him into more strategic combat.',
    'No one knows whether it is a being, a weapon or a force. It appears only when Rage is about to unleash his full, unchecked power.',
  ] },
  rigor: { tier: 'Prime Offshoot', title: 'Rigor', art: ['rigor'], text: [
    'A being of pure chrome, and the most powerful being in the universe when Faith is not at his peak. He is the only entity besides God to control reality with total mastery, and the only one with true omniscience.',
    'He keeps to himself and did not fight in the first war. Faith never dared recruit him, knowing Rigor would side with God and could kill Faith outright. Rigor has acted once without God\'s command: he willed an arrogant A-tier being\'s head to implode and cast the remains into a lightless realm outside time. If Rigor acts, there is no second chance.',
  ] },
  manipulator: { tier: 'Unknown', title: 'The Manipulator', art: ['manipulator'], text: [
    'A gaunt, robed figure who reaches out with open hands. Very little is recorded about him.',
    'What is known: he can predict the Crying Lady, but he cannot influence her.',
  ] },
  veyron: { tier: 'Offshoot', title: 'Veyron', art: ['veyron'], text: [
    'A centaur warrior: a man\'s body above the waist, a powerful horse below, with a spear, a weathered cloak and leather armor.',
    'Little else is recorded about him yet.',
  ] },
  grudge: { tier: 'Villain', title: 'Grudge', art: ['grudge'], text: [
    'A red-bearded enforcer in a three-piece suit who settles disputes with a sledgehammer. He never forgets a debt.',
    'Little else is recorded about him yet.',
  ] },
  pinstripe: { tier: 'Villain', title: 'Pinstripe', art: ['pinstripe'], text: [
    'A mountain of a man in a pinstripe suit and a gold watch chain. He runs his city like a business, and he never has to raise his voice.',
    'Little else is recorded about him yet.',
  ] },
  enden: { tier: 'Super-being', title: 'Enden', art: ['enden', 'enden_peak'], text: [
    'A rogue assassin and super-being for hire, and a thin, deadly antihero inspired by old Japanese aesthetics. Half his body surges with red fire, the other half with yellow electricity. He wears a dark faceless mask with glowing elemental eyes.',
    'With everyone else gone or broken, Enden watches, but does not interfere. Unless you pay him.',
    'At his peak, the mask gives way to a roaring face of fire and lightning. In game: Enden shows his peak form from level 5.',
  ] },
  guardians: { tier: 'The First Gods', title: 'The Four Guardians', art: ['guardians'], text: [
    'Created by Faith from humanity\'s purest belief: 400-foot titans presented as Earth\'s protectors, but secretly his first strike force against God.',
    'The First Knight, the Oathbound Sentinel (honor and sworn protection, armor forged from a dying star\'s metal), was cleaved in two by God\'s chosen blade. The First Samurai, the Silent Tempest (precision and speed, a katana that cuts between dimensions), was struck down by a single divine arrow through body and soul. The First African Warrior, the Lion of the Sun (leadership and inspiration, a spear infused with Shaka Zulu\'s spirit), was overwhelmed and his essence scattered to the winds.',
    'The First Viking, Stormbringer (strength, conquest, unbreakable will, an axe that splits mountains), survived and was banished to a sealed realm, where his fury grew for eons.',
  ] },
  cryinglady: { tier: 'Omega / Uncontainable', title: 'The Crying Lady', art: ['cryinglady'], text: [
    'The Endless Widow, She Who Weeps, the Black Spiral. Believed to have been a mortal woman who lost her children, her people and her world, not to war or murder but to apathy. Her pain pierced existence and she was reborn as a cosmic entity of grief and ruin. Not even Faith can recall her true name.',
    'Grief Spin: her legs are a blurry spiral of flesh and wind. She moves at about 2 mph, but bends the perception of time so everyone near her is slowed. Reality itself feels for her: gravity and probability bend in her favor. Her Agony Imprint overwhelms people with grief, and her despair collapses civilizations.',
    'She is immune to physical damage and highly resistant to metaphysical attacks. Hope can weaken her briefly with pure joy. Rigor ignores her. Too powerful to destroy, she is locked in a realm built by ancient gods, but even that realm eventually feels for her and lets her go.',
  ] },
  vroom: { tier: 'Earth-born hero', title: 'Vroom', art: ['vroom'], text: [
    'The fastest man alive. His whole identity was speed and momentum: rushing in before anyone else.',
    'When the Crying Lady drifted near Earth, he was first to act. He ran against her spin to cancel her current, and for a moment it worked. Then her wail tore his headphones away, and her grief broke his mortal mind in an instant. He is remembered as the first Earth-born hero who stood up to her, and as the proof that even gods must be wary of her.',
  ] },
  grief: { tier: 'Inevitability', title: 'The Fall of Faith and the Rise of Grief', art: ['cataclysm'], text: [
    'Faith led a massive war, not against evil, but to restructure power in the universe. Even Hope defied him. Faith lost the war and the will of the universe, and was sealed in a realm of his own mind.',
    'With Faith gone, the universe was leaderless. With Hope detached, no one could inspire a fight. With Mercy mourning, there was no healing. With Rigor silent, no fear held the line. With Enden watching but not interfering, the perfect storm brewed. In that void of emotion, Grief was born.',
    'Grief and Rage, the Cataclysm Lovers, are the pain of loss and the response to pain, united and weaponized. They are not villains. They are inevitability.',
  ] },
  blank: { tier: 'Void', title: 'Blank', art: ['blank'], text: [
    'What Mercy becomes if she erases too much of herself: a mindless cosmic void that consumes without choice.',
  ] },
};
