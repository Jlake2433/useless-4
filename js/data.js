// ============================================================
//  ASCENDANT — static game data. Everything here is original.
// ============================================================

const PHASES = [
  null,
  { name: 'Task Force', blurb: 'Fight crime across the United States with ordinary agents.' },
  { name: 'Project Vanguard', blurb: 'Your super soldier program is live. Other nations are racing to catch up.' },
  { name: 'The Offshoots', blurb: 'Corrupted Offshoots, the B-list born from the essence of cosmic beings, are appearing everywhere. Find them first.' },
  { name: 'Going Global', blurb: 'Rival institutions have heroes too, and the Church of the Unknown is gathering belief for something imprisoned.' },
  { name: 'Backlash', blurb: 'You are winning, and everyone has noticed. Rival orgs are coming for you.' },
  { name: 'The Crying Lady', blurb: 'A cosmic widow made of grief drifts toward Earth. Mortals cannot touch her. The Prime Offshoots begin to stir.' },
  { name: 'The Coming War', blurb: 'Faith, the First Drip, has broken free. Then comes Grief.' },
];

// ---------------- Map regions ----------------
const US_REGIONS = {
  northeast: { name: 'Northeast', cities: ['New York', 'Boston', 'Philadelphia', 'Pittsburgh'] },
  capital: { name: 'Capital Region', cities: ['Washington, D.C.', 'Baltimore', 'Richmond', 'Charlotte'] },
  southeast: { name: 'Southeast', cities: ['Atlanta', 'Miami', 'Nashville', 'Orlando'] },
  lakes: { name: 'Great Lakes', cities: ['Chicago', 'Detroit', 'Cleveland', 'Minneapolis'] },
  heartland: { name: 'Heartland', cities: ['Kansas City', 'St. Louis', 'Omaha', 'Oklahoma City'] },
  gulf: { name: 'Gulf & Southwest', cities: ['Houston', 'Dallas', 'New Orleans', 'Albuquerque'] },
  mountain: { name: 'Mountain West', cities: ['Denver', 'Las Vegas', 'Phoenix', 'Salt Lake City'] },
  pacific: { name: 'Pacific Coast', cities: ['Los Angeles', 'San Francisco', 'Seattle', 'Portland'] },
};
const HQ_REGION = 'capital';

const WORLD_REGIONS = {
  namerica: { name: 'North America', cities: ['Toronto', 'Mexico City', 'Havana', 'Vancouver'] },
  samerica: { name: 'South America', cities: ['São Paulo', 'Buenos Aires', 'Bogotá', 'Lima'] },
  weurope: { name: 'Western Europe', cities: ['London', 'Paris', 'Berlin', 'Rome'] },
  eeurope: { name: 'Eastern Europe', cities: ['Warsaw', 'Kyiv', 'Bucharest', 'Athens'] },
  russia: { name: 'Russia', cities: ['Moscow', 'St. Petersburg', 'Novosibirsk', 'Vladivostok'] },
  mideast: { name: 'Middle East', cities: ['Istanbul', 'Tehran', 'Riyadh', 'Dubai'] },
  nafrica: { name: 'North Africa & Sahel', cities: ['Cairo', 'Casablanca', 'Algiers', 'Khartoum'] },
  wafrica: { name: 'West & Central Africa', cities: ['Lagos', 'Accra', 'Dakar', 'Abidjan'] },
  safrica: { name: 'East & Southern Africa', cities: ['Nairobi', 'Johannesburg', 'Addis Ababa', 'Kinshasa'] },
  casia: { name: 'Central Asia', cities: ['Almaty', 'Tashkent', 'Kabul', 'Bishkek'] },
  sasia: { name: 'South Asia', cities: ['Mumbai', 'Delhi', 'Karachi', 'Dhaka'] },
  easia: { name: 'East Asia', cities: ['Beijing', 'Tokyo', 'Shanghai', 'Seoul'] },
  seasia: { name: 'Southeast Asia', cities: ['Jakarta', 'Manila', 'Bangkok', 'Singapore'] },
  oceania: { name: 'Oceania', cities: ['Sydney', 'Auckland', 'Melbourne', 'Port Moresby'] },
};

