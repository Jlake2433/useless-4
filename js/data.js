// ============================================================
//  ASCENDANT — static game data. Everything here is original.
// ============================================================

const PHASES = [
  null,
  { name: 'Domestic Intelligence', blurb: 'A federal intelligence agency handling threats inside the United States with trained agents.' },
  { name: 'Project Vanguard', blurb: 'The super soldier serum works. Build an army of enhanced humans.' },
  { name: 'The Offshoots', blurb: 'People born with powers are everywhere. Find and recruit them before anyone else does.' },
  { name: 'Going Global', blurb: 'Hostile organizations operate worldwide, and rival institutions want the same people you do.' },
  { name: 'Backlash', blurb: 'You are the strongest institution on Earth. Everyone else wants that to change.' },
  { name: 'Galactic Threats', blurb: 'Threats from beyond Earth have arrived. Reach the realms.' },
  { name: 'The Cosmic War', blurb: 'The most powerful beings in existence are moving on Earth.' },
];
// What each clearance level unlocks (shown when you reach it)
const PHASE_UNLOCKS = [
  null,
  ['Domestic crime and intelligence cases', 'Agent recruitment', 'Organizations to uncover'],
  ['Super soldier program (Recruit tab)', 'Powered criminals', 'The Ledger Syndicate'],
  ['Offshoot recruitment leads from the Beacon Array', 'Champions: your superpowered heroes'],
  ['World map and overseas cases', 'Rival institutions, the World Council and politics', 'Global organizations'],
  ['Rival strikes against you', 'The Overwatch Directive'],
  ['The Realms map', 'Prime Offshoot recruits', 'Galactic organizations'],
  ['Cosmic-tier threats', "Faith's War-Host", 'The final threat'],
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
  agent: { label: 'Agent', icon: '🕴', upkeep: 0.5, color: '#64748b' },
  soldier: { label: 'Super Soldier', icon: '🛡', upkeep: 1.5, color: '#2563eb' },
  abnormal: { label: 'Offshoot', icon: '✦', upkeep: 2, color: '#9333ea' },
  galactic: { label: 'Prime Offshoot', icon: '☄', upkeep: 4, color: '#ea580c' },
  construct: { label: 'Construct', icon: '⚙', upkeep: 1, color: '#0d9488' },
};
// Tier from raw power. Prime tier and above can't die.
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
  Tactician: 'Team power +8%. Better odds on crime and intelligence cases.',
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
  Immortal: 'Cannot die. A fatal blow knocks them out for several turns instead.',
  Ghost: '+20% power on intelligence cases.',
  Marksman: '+15% power against villains.',
};

// ---------------- Stats ----------------
// Every character has Combat / Intel / Stealth multipliers. Cases weight them.
const STAT_NAMES = ['Combat', 'Intel', 'Stealth'];
const KIND_STATS = {
  crime: [0.6, 0.2, 0.2], disaster: [0.5, 0.2, 0.3], abnormal: [0.5, 0.3, 0.2], villain: [0.8, 0.1, 0.1],
  intel: [0.1, 0.55, 0.35], rival: [0.6, 0.2, 0.2], raid: [0.5, 0.15, 0.35], alien: [0.75, 0.15, 0.1],
  cosmic: [0.8, 0.1, 0.1], salvage: [0.3, 0.5, 0.2], coalition: [0.6, 0.2, 0.2],
};
const KIND_STAT_LABEL = (k) => { const w = KIND_STATS[k] || KIND_STATS.crime; const i = w.indexOf(Math.max(...w)); return STAT_NAMES[i]; };