// The Realms map. deep = needs Realm Gates. nospawn = never used for random cases.
const SPACE_NODES = {
  orbit: { name: 'Earth Orbit', x: 120, y: 260, deep: false },
  moon: { name: 'The Moon', x: 240, y: 160, deep: false },
  heavens: { name: 'The Heavens', x: 380, y: 300, deep: false },
  weeping: { name: 'The Weeping Prison', x: 500, y: 170, deep: false },
  sealed: { name: 'The Sealed Realm', x: 630, y: 320, deep: true },
  mind: { name: "Faith's Mind", x: 740, y: 150, deep: true, nospawn: true },
  lightless: { name: 'The Lightless Realm', x: 850, y: 300, deep: true, nospawn: true },
  edge: { name: 'The Edge of All Things', x: 940, y: 150, deep: true },
};

// ---------------- Personnel ----------------
const HERO_TYPES = {
  agent: { label: 'Agent', icon: '🕴', upkeep: 0.5, death: 0.22, color: '#64748b' },
  soldier: { label: 'Super Soldier', icon: '🛡', upkeep: 1.5, death: 0.12, color: '#2563eb' },
  abnormal: { label: 'Offshoot', icon: '✦', upkeep: 2, death: 0.1, color: '#9333ea' },
  galactic: { label: 'Prime Offshoot', icon: '☄', upkeep: 4, death: 0.05, color: '#ea580c' },
  construct: { label: 'Construct', icon: '⚙', upkeep: 1, death: 0.15, color: '#0d9488' },
};
// Tier from raw power. Prime tier and above can't die (with rare exceptions).
const TIERS = [
  { min: 0, name: 'Street' },
  { min: 40, name: 'Enhanced' },
  { min: 110, name: 'B-List' },
  { min: 400, name: 'A-Tier' },
  { min: 1200, name: 'Prime' },
  { min: 6000, name: 'Divine' },
];

const TRAITS = {
  Leader: 'Team power +10%.',
  Tactician: 'Team power +8%. Better odds on crime incidents.',
  Tech: '+10% power.',
  Tank: 'Rarely injured. Half the chance of dying.',
  Speedster: 'Team power +5%. Gets the team home: injuries are less likely.',
  Blaster: '+20% power against threats over 500.',
  Psychic: '+20% recruitment chance on leads.',
  Healer: 'Halves injuries for the whole team.',
  Phaser: 'Almost impossible to kill.',
  Teleporter: 'Can deploy anywhere on Earth, even before you have global reach.',
  Charismatic: '+15% recruitment chance on leads.',
  Unstable: 'Powerful, but may lose control: small chance of collateral damage.',
};

// Corrupted Offshoot power sets
const ABNORMAL_POWERS = [
  { power: 'pyrokinesis', trait: 'Blaster', names: ['Cinder', 'Kindle', 'Wildfire', 'Scorch', 'Ashfall'] },
  { power: 'magnetism', trait: 'Blaster', names: ['Lodestone', 'Polarity', 'Ferrous', 'Fieldline'] },
  { power: 'telepathy', trait: 'Psychic', names: ['Whisper', 'Cortex', 'Lucid', 'Murmur'] },
  { power: 'super strength', trait: 'Tank', names: ['Anvil', 'Boulder', 'Monolith', 'Granite'] },
  { power: 'super speed', trait: 'Speedster', names: ['Blur', 'Streak', 'Slipstream', 'Redline'] },
  { power: 'intangibility', trait: 'Phaser', names: ['Wisp', 'Glimmer', 'Driftwalker', 'Haze'] },
  { power: 'weather control', trait: 'Blaster', names: ['Squall', 'Cyclone', 'Monsoon', 'Thunderhead'] },
  { power: 'teleportation', trait: 'Teleporter', names: ['Blink', 'Jaunt', 'Elsewhere', 'Fold'] },
  { power: 'healing touch', trait: 'Healer', names: ['Mender', 'Solace', 'Lifeline', 'Balm'] },
  { power: 'density control', trait: 'Tank', names: ['Ballast', 'Leadfoot', 'Bedrock'] },
  { power: 'sonic screams', trait: 'Blaster', names: ['Banshee Girl', 'Resonance', 'Shatter'] },
  { power: 'precognition', trait: 'Tactician', names: ['Augur', 'Foresight', 'Sibyl'] },
];

const NAMES = {
  first: ['Dana', 'Marcus', 'Elena', 'Tom', 'Aisha', 'Ray', 'Nina', 'Carlos', 'Grace', 'Owen', 'Priya', 'Luis', 'Hannah', 'Devon', 'Mei', 'Jamal', 'Sofia', 'Eli', 'Rosa', 'Kenji', 'Tess', 'Andre', 'Lena', 'Malik', 'Ivy', 'Victor', 'Noor', 'Caleb', 'Zoe', 'Felix'],
  last: ['Reyes', 'Cole', 'Hart', 'Okafor', 'Novak', 'Brooks', 'Park', 'Duarte', 'Walsh', 'Mercer', 'Singh', 'Ortega', 'Kim', 'Vance', 'Holt', 'Bishop', 'Calloway', 'Nguyen', 'Ford', 'Adler', 'Moreno', 'Sato', 'Grant', 'Pierce', 'Lund', 'Hale'],
  soldier: ['Bulwark', 'Halberd', 'Sentry', 'Longbow', 'Rampart', 'Gauntlet', 'Paladin', 'Ironside', 'Outrider', 'Lancer', 'Breaker', 'Bastion', 'Vanguard', 'Aegis', 'Spearhead', 'Redoubt', 'Torchbearer', 'Keystone', 'Liberty', 'Overwatch'],
};

// Prime Offshoots: beings born from Divine Sweat who can be recruited (from your lore)
const GALACTIC_HEROES = [
  { id: 'mercy', alias: 'Mercy', name: 'The First to Care', power: 3200, traits: ['Speedster', 'Tank', 'Psychic'], deep: false, diff: 0.15,
    bio: 'The first being to care for Earth and its people. Supersonic flight, superspeed, telekinesis, matter manipulation, superskin, and punches that carry the force of meteors at top speed. She smiles in battle because she loves protecting people.' },
  { id: 'hope', alias: 'Hope', name: 'The Wish-Granter', power: 120, traits: ['Healer', 'Charismatic'], deep: false, diff: 0, fragile: true,
    bio: 'A frail man in sandals and an ancient robe. People assume his power is stretchy skin. In truth he can grant any wish that aligns with God\'s will, and he refuses to grant one to himself.' },
  { id: 'enden', alias: 'Enden', name: 'Assassin for Hire', power: 1600, traits: ['Blaster', 'Speedster'], deep: false, diff: 0.1, fundsCost: 60,
    bio: 'A rogue super-being for hire. Half his body surges with red fire, the other half with yellow electricity, behind a dark faceless mask with glowing elemental eyes.' },
];
// Relics of the Four Guardians, recovered from The Heavens
const RELICS = [
  { id: 'armor', name: "The First Knight's star-metal armor", trait: 'Tank', mult: 1.35 },
  { id: 'katana', name: "The First Samurai's dimension-cutting katana", trait: 'Phaser', mult: 1.4 },
  { id: 'spear', name: 'The Spear of the Lion of the Sun', trait: 'Leader', mult: 1.35 },
];

// ---------------- Facilities ----------------
// cost in $M per level (index 0 = building level 1), time in turns
const FACILITIES = {
  command: { name: 'Command Center', icon: '🛰', max: 3, cost: [0, 30, 80], time: [0, 3, 5], desc: ['', 'Lets you run 6 missions per turn and earns +2 influence per turn.', 'Lets you run 9 missions per turn, earns +4 influence per turn, and is needed for orbital ops.'], base: 1 },
  training: { name: 'Hero Wing', icon: '🏋', max: 3, cost: [12, 30, 70], time: [2, 3, 4], desc: ['Train heroes (+30 XP/turn). Required for the super soldier program.', 'Training gives +50 XP/turn, and soldiers are ready 1 turn faster.', 'Training gives +80 XP/turn. Soldiers come out 20% stronger.'] },
  rnd: { name: 'R&D Lab', icon: '🧪', max: 3, cost: [0, 20, 60], time: [0, 3, 5], desc: ['Research: 8 points per turn.', 'Research: 20 points per turn.', 'Research: 40 points per turn.'], base: 1 },
  medical: { name: 'Medical Bay', icon: '⚕', max: 3, cost: [10, 25, 50], time: [2, 3, 4], desc: ['Heroes heal 1 extra turn per turn. Death chance -20%.', 'Death chance -35%.', 'Death chance -50%.'] },
  beacon: { name: 'Beacon Array', icon: '📡', max: 3, cost: [20, 40, 90], time: [3, 4, 5], desc: ['Detects abnormals: new recruitment leads, +2 intel per turn.', 'More and stronger leads, +4 intel per turn.', 'Detects signals from deep space, +6 intel per turn.'], req: 'beacon' },
  containment: { name: 'Containment', icon: '🔒', max: 3, cost: [10, 30, 60], time: [2, 3, 4], desc: ['Holds 2 captured villains.', 'Holds 5 captured villains. Fewer breaches.', 'Holds 10 captured villains. Breaches are rare.'] },
  hangar: { name: 'Hangar', icon: '✈', max: 3, cost: [25, 45, 120], time: [3, 4, 6], desc: ['Global reach: deploy heroes anywhere on Earth.', 'Faster deployments: +1 turn on every overseas deadline.', 'Orbital launch: reach space (requires Orbital Launch Systems).'], req: 'globalops' },
  quarters: { name: 'Quarters', icon: '🛏', max: 3, cost: [8, 20, 45], time: [1, 2, 3], desc: ['Roster capacity 12.', 'Roster capacity 18.', 'Roster capacity 26.'] },
};
const ROSTER_CAP = [8, 12, 18, 26];
const CONTAIN_CAP = [0, 2, 5, 10];
const RP_BY_LAB = [3, 8, 20, 40];
const MISSIONS_BY_CMD = [3, 4, 6, 9];