// Specialties for agents, super soldiers, constructs and Prime Offshoots
const SPECS = {
  operator: { label: 'Operator', stats: [1.3, 0.8, 0.9], trait: 'Leader', desc: 'Special operations veteran. Leads from the front.' },
  marksman: { label: 'Marksman', stats: [1.25, 0.9, 1.0], trait: 'Marksman', desc: 'Long-range precision.' },
  breacher: { label: 'Breacher', stats: [1.45, 0.7, 0.7], trait: 'Tank', desc: 'First through every door.' },
  infiltrator: { label: 'Infiltrator', stats: [0.8, 1.0, 1.45], trait: 'Ghost', desc: 'Gets in and out without being seen.' },
  analyst: { label: 'Analyst', stats: [0.6, 1.6, 0.8], trait: 'Tactician', desc: 'Sees the pattern before anyone else.' },
  hacker: { label: 'Hacker', stats: [0.6, 1.45, 1.1], trait: 'Tech', desc: 'Every network is a door.' },
  negotiator: { label: 'Negotiator', stats: [0.7, 1.3, 1.0], trait: 'Charismatic', desc: 'Talks people down, and talks recruits in.' },
  medic: { label: 'Field Medic', stats: [0.85, 1.1, 0.9], trait: 'Healer', desc: 'Keeps the team alive.' },
  vanguard: { label: 'Vanguard', stats: [1.3, 0.85, 0.85], trait: null, desc: 'The standard super soldier: stronger, faster, tougher.' },
  sentinel: { label: 'Sentinel', stats: [1.2, 0.8, 0.7], trait: 'Tank', desc: 'A wall that walks.' },
  ranger: { label: 'Ranger', stats: [1.05, 0.95, 1.3], trait: 'Speedster', desc: 'Enhanced scout and hunter.' },
  commando: { label: 'Commando', stats: [1.15, 1.0, 1.0], trait: 'Leader', desc: 'Enhanced squad leader.' },
  construct: { label: 'Construct', stats: [1.35, 0.7, 0.6], trait: null, desc: 'Built for war.' },
  prime: { label: 'Prime', stats: [1.2, 1.0, 1.0], trait: null, desc: 'Born of Divine Sweat.' },
};
const AGENT_SPECS = ['operator', 'marksman', 'breacher', 'infiltrator', 'analyst', 'hacker', 'negotiator', 'medic'];
const SOLDIER_SPECS = ['vanguard', 'vanguard', 'sentinel', 'ranger', 'commando'];

// ---------------- Danger ----------------
// Each case gets a danger rating. Death chance per hero scales with it.
const DANGER = [
  { name: 'Low', death: 0.01, color: '#3f8f5f' },
  { name: 'Moderate', death: 0.035, color: '#a7920a' },
  { name: 'High', death: 0.08, color: '#c2410c' },
  { name: 'Extreme', death: 0.15, color: '#b3261e' },
  { name: 'Lethal', death: 0.26, color: '#6b0f0a' },
];

// ---------------- Gear ----------------
// pow = all-stat multiplier, com/int/stl = single-stat multipliers, death/inj = casualty multipliers
const GEAR = {
  armor1: { slot: 'armor', name: 'Kevlar-Weave Suit', req: 'kevlar', cost: 4, pow: 1.1, death: 0.8 },
  armor2: { slot: 'armor', name: 'Exo-Armor Mk I', req: 'exo', cost: 12, pow: 1.3, death: 0.65, inj: 0.8 },
  armor3: { slot: 'armor', name: 'Exo-Armor Mk V', req: 'exo2', cost: 30, pow: 1.6, death: 0.5, inj: 0.7 },
  weapon1: { slot: 'weapon', name: 'Smart Rifle', req: 'smartrifle', cost: 3, com: 1.2 },
  weapon2: { slot: 'weapon', name: 'Ember Carbine', req: 'ember', cost: 10, com: 1.45 },
  weapon3: { slot: 'weapon', name: 'Plasma Lance', req: 'plasma', cost: 25, com: 1.8 },
  optics: { slot: 'gadget', name: 'Tactical Optics', req: 'optics', cost: 3, int: 1.3 },
  medkit: { slot: 'gadget', name: 'Field Medkit', req: 'medkit', cost: 4, inj: 0.6, death: 0.85 },
  cloak: { slot: 'gadget', name: 'Camouflage Rig', req: 'cloak', cost: 12, stl: 1.5 },
  phase: { slot: 'gadget', name: 'Phase Shifter', req: 'phase', cost: 30, stl: 1.2, death: 0.3 },
};
const GEAR_SLOTS = ['armor', 'weapon', 'gadget'];