// ---------------- Research ----------------
const RESEARCH = [
  { id: 'tactics', name: 'Tactical Doctrine', cost: 25, req: [], desc: 'Agents +15% power.' },
  { id: 'forensics', name: 'Forensic Analytics', cost: 30, req: [], desc: '+1 intel per turn. Crime incidents give you 1 extra turn.' },
  { id: 'serum1', name: 'Project Vanguard: Super Soldier Serum', cost: 90, req: [], desc: 'Create super soldiers. Begins Phase 2.', milestone: true },
  { id: 'exo', name: 'Exo-Armor Mk I', cost: 70, req: ['tactics'], desc: 'Agents +40% power, super soldiers +15%.' },
  { id: 'beacon', name: 'Sweat Residue Detection', cost: 80, req: ['serum1'], desc: 'Lets you build the Beacon Array to find Offshoots.' },
  { id: 'globalops', name: 'Global Operations Doctrine', cost: 120, req: ['serum1'], desc: 'Lets you build the Hangar for missions anywhere on Earth.' },
  { id: 'suppress', name: 'Power Suppression Fields', cost: 110, req: ['beacon'], desc: 'Containment can hold superhuman-tier villains.' },
  { id: 'serum2', name: 'Serum II', cost: 160, req: ['serum1'], desc: 'All super soldiers x1.8 power.' },
  { id: 'gene', name: 'Gene Amplification', cost: 180, req: ['beacon'], desc: 'All Offshoots +30% power.' },
  { id: 'counterintel', name: 'Counter-Intelligence Division', cost: 150, req: ['globalops'], desc: 'Rival sabotage halved. +2 intel per turn.' },
  { id: 'exo2', name: 'Exo-Armor Mk V', cost: 260, req: ['exo', 'serum2'], desc: 'Agents and constructs x2 power.' },
  { id: 'serum3', name: 'Serum III: Titan Protocol', cost: 420, req: ['serum2', 'gene'], desc: 'All super soldiers x2 more power.' },
  { id: 'orbital', name: 'Orbital Launch Systems', cost: 300, req: ['globalops'], desc: 'Hangar level 3 reaches Earth orbit and the nearer realms.' },
  { id: 'xeno', name: 'Divine Sweat Theory', cost: 280, req: ['orbital'], desc: 'Understand the Prime Offshoots. +30% chance to recruit them.' },
  { id: 'vashtitech', name: 'Guardian Relic Forging', cost: 450, req: ['xeno'], desc: 'Study the Four Guardians\' war-craft. Every hero +25% power.' },
  { id: 'fold', name: 'Realm Gates', cost: 500, req: ['xeno'], desc: 'Open doors to the deep realms: the Sealed Realm and the Edge of All Things.' },
  { id: 'pacifier', name: 'The Pacifier Schematics', cost: 600, req: ['xeno'], desc: "Rebuild Faith's counterweight to Rage. Rage's rampages do half the damage, and the Pacifier joins your roster." },
  { id: 'anchor', name: 'Belief Shielding', cost: 650, req: ['vashtitech'], desc: 'Cut Faith off from stolen belief. Without it, Faith and belief-fed threats are 3x stronger.' },
  { id: 'ascension', name: 'Faith Surge Protocol', cost: 1000, req: ['anchor', 'serum3'], desc: 'Channel collective belief the way Faith does. Every hero x1.6 power.' },
];

// ---------------- Rival institutions ----------------
const ORGS = [
  { id: 'crown', name: 'Crown Division', home: 'weurope', color: '#dc2626', leader: 'Director Margaret Ashdown', style: 'diplomatic', power: 180, growth: 0.035,
    heroes: [['Lionheart', 140], ['Dame Tempest', 120], ['Spitfire', 70]], pitch: "Britain's century-old secret service for the uncanny. Polite, patient and very well connected." },
  { id: 'zarya', name: 'Project Zarya', home: 'russia', color: '#f97316', leader: 'General Arkady Volkov', style: 'aggressive', power: 220, growth: 0.04,
    heroes: [['Iron Steppe', 160], ['Tsarina', 130], ['Polar Night', 90]], pitch: 'A Cold War super soldier program that never shut down. It believes strength is the only diplomacy.' },
  { id: 'tianmen', name: 'Tianmen Bureau', home: 'easia', color: '#eab308', leader: 'Director Wen Lihua', style: 'strategic', power: 200, growth: 0.045,
    heroes: [['Jade Dragon', 170], ['Celestial Blade', 110], ['Thousand Hands', 100]], pitch: 'Disciplined, patient and thinking fifty years ahead.' },
  { id: 'okoro', name: 'Okoro Institute', home: 'wafrica', color: '#16a34a', leader: 'Dr. Adaeze Okoro', style: 'idealist', power: 150, growth: 0.04,
    heroes: [['Sunspear', 130], ['Harmattan', 110], ['River Queen', 100]], pitch: 'A sanctuary and school for abnormals. They protect their own first.' },
  { id: 'helix', name: 'Helix Consortium', home: 'seasia', color: '#06b6d4', leader: 'CEO Lucien Varga', style: 'ruthless', power: 170, growth: 0.05,
    heroes: [['Gilt', 120], ['Proxy', 100], ['Mercurion', 110]], pitch: 'A private military megacorp. Heroes as a service, for whoever pays.' },
];
const PLAYER_COLOR = '#3b82f6';