// Corrupted Offshoot power sets (stats = Combat, Intel, Stealth)
const ABNORMAL_POWERS = [
  { power: 'pyrokinesis', trait: 'Blaster', stats: [1.4, 0.8, 0.8], names: ['Cinder', 'Kindle', 'Wildfire', 'Scorch', 'Ashfall'] },
  { power: 'magnetism', trait: 'Blaster', stats: [1.35, 0.9, 0.75], names: ['Lodestone', 'Polarity', 'Ferrous', 'Fieldline'] },
  { power: 'telepathy', trait: 'Psychic', stats: [0.7, 1.6, 1.0], names: ['Whisper', 'Cortex', 'Lucid', 'Murmur'] },
  { power: 'super strength', trait: 'Tank', stats: [1.45, 0.7, 0.6], names: ['Anvil', 'Boulder', 'Monolith', 'Granite'] },
  { power: 'super speed', trait: 'Speedster', stats: [1.15, 0.9, 1.3], names: ['Blur', 'Streak', 'Slipstream', 'Redline'] },
  { power: 'intangibility', trait: 'Phaser', stats: [0.8, 1.0, 1.5], names: ['Wisp', 'Glimmer', 'Driftwalker', 'Haze'] },
  { power: 'weather control', trait: 'Blaster', stats: [1.35, 0.9, 0.8], names: ['Squall', 'Cyclone', 'Monsoon', 'Thunderhead'] },
  { power: 'teleportation', trait: 'Teleporter', stats: [0.9, 1.1, 1.35], names: ['Blink', 'Jaunt', 'Elsewhere', 'Fold'] },
  { power: 'healing touch', trait: 'Healer', stats: [0.7, 1.2, 1.0], names: ['Mender', 'Solace', 'Lifeline', 'Balm'] },
  { power: 'density control', trait: 'Tank', stats: [1.3, 0.8, 0.8], names: ['Ballast', 'Leadfoot', 'Bedrock'] },
  { power: 'sonic screams', trait: 'Blaster', stats: [1.35, 0.8, 0.7], names: ['Banshee Girl', 'Resonance', 'Shatter'] },
  { power: 'precognition', trait: 'Tactician', stats: [0.9, 1.55, 1.0], names: ['Augur', 'Foresight', 'Sibyl'] },
  { power: 'regeneration', trait: 'Immortal', stats: [1.1, 0.9, 0.9], names: ['Revenant', 'Second Wind', 'Undertow'], rare: true },
  { power: 'shapeshifting', trait: 'Ghost', stats: [0.9, 1.1, 1.55], names: ['Mimic', 'Facade', 'Changeling'] },
  { power: 'invisibility', trait: 'Ghost', stats: [0.8, 1.0, 1.65], names: ['Glass', 'Nobody', 'Vanish'] },
  { power: 'technopathy', trait: 'Tech', stats: [0.8, 1.5, 1.1], names: ['Circuit', 'Patchwork', 'Static'] },
  { power: 'size shifting', trait: 'Tank', stats: [1.5, 0.7, 0.6], names: ['Goliath', 'Towering', 'Atlas Jr.'] },
  { power: 'gravity control', trait: 'Blaster', stats: [1.4, 0.9, 0.8], names: ['Gravitas', 'Singular', 'Heavy Metal'] },
  { power: 'shadow manipulation', trait: 'Ghost', stats: [1.1, 0.9, 1.4], names: ['Umbra', 'Dusk', 'Shade'] },
  { power: 'probability warping', trait: 'Tactician', stats: [1.0, 1.3, 1.1], names: ['Jinx', 'Longshot', 'Coinflip'] },
  { power: 'flight and strength', trait: 'Speedster', stats: [1.3, 0.9, 1.0], names: ['Updraft', 'Skyward', 'Falconer'] },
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
const RESEARCH_BRANCHES = [
  ['intel', 'Intelligence'], ['arms', 'Arms & Armor'], ['serum', 'Super Soldier'], ['medical', 'Medical'], ['offshoot', 'Offshoot Science'], ['cosmic', 'Global & Cosmic'],
];
const RESEARCH = [
  // Intelligence
  { id: 'tradecraft', b: 'intel', name: 'Field Tradecraft', cost: 20, req: [], desc: 'Agents +15% Intel and Stealth.' },
  { id: 'forensics', b: 'intel', name: 'Forensic Analytics', cost: 30, req: [], desc: '+1 intel per turn. Crime cases stay open 1 turn longer.' },
  { id: 'sigint', b: 'intel', name: 'Signals Intelligence', cost: 70, req: ['forensics'], desc: '+2 intel per turn. Teams +20% on intelligence cases.' },
  { id: 'deepcover', b: 'intel', name: 'Deep Cover Network', cost: 120, req: ['sigint', 'tradecraft'], desc: 'Organization investigations stay open 1 turn longer. +2 intel per turn.' },
  { id: 'counterintel', b: 'intel', name: 'Counter-Intelligence Division', cost: 150, req: ['sigint', 'globalops'], desc: 'Rival sabotage halved. +2 intel per turn.' },
  { id: 'predictive', b: 'intel', name: 'Predictive Threat Modeling', cost: 220, req: ['deepcover'], desc: 'Every case stays open 1 turn longer.' },
  { id: 'surveillance', b: 'intel', name: 'Global Surveillance Grid', cost: 380, req: ['predictive', 'orbital'], desc: '+4 intel per turn. Teams +15% on overseas cases.' },
  // Arms & armor
  { id: 'tactics', b: 'arms', name: 'Tactical Doctrine', cost: 25, req: [], desc: 'Agents +15% power.' },
  { id: 'kevlar', b: 'arms', name: 'Kevlar-Weave Suits', cost: 40, req: ['tactics'], desc: 'Unlocks armor: Kevlar-Weave Suit (+10% power, fewer deaths).', gear: 'armor1' },
  { id: 'smartrifle', b: 'arms', name: 'Smart Rifles', cost: 50, req: ['tactics'], desc: 'Unlocks weapon: Smart Rifle (+20% Combat).', gear: 'weapon1' },
  { id: 'optics', b: 'arms', name: 'Tactical Optics', cost: 45, req: ['forensics'], desc: 'Unlocks gadget: Tactical Optics (+30% Intel).', gear: 'optics' },
  { id: 'exo', b: 'arms', name: 'Exo-Armor Mk I', cost: 140, req: ['kevlar'], desc: 'Unlocks armor: Exo-Armor Mk I (+30% power).', gear: 'armor2' },
  { id: 'ember', b: 'arms', name: 'Ember-Charged Weapons', cost: 160, req: ['smartrifle', 'beacon'], desc: 'Unlocks weapon: Ember Carbine (+45% Combat).', gear: 'weapon2' },
  { id: 'cloak', b: 'arms', name: 'Active Camouflage', cost: 180, req: ['optics', 'sigint'], desc: 'Unlocks gadget: Camouflage Rig (+50% Stealth).', gear: 'cloak' },
  { id: 'exo2', b: 'arms', name: 'Exo-Armor Mk V', cost: 320, req: ['exo', 'serum2'], desc: 'Unlocks armor: Exo-Armor Mk V (+60% power). Constructs x2 power.', gear: 'armor3' },
  { id: 'plasma', b: 'arms', name: 'Plasma Lances', cost: 380, req: ['ember'], desc: 'Unlocks weapon: Plasma Lance (+80% Combat).', gear: 'weapon3' },
  { id: 'phase', b: 'arms', name: 'Phase Shifter', cost: 450, req: ['cloak', 'gene'], desc: 'Unlocks gadget: Phase Shifter (death chance -70%).', gear: 'phase' },
  // Super soldier
  { id: 'serum1', b: 'serum', name: 'Project Vanguard: Super Soldier Serum', cost: 90, req: [], desc: 'Create super soldiers. Raises clearance to Phase 2.', milestone: true },
  { id: 'neural', b: 'serum', name: 'Neural Accelerator', cost: 110, req: ['serum1'], desc: 'Training gives +50% XP.' },
  { id: 'serum2', b: 'serum', name: 'Serum II', cost: 160, req: ['serum1'], desc: 'All super soldiers x1.8 power.' },
  { id: 'regen', b: 'serum', name: 'Regenerative Factor', cost: 200, req: ['serum2'], desc: 'Super soldiers heal faster and die 25% less often.' },
  { id: 'serum3', b: 'serum', name: 'Serum III: Titan Protocol', cost: 420, req: ['serum2', 'gene'], desc: 'All super soldiers x2 more power.' },
  // Medical
  { id: 'trauma', b: 'medical', name: 'Trauma Medicine', cost: 35, req: [], desc: 'Death chance -15%.' },
  { id: 'medkit', b: 'medical', name: 'Field Medkits', cost: 60, req: ['trauma'], desc: 'Unlocks gadget: Field Medkit (fewer injuries and deaths).', gear: 'medkit' },
  { id: 'cryo', b: 'medical', name: 'Cryo-Stasis Pods', cost: 220, req: ['trauma', 'serum1'], desc: '40% of would-be deaths become critical injuries instead.' },
  { id: 'cellular', b: 'medical', name: 'Cellular Regeneration', cost: 400, req: ['cryo', 'gene'], desc: 'Death chance -30% more. Everyone heals 1 turn faster.' },
  // Offshoot science
  { id: 'beacon', b: 'offshoot', name: 'Sweat Residue Detection', cost: 80, req: ['serum1'], desc: 'Lets you build the Beacon Array to find Offshoots.' },
  { id: 'suppress', b: 'offshoot', name: 'Power Suppression Fields', cost: 110, req: ['beacon'], desc: 'Containment can hold B-List and A-Tier villains.' },
  { id: 'stabilize', b: 'offshoot', name: 'Power Stabilization', cost: 150, req: ['beacon'], desc: 'Unstable heroes no longer cause collateral damage. Heroes waver half as often.' },
  { id: 'gene', b: 'offshoot', name: 'Gene Amplification', cost: 180, req: ['beacon'], desc: 'All Offshoots +30% power.' },
  { id: 'amplifiers', b: 'offshoot', name: 'Power Amplifiers', cost: 320, req: ['gene'], desc: 'All Offshoots +20% more power.' },
  // Global & cosmic
  { id: 'globalops', b: 'cosmic', name: 'Global Operations Doctrine', cost: 120, req: ['serum1'], desc: 'Lets you build the Hangar for missions anywhere on Earth.' },
  { id: 'orbital', b: 'cosmic', name: 'Orbital Launch Systems', cost: 300, req: ['globalops'], desc: 'Hangar level 3 reaches Earth orbit and the nearer realms.' },
  { id: 'xeno', b: 'cosmic', name: 'Divine Sweat Theory', cost: 280, req: ['orbital'], desc: 'Understand the Prime Offshoots. +30% chance to recruit them.' },
  { id: 'fold', b: 'cosmic', name: 'Realm Gates', cost: 500, req: ['xeno'], desc: 'Reach the deep realms.' },
  { id: 'vashtitech', b: 'cosmic', name: 'Guardian Relic Forging', cost: 450, req: ['xeno'], desc: 'Every hero +25% power.' },
  { id: 'pacifier', b: 'cosmic', name: 'The Pacifier Schematics', cost: 600, req: ['xeno'], desc: 'Rage does half the damage, and the Pacifier joins your roster.' },
  { id: 'anchor', b: 'cosmic', name: 'Belief Shielding', cost: 650, req: ['vashtitech'], desc: 'Without it, belief-fed threats like Faith are 3x stronger.' },
  { id: 'ascension', b: 'cosmic', name: 'Faith Surge Protocol', cost: 1000, req: ['anchor', 'serum3'], desc: 'Every hero x1.6 power.' },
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
  { id: 'dolores', alias: 'Mama Dolores', power: 110, phase: 1, map: 'us', bio: 'Grandmother, philanthropist, and head of the largest crime family in the Gulf.' },
  { id: 'sawtooth', alias: 'Sawtooth', power: 66, phase: 1, map: 'us', bio: 'A cage fighter who sharpened his own teeth. Wanted in nine states.' },
  { id: 'hexkey', alias: 'Hexkey', power: 45, phase: 1, map: 'us', bio: 'A hacker who can turn a city\'s traffic grid into a weapon.' },
  { id: 'overload', alias: 'Overload', power: 130, phase: 2, map: 'us', bio: 'A failed serum test subject who now glows like a reactor.' },
  { id: 'mesmer', alias: 'The Mesmer', power: 160, phase: 3, map: 'us', bio: 'An abnormal hypnotist who has a crowd do his robberies for him.' },
  { id: 'pinstripe', alias: 'Pinstripe', power: 320, phase: 3, map: 'us', bio: 'A mountain of a man in a pinstripe suit and a gold watch chain. He runs his city like a business, and he never has to raise his voice.' },
  { id: 'grudge', alias: 'Grudge', power: 160, phase: 3, map: 'us', bio: 'A red-bearded enforcer in a three-piece suit who settles disputes with a sledgehammer. He never forgets a debt.' },
  { id: 'mammoth', alias: 'Mammoth', power: 420, phase: 3, map: 'us', bio: 'A walking wall of muscle in a red armored vest and a steel helmet. Once he starts moving, nothing on Earth has stopped him.' },
  { id: 'gravel', alias: 'Gravel', power: 210, phase: 3, map: 'us', bio: 'Made of rubble. Grows bigger with every building he knocks down.' },
  { id: 'kessel', alias: 'Baron Viktor Kessel', power: 850, phase: 4, map: 'world', bio: 'Prophet of the Church of the Unknown. He preaches that a higher power stands above God, and gathers belief for someone who is listening.' },
  { id: 'serpentine', alias: 'Serpentine', power: 480, phase: 4, map: 'world', bio: "The Church's chief assassin. Venom that dissolves armor." },
  { id: 'cartographer', alias: 'The Cartographer', power: 400, phase: 4, map: 'world', bio: 'Can fold a city map and move the city with it.' },
  { id: 'lazarus', alias: 'Lazarus Engine', power: 700, phase: 5, map: 'world', bio: 'A Church war machine that rebuilds itself from whatever it destroys.' },
  { id: 'tearborn', alias: 'The Tearborn', power: 2400, phase: 6, map: 'space', bio: "Corrupted Offshoots born from the Crying Lady's tears. Where they walk, people forget how to stop crying." },
  { id: 'ichor', alias: 'Ichor', power: 3000, phase: 6, map: 'world', mercyBane: true, bio: "A Corrupted Offshoot that grew from the blood Rage spilled when God struck him. It has his temper and none of his restraint." },
  { id: 'cleaved', alias: 'The Cleaved Knight', power: 4200, phase: 7, map: 'world', reality: true, bio: "The two halves of the First Knight, cleaved by God's chosen blade, stitched back together by Faith's belief." },
  { id: 'wardenprime', alias: 'Warden Prime', power: 2600, phase: 5, map: 'world', bio: 'The mind behind the Warden Engines. It has decided all superhumans are a threat.' },
  // Leaders of galactic organizations
  { id: 'cryinglady', alias: 'The Crying Lady', power: 9000, phase: 99, map: 'space', region: 'orbit', special: true, bio: 'The Endless Widow. A mortal woman who lost everything to apathy, reborn as grief itself. Her legs spin in a blur of flesh and wind; reality bends in sympathy. Physical force cannot touch her. Hope can weaken her with pure joy.' },
  { id: 'faith', alias: 'Faith', power: 7000, phase: 99, map: 'world', special: true, reality: true, bio: 'The First Drip: the strongest being in the universe short of an entity. He turns belief into power. Every victory multiplies him; every defeat strips it away.' },
];
const CATACLYSM = { id: 'cataclysm', alias: 'Grief & Rage, the Cataclysm Lovers', power: 24000, bio: 'The pain of loss and the response to pain, finally united and weaponized. They are not villains. They are inevitability.' };

// ---------------- Incident templates ----------------
// p = [minPhase, maxPhase]; t = threat range; d = deadline range; k = kind
const INCIDENTS = [
  // Domestic intelligence
  { map: 'us', p: [1, 4], k: 'intel', t: [15, 40], d: [2, 4], f: 'Surveillance op: suspected terror cell in {city}' },
  { map: 'us', p: [1, 4], k: 'intel', t: [20, 50], d: [2, 3], f: 'Counter-espionage: a foreign agent selling secrets in {city}' },
  { map: 'us', p: [1, 3], k: 'intel', t: [15, 35], d: [2, 4], f: 'Wiretap the smuggling network operating in the {region}' },
  { map: 'us', p: [1, 5], k: 'intel', t: [25, 60], d: [1, 2], f: 'Cyberattack on the {city} power grid' },
  { map: 'us', p: [1, 3], k: 'intel', t: [20, 45], d: [2, 3], f: 'Track a domestic extremist group buying explosives in {city}' },
  { map: 'us', p: [2, 5], k: 'intel', t: [50, 120], d: [2, 3], f: 'Stolen serum samples are being smuggled out through {city}' },
  { map: 'us', p: [3, 6], k: 'intel', t: [90, 200], d: [2, 3], f: 'Someone is selling a list of Offshoot identities in {city}' },
  { map: 'world', p: [4, 6], k: 'intel', t: [120, 300], d: [2, 3], f: 'Infiltrate a weapons auction in {city}' },
  { map: 'world', p: [4, 7], k: 'intel', t: [200, 500], d: [2, 4], f: 'Extract a defector from {city}' },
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
    { map: 'us', p: [5, 7], k: 'crime', t: [400, 900], d: [2, 3], f: 'Warden Engine malfunction in {city}', flag: 'wardens' },
  { map: 'us', p: [6, 7], k: 'alien', t: [700, 1600], d: [2, 3], f: 'Grief epidemic in {city}: people are walking into the sea' },
  { map: 'us', p: [7, 7], k: 'cosmic', t: [1500, 4000], d: [2, 3], f: 'Faith surge over {city}: belief is warping reality', reality: true },
  // World
  { map: 'world', p: [4, 6], k: 'crime', t: [100, 260], d: [2, 3], f: 'Terrorist siege in {city}' },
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
  intel: { icon: '🕵', label: 'Intelligence' },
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
  intro: (org) => `<p>You are the Director of <b>${org}</b>, a federal intelligence agency for domestic threats: espionage, terror cells, organized crime, and the strange cases the FBI won't touch.</p>
<p><b>How to play:</b> each turn is a week. Assign people to cases on the <b>Bulletin</b> board, chase leads on the <b>Recruit</b> board, then press <b>End turn</b>. Every case is weighted toward Combat, Intel or Stealth, so send the right people. The more dangerous the case, the more likely someone dies.</p>
<p>Start researching the <b>Super Soldier Serum</b> in R&D, build up your <b>Base</b>, and expose the <b>Organizations</b> operating in the shadows.</p>`
};