// ---------------- Named villains ----------------
// phase = earliest phase they can appear; map = where; reality = boosted without Reality Anchors
const VILLAINS = [
  { id: 'rattler', alias: 'Rattler', power: 38, phase: 1, map: 'us', bio: 'Runs guns up the I-95 corridor. Never sleeps in the same bed twice.' },
  { id: 'dolores', alias: 'Mama Dolores', power: 52, phase: 1, map: 'us', bio: 'Grandmother, philanthropist, and head of the largest crime family in the Gulf.' },
  { id: 'sawtooth', alias: 'Sawtooth', power: 66, phase: 1, map: 'us', bio: 'A cage fighter who sharpened his own teeth. Wanted in nine states.' },
  { id: 'hexkey', alias: 'Hexkey', power: 45, phase: 1, map: 'us', bio: 'A hacker who can turn a city\'s traffic grid into a weapon.' },
  { id: 'overload', alias: 'Overload', power: 130, phase: 2, map: 'us', bio: 'A failed serum test subject who now glows like a reactor.' },
  { id: 'mesmer', alias: 'The Mesmer', power: 160, phase: 3, map: 'us', bio: 'An abnormal hypnotist who has a crowd do his robberies for him.' },
  { id: 'pinstripe', alias: 'Pinstripe', power: 320, phase: 3, map: 'us', bio: 'A mountain of a man in a pinstripe suit and a gold watch chain. He runs his city like a business, and he never has to raise his voice.' },
  { id: 'grudge', alias: 'Grudge', power: 240, phase: 3, map: 'us', bio: 'A red-bearded enforcer in a three-piece suit who settles disputes with a sledgehammer. He never forgets a debt.' },
  { id: 'gravel', alias: 'Gravel', power: 210, phase: 3, map: 'us', bio: 'Made of rubble. Grows bigger with every building he knocks down.' },
  { id: 'kessel', alias: 'Baron Viktor Kessel', power: 850, phase: 4, map: 'world', bio: 'Prophet of the Church of the Unknown. He preaches that a higher power stands above God, and gathers belief for someone who is listening.' },
  { id: 'serpentine', alias: 'Serpentine', power: 480, phase: 4, map: 'world', bio: "The Church's chief assassin. Venom that dissolves armor." },
  { id: 'cartographer', alias: 'The Cartographer', power: 400, phase: 4, map: 'world', bio: 'Can fold a city map and move the city with it.' },
  { id: 'lazarus', alias: 'Lazarus Engine', power: 700, phase: 5, map: 'world', bio: 'A Church war machine that rebuilds itself from whatever it destroys.' },
  { id: 'tearborn', alias: 'The Tearborn', power: 2400, phase: 6, map: 'space', bio: "Corrupted Offshoots born from the Crying Lady's tears. Where they walk, people forget how to stop crying." },
  { id: 'ichor', alias: 'Ichor', power: 3000, phase: 6, map: 'world', mercyBane: true, bio: "A Corrupted Offshoot that grew from the blood Rage spilled when God struck him. It has his temper and none of his restraint." },
  { id: 'cleaved', alias: 'The Cleaved Knight', power: 4200, phase: 7, map: 'world', reality: true, bio: "The two halves of the First Knight, cleaved by God's chosen blade, stitched back together by Faith's belief." },
  { id: 'wardenprime', alias: 'Warden Prime', power: 5000, phase: 7, map: 'world', bio: 'The mind behind the Warden Engines. It has decided all superhumans are a threat.' },
  // Special villains, driven by the story rather than random activation
  { id: 'cryinglady', alias: 'The Crying Lady', power: 9000, phase: 99, map: 'space', region: 'orbit', special: true, bio: 'The Endless Widow. A mortal woman who lost everything to apathy, reborn as grief itself. Her legs spin in a blur of flesh and wind; reality bends in sympathy. Physical force cannot touch her. Hope can weaken her with pure joy.' },
  { id: 'faith', alias: 'Faith', power: 7000, phase: 99, map: 'world', special: true, reality: true, bio: 'The First Drip: the strongest being in the universe short of an entity. He turns belief into power. Every victory multiplies him; every defeat strips it away.' },
];
const CATACLYSM = { id: 'cataclysm', alias: 'Grief & Rage, the Cataclysm Lovers', power: 24000, bio: 'The pain of loss and the response to pain, finally united and weaponized. They are not villains. They are inevitability.' };

// ---------------- Incident templates ----------------
// p = [minPhase, maxPhase]; t = threat range; d = deadline range; k = kind
const INCIDENTS = [
  // US street crime
  { map: 'us', p: [1, 3], k: 'crime', t: [12, 30], d: [2, 3], f: 'Armed robbery at a {city} jewelry exchange' },
  { map: 'us', p: [1, 3], k: 'crime', t: [20, 45], d: [2, 3], f: 'Gang shootout in downtown {city}' },
  { map: 'us', p: [1, 4], k: 'crime', t: [25, 55], d: [1, 2], f: 'Hostage standoff at a {city} bank' },
  { map: 'us', p: [1, 3], k: 'crime', t: [30, 60], d: [2, 3], f: 'Illegal arms shipment arriving at the {city} docks' },
  { map: 'us', p: [1, 3], k: 'crime', t: [40, 75], d: [2, 4], f: 'Cartel convoy moving through the {region}' },
  { map: 'us', p: [1, 4], k: 'crime', t: [35, 70], d: [1, 2], f: 'Serial bomber targeting {city} transit' },
  { map: 'us', p: [1, 5], k: 'disaster', t: [20, 60], d: [1, 2], f: 'Chemical plant fire in {city}: civilians trapped' },
  // US powered
  { map: 'us', p: [2, 4], k: 'crime', t: [60, 130], d: [2, 3], f: 'Black-market serum knockoffs being sold in {city}' },
  { map: 'us', p: [2, 5], k: 'crime', t: [70, 150], d: [2, 3], f: 'Powered crew hitting armored trucks in {city}' },
  { map: 'us', p: [3, 5], k: 'abnormal', t: [80, 170], d: [1, 2], f: 'A frightened Offshoot kid is tearing up {city}', lead: true },
  { map: 'us', p: [3, 6], k: 'crime', t: [60, 130], d: [1, 2], f: 'Anti-Offshoot riot in {city}' },
  { map: 'us', p: [4, 6], k: 'villain', t: [160, 360], d: [2, 3], f: 'Church of the Unknown cell raiding a {city} research lab' },
  { map: 'us', p: [5, 7], k: 'crime', t: [400, 900], d: [2, 3], f: 'Warden Engine malfunction in {city}', flag: 'wardens' },
  { map: 'us', p: [6, 7], k: 'alien', t: [700, 1600], d: [2, 3], f: 'Grief epidemic in {city}: people are walking into the sea' },
  { map: 'us', p: [7, 7], k: 'cosmic', t: [1500, 4000], d: [2, 3], f: 'Faith surge over {city}: belief is warping reality', reality: true },
  // World
  { map: 'world', p: [4, 6], k: 'crime', t: [100, 260], d: [2, 3], f: 'Terrorist siege in {city}' },
  { map: 'world', p: [4, 6], k: 'villain', t: [220, 520], d: [2, 4], f: 'Church of the Unknown temple-arsenal uncovered near {city}' },
  { map: 'world', p: [4, 7], k: 'crime', t: [260, 620], d: [2, 3], f: 'Superhuman warlord seizes {city}' },
  { map: 'world', p: [4, 7], k: 'disaster', t: [80, 220], d: [1, 2], f: 'Earthquake in {city}: rescue needed' },
  { map: 'world', p: [4, 6], k: 'crime', t: [150, 400], d: [2, 3], f: 'Coup attempt in {city} backed by powered mercenaries' },
  { map: 'world', p: [4, 6], k: 'abnormal', t: [120, 300], d: [2, 3], f: 'Offshoot refugee crisis in the {region}', lead: true },
  { map: 'world', p: [6, 7], k: 'alien', t: [800, 2100], d: [2, 3], f: 'Corrupted Offshoots spawned from spilled ichor outside {city}' },
  { map: 'world', p: [7, 7], k: 'cosmic', t: [2000, 5000], d: [2, 3], f: "Faith's believers are rising across the {region}", reality: true },
  // Space
  { map: 'space', p: [6, 7], k: 'alien', t: [500, 1200], d: [2, 4], f: 'An Echo of Regret is haunting {node}' },
  { map: 'space', p: [6, 7], k: 'alien', t: [1500, 3500], d: [3, 4], f: 'Corrupted Offshoots are breeding in {node}' },
  { map: 'space', p: [6, 7], k: 'salvage', t: [700, 1500], d: [2, 4], f: 'A relic of the First War has surfaced in {node}', node: 'heavens' },
  { map: 'space', p: [6, 7], k: 'alien', t: [1200, 2600], d: [2, 3], f: 'A belief storm is tearing open {node}' },
  { map: 'space', p: [7, 7], k: 'cosmic', t: [3000, 7000], d: [2, 4], f: "Faith's war-host is massing in {node}", reality: true },
];

const KIND_META = {
  crime: { icon: '🚨', label: 'Crime' },
  disaster: { icon: '🔥', label: 'Rescue' },
  abnormal: { icon: '✦', label: 'Offshoot' },
  villain: { icon: '💀', label: 'Villain' },
  rival: { icon: '⚔', label: 'Rival strike' },
  alien: { icon: '🜂', label: 'Cosmic fallout' },
  salvage: { icon: '⚔', label: 'Relic' },
  trail: { icon: '🔎', label: 'Trail' },
  cosmic: { icon: '🌀', label: 'Cosmic' },
  coalition: { icon: '🤝', label: 'Ally request' },
  raid: { icon: '🎯', label: 'Your raid' },
};

// ---------------- Story text ----------------
const STORY = {
  intro: (org) => `<p><b>Washington, D.C., January.</b> Crime in American cities has hit a forty-year high. Some of it is ordinary. Some of it isn't: armored trucks torn open by hand, a bank robber who walked through a wall.</p>
<p>The President has signed an executive order creating <b>${org}</b>, a small federal task force with a big mandate: stop the crimes the police can't. You are its Director.</p>
<p>You have a handful of agents, an old Army building in the capital, and a budget that depends on results. Pick your fights from the <b>bulletin board</b>, research the future in your <b>R&D lab</b>, and keep Congress and the public on your side.</p>
<p>Your scientists have a project they want to show you. They're calling it <b>Vanguard</b>.</p>`,
};
