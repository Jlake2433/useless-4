// ============================================================
//  AFTERSHOCK: Age of Ember — static game data
//  All characters, factions and places are original.
// ============================================================

const TIER_NAMES = { 1: 'Street', 2: 'Powered', 3: 'Elite', 4: 'Cosmic' };
// Chance a character on the LOSING side of a battle is killed (before modifiers).
// Cosmic-tier beings can't be killed: they're banished for a few turns instead.
const TIER_DEATH = { 1: 0.24, 2: 0.13, 3: 0.06, 4: 0 };
const TIER_UPKEEP = { 1: 2, 2: 5, 3: 9, 4: 15 };
const ALIGN_LABEL = { hero: 'Hero', villain: 'Villain', anti: 'Antihero' };

const TRAIT_INFO = {
  Leader: 'Team strength +10%.',
  Tactician: 'Team strength +8%.',
  Brute: '+15% power when attacking.',
  Tank: '+15% power when defending. Half the chance of injury or death.',
  Swift: '+5% power. Hard to capture.',
  Flyer: 'Can strike any Earth region, adjacent or not.',
  Stealth: 'Better at schemes and recruiting. Hard to capture.',
  Mystic: '+25% power in cosmic realms and against the Void.',
  Tech: '+10% power when defending. Fortifying costs less.',
  Healer: 'Allies on the same mission are injured less and recover faster.',
  Merciless: 'Enemies who lose to this team are far more likely to die.',
  Code: 'Refuses to kill: defeated enemies are much more likely to survive.',
  Immortal: 'Cannot die. Can only be banished or sealed away.',
};

const PERKS = {
  Beacon: 'Patrols raise stability 50% more.',
  Dominion: 'Conquered regions never drop below 35 stability. +10% attack power.',
  Racket: '+25% funds income. Schemes steal twice as much.',
  Shadows: 'Schemes and recruiting +15%. Prisoners are taken twice as often.',
  Unity: 'Diplomacy costs 30% less. +3 influence per coalition partner.',
  'Self-Made': '+30% experience from every source.',
  Hunger: 'Spawns Voidborn every turn.',
};

// ---------------- Regions ----------------
const REGION_DEFS = [
  { id: 'pacific', name: 'Pacific Reach', x: 135, y: 260, funds: 22, inf: 3, garrison: 45, desc: 'Tech campuses and fault lines along the western seaboard.' },
  { id: 'meridian', name: 'Meridian City', x: 270, y: 235, funds: 32, inf: 6, garrison: 60, desc: 'Ground zero of the Meridian Event. The most watched skyline on Earth.' },
  { id: 'atlantica', name: 'Atlantica Deep', x: 385, y: 335, funds: 16, inf: 4, garrison: 65, desc: 'A drowned kingdom beneath the Atlantic, newly returned to the surface world.' },
  { id: 'ironbasin', name: 'Iron Basin', x: 290, y: 455, funds: 24, inf: 3, garrison: 45, desc: 'Mines, megacities and cartel money stretching down the southern continent.' },
  { id: 'frostfall', name: 'Frostfall', x: 505, y: 575, funds: 14, inf: 2, garrison: 40, desc: 'An Antarctic research zone sitting on the largest Ember deposit ever found.' },
  { id: 'albion', name: 'Old Albion', x: 475, y: 205, funds: 26, inf: 6, garrison: 55, desc: 'Ancient cities where the walls between worlds are thinnest.' },
  { id: 'steppe', name: 'Steppe Dominion', x: 665, y: 175, funds: 24, inf: 4, garrison: 65, desc: 'A militarized frontier of fortress-cities and frozen rail lines.' },
  { id: 'nile', name: 'Nile Federation', x: 580, y: 305, funds: 22, inf: 5, garrison: 50, desc: 'Desert capitals guarding tombs older than any empire.' },
  { id: 'sahel', name: 'Sahel Crown', x: 495, y: 430, funds: 20, inf: 4, garrison: 45, desc: 'A rising union of nations rich in Ember-touched ore.' },
  { id: 'monsoon', name: 'Monsoon League', x: 705, y: 345, funds: 26, inf: 5, garrison: 50, desc: "A billion voices, a thousand temples and the planet's fastest-growing cities." },
  { id: 'jade', name: 'Jade Coast', x: 830, y: 250, funds: 30, inf: 5, garrison: 55, desc: 'Neon harbors and robotics foundries along the eastern sea.' },
  { id: 'coral', name: 'Coral Archipelago', x: 860, y: 460, funds: 18, inf: 3, garrison: 40, desc: 'Thousands of islands, and the pirate-kings who rule the water between them.' },
  // ---- beyond Earth (unlocked by the story) ----
  { id: 'veil', name: 'The Veil', x: 150, y: 70, funds: 10, inf: 10, garrison: 110, cosmic: true, desc: 'A mirrored dimension of thought and sorcery, bordering Old Albion.' },
  { id: 'luna', name: 'Lunar Citadel', x: 360, y: 62, funds: 20, inf: 6, garrison: 100, cosmic: true, desc: 'An ancient fortress on the far side of the Moon. Someone built it long before us.' },
  { id: 'red', name: 'Red Expanse', x: 565, y: 78, funds: 24, inf: 4, garrison: 120, cosmic: true, desc: 'Mars, ruled by exiled warlords and forgotten war machines.' },
  { id: 'starforge', name: 'Starforge Nexus', x: 760, y: 60, funds: 30, inf: 6, garrison: 140, cosmic: true, desc: 'A dying star, caged to forge weapons for gods.' },
  { id: 'throne', name: 'Throne of the Void', x: 915, y: 88, funds: 20, inf: 12, garrison: 170, cosmic: true, desc: 'The seat of the Hollow King, at the edge of everything.' },
];

const ADJ_PAIRS = [
  ['pacific', 'meridian'], ['pacific', 'ironbasin'], ['pacific', 'jade'], ['pacific', 'coral'],
  ['meridian', 'atlantica'], ['meridian', 'ironbasin'], ['meridian', 'albion'],
  ['atlantica', 'ironbasin'], ['atlantica', 'albion'], ['atlantica', 'sahel'],
  ['ironbasin', 'frostfall'], ['ironbasin', 'sahel'],
  ['frostfall', 'sahel'], ['frostfall', 'coral'],
  ['albion', 'steppe'], ['albion', 'nile'],
  ['steppe', 'nile'], ['steppe', 'jade'], ['steppe', 'monsoon'],
  ['nile', 'sahel'], ['nile', 'monsoon'],
  ['monsoon', 'jade'], ['monsoon', 'coral'],
  ['jade', 'coral'],
  // cosmic links
  ['veil', 'albion'], ['veil', 'luna'], ['veil', 'throne'],
  ['luna', 'meridian'], ['luna', 'jade'], ['luna', 'red'],
  ['red', 'starforge'], ['starforge', 'throne'],
];

// ---------------- Factions ----------------
const FACTION_DEFS = [
  {
    id: 'sentinel', name: 'Sentinel Vanguard', align: 'hero', color: '#3b82f6', perk: 'Beacon', aggression: 0.35,
    regions: ['meridian', 'pacific'], leader: 'aegis',
    pitch: "What's left of the Sentinel Accord. They're sworn to protect, but bleeding members and trust.",
  },
  {
    id: 'obsidian', name: 'The Obsidian Hand', align: 'villain', color: '#a855f7', perk: 'Dominion', aggression: 0.8,
    regions: ['steppe', 'nile'], leader: 'regent',
    pitch: 'A sorcerous empire-in-waiting that believes the world needs a single ruler: the Regent.',
  },
  {
    id: 'crimson', name: 'Crimson Syndicate', align: 'villain', color: '#ef4444', perk: 'Racket', aggression: 0.55,
    regions: ['ironbasin'], leader: 'ledger',
    pitch: 'Crime as a business model. Every hero has a price, and the Syndicate keeps the books.',
  },
  {
    id: 'wardens', name: 'The Gray Wardens', align: 'anti', color: '#94a3b8', perk: 'Shadows', aggression: 0.5,
    regions: ['albion'], leader: 'vigil',
    pitch: "Vigilantes who do what the Accord wouldn't. Results matter. Methods don't.",
  },
  {
    id: 'dawnstar', name: 'Dawnstar Collective', align: 'hero', color: '#f59e0b', perk: 'Unity', aggression: 0.3,
    regions: ['jade', 'coral'], leader: 'sunhawk',
    pitch: 'A coalition of hero teams from across the eastern hemisphere. Idealists with real reach.',
  },
  {
    id: 'void', name: 'The Hollow Host', align: 'villain', color: '#14b8a6', perk: 'Hunger', aggression: 0.9,
    regions: [], leader: 'hollowking', hidden: true,
    pitch: 'An empire of nothing that consumes worlds.',
  },
];

// Characters that can start as your independent leader
const INDIE_STARTS = ['atlas', 'nephthys', 'kalira', 'leviathan'];

// ---------------- Characters ----------------
// [id, alias, realName, align, tier, power, traits, faction|null, region (where free agents are found), bio]
const CHAR_DEFS = [
  // Sentinel Vanguard
  ['aegis', 'Aegis Prime', 'Elena Vasquez', 'hero', 3, 74, ['Leader', 'Code', 'Tank'], 'sentinel', null, 'Paragon\'s second-in-command. Now she carries his shield and his enemies.'],
  ['volt', 'Volt Runner', 'Danny Okafor', 'hero', 2, 38, ['Swift'], 'sentinel', null, 'Fastest man in Meridian, and he never stops talking.'],
  ['bastion', 'Bastion', 'Marcus Bell', 'hero', 2, 45, ['Tank'], 'sentinel', null, 'A firefighter whose skin turned to living granite.'],
  ['lumen', 'Lumen', 'Iris Calloway', 'hero', 2, 34, ['Healer', 'Flyer'], 'sentinel', null, 'Bends light into hard shapes and broken bones back into place.'],
  ['nightjar', 'Nightjar', 'Sam Reyes', 'hero', 1, 18, ['Stealth', 'Code'], 'sentinel', null, 'A teenage vigilante who joined the Vanguard on a dare.'],
  ['patchwork', 'Patchwork', 'Theo Lund', 'hero', 1, 15, ['Tech'], 'sentinel', null, 'Builds suits out of scrapyard junk. They mostly work.'],
  // Obsidian Hand
  ['regent', 'The Regent', 'Malvora Kain', 'villain', 3, 80, ['Leader', 'Mystic', 'Merciless'], 'obsidian', null, 'A sorceress-queen who has ruled the Steppe from the shadows for forty years.'],
  ['dread', 'Dread Engine', 'Viktor Sorn', 'villain', 3, 68, ['Tank', 'Brute'], 'obsidian', null, 'A soldier welded inside a walking war machine.'],
  ['hexwidow', 'Hexwidow', 'Ana Morozova', 'villain', 2, 40, ['Mystic', 'Stealth'], 'obsidian', null, 'Weaves curses into silk. The Regent\'s favorite assassin.'],
  ['gravemaw', 'Gravemaw', 'Unknown', 'villain', 2, 44, ['Brute', 'Merciless'], 'obsidian', null, 'Something that crawled out of an Ember crater, hungry.'],
  ['shardling', 'Shardling', 'Pyotr Vance', 'villain', 1, 16, ['Stealth'], 'obsidian', null, 'Turns into a cloud of glass splinters.'],
  ['cinderjaw', 'Cinderjaw', 'Boris Kell', 'villain', 1, 21, ['Brute'], 'obsidian', null, 'Breathes fire. Doesn\'t think much.'],
  // Crimson Syndicate
  ['ledger', 'The Ledger', 'Carmine Vale', 'villain', 2, 42, ['Leader', 'Tactician'], 'crimson', null, 'Remembers every debt ever owed. Predicts the future 4.6 seconds ahead.'],
  ['razorline', 'Razorline', 'Sofia Dren', 'villain', 2, 37, ['Swift', 'Merciless'], 'crimson', null, 'Monofilament wires and no remorse.'],
  ['mirrorman', 'Mirrorman', 'Luis Ortega', 'villain', 2, 33, ['Stealth'], 'crimson', null, 'Steps through any reflection on Earth.'],
  ['torque', 'Torque', 'Hank Brody', 'villain', 1, 23, ['Brute'], 'crimson', null, 'Super-strong enforcer with a gambling problem.'],
  ['glasshand', 'Glasshand', 'Mei Sato', 'villain', 1, 15, ['Tech'], 'crimson', null, 'Hacker who can feel electricity.'],
  ['payday', 'Payday', 'Ricky Moss', 'anti', 1, 18, ['Stealth'], 'crimson', null, 'A mercenary. He\'s loyal to whoever paid him last.'],
  // Gray Wardens
  ['vigil', 'Vigil', 'Ronan Hale', 'anti', 3, 64, ['Tactician', 'Stealth', 'Merciless'], 'wardens', null, 'An ex-Sentinel who walked away when the rules got people killed.'],
  ['blackthorn', 'Black Thorn', 'Mira Quell', 'anti', 2, 40, ['Mystic'], 'wardens', null, 'A witch-hunter who became what she hunted.'],
  ['ironjack', 'Ironclad Jack', 'Jack Mercer', 'anti', 2, 42, ['Tank', 'Tech'], 'wardens', null, 'A powered-armor veteran with one good eye.'],
  ['wraithe', 'Wraithe', 'Unknown', 'anti', 2, 37, ['Stealth', 'Merciless'], 'wardens', null, 'Nobody has seen her face and lived to describe it.'],
  ['rook', 'Rook', 'Dev Patel', 'anti', 1, 18, ['Tactician'], 'wardens', null, 'Street-level strategist. Always three moves ahead.'],
  // Dawnstar Collective
  ['sunhawk', 'Sunhawk', 'Kenji Arata', 'hero', 3, 70, ['Leader', 'Flyer'], 'dawnstar', null, 'Solar-powered and endlessly optimistic. He believes in everyone.'],
  ['monsoonq', 'Monsoon Queen', 'Priya Deshmukh', 'hero', 2, 47, ['Mystic', 'Flyer'], 'dawnstar', null, 'Commands the storms of the southern seas.'],
  ['tidecaller', 'Tidecaller', 'Lea Moana', 'hero', 2, 37, ['Mystic'], 'dawnstar', null, 'Speaks to the ocean, and sometimes it answers.'],
  ['circuit', 'Circuit Saint', 'Ji-woo Han', 'hero', 2, 34, ['Tech', 'Healer'], 'dawnstar', null, 'A nanotech surgeon who works on the front lines.'],
  ['kitefox', 'Kitefox', 'Mai Linh', 'hero', 1, 16, ['Swift'], 'dawnstar', null, 'Parkour prodigy with a reckless streak.'],
  // Free agents on Earth
  ['atlas', 'Atlas Unbound', 'Ade Okonkwo', 'hero', 3, 70, ['Tank', 'Code', 'Leader'], null, 'sahel', 'He once held up a collapsing dam for nine hours. He won\'t join anyone he can\'t believe in.'],
  ['nephthys', 'Queen Nephthys', 'Samira Haddad', 'anti', 3, 66, ['Mystic', 'Leader'], null, 'nile', 'Heir to a dead goddess. She protects her people, and only her people.'],
  ['leviathan', "Leviathan's Heir", 'Prince Maren', 'anti', 3, 64, ['Tank', 'Leader'], null, 'atlantica', 'The exiled crown prince of Atlantica Deep.'],
  ['kalira', 'Kali-Ra', 'Nameless', 'villain', 3, 72, ['Merciless', 'Mystic', 'Leader'], null, 'monsoon', 'A war-spirit wearing a human body like a borrowed coat.'],
  ['coldsnap', 'Coldsnap', 'Freya Lind', 'anti', 2, 36, ['Tech'], null, 'frostfall', 'A cryo-engineer who froze her old bosses solid.'],
  ['riptide', 'Riptide', 'Kai Navarro', 'hero', 1, 18, ['Swift'], null, 'coral', 'Surfs tidal waves he makes himself.'],
  ['ghostproto', 'Ghost Protocol', 'Unknown', 'villain', 2, 34, ['Tech', 'Stealth'], null, 'pacific', 'An AI that escaped a lab and learned to want things.'],
  ['bonesaw', 'Bonesaw Betty', 'Betty Kroll', 'villain', 1, 20, ['Merciless', 'Brute'], null, 'ironbasin', 'Cage-fight champion with bone-blades.'],
  ['starling', 'Starling', 'Ava Brooks', 'hero', 1, 15, ['Flyer', 'Healer'], null, 'meridian', 'A sixteen-year-old with wings and a first-aid certificate.'],
  ['mantis', 'Mantis', 'Ren Takeda', 'anti', 2, 39, ['Swift', 'Merciless'], null, 'jade', 'Retired assassin who keeps getting pulled back in.'],
  ['thunder', 'Old Man Thunder', 'Elias Crane', 'hero', 2, 46, ['Mystic'], null, 'albion', 'Was a hero before heroes were cool. Still throws lightning.'],
  ['sable', 'Sable', 'Nadia Volkov', 'anti', 1, 17, ['Stealth'], null, 'steppe', 'Thief, spy and occasional saint.'],
  ['quiet', 'The Quiet', 'Unknown', 'anti', 2, 41, ['Stealth', 'Merciless'], null, 'albion', 'Erases sound. Erases people.'],
  ['pyre', 'Pyre', 'Omar Said', 'hero', 2, 40, ['Flyer'], null, 'nile', 'A walking bonfire with a gentle heart.'],
  ['brickhouse', 'Brickhouse', 'Delia Grant', 'hero', 2, 43, ['Tank', 'Brute'], null, 'ironbasin', 'Retired wrestler. Unretired.'],
  ['hookjaw', 'Hookjaw', 'Silas Crane', 'villain', 2, 38, ['Brute', 'Swift'], null, 'coral', 'A shark-man pirate-king of the archipelago.'],
  // Cosmic free agents (appear when the cosmos opens)
  ['seraph', 'Nova Seraph', 'Lyra Vey', 'hero', 4, 140, ['Flyer', 'Code', 'Immortal'], null, 'luna', 'The last guardian of the Lunar Citadel. She has waited ten thousand years for someone worthy.'],
  ['kragg', 'Warlord Kragg', 'Kragg of the Ninth Pit', 'villain', 4, 150, ['Brute', 'Merciless', 'Immortal'], null, 'red', 'Conqueror of Mars. He will serve anyone strong enough to impress him.'],
  ['oracle', 'Oracle of Ash', 'Unknown', 'anti', 4, 130, ['Mystic', 'Immortal'], null, 'red', 'She has seen how every timeline ends. She is very tired.'],
  // The Hollow Host
  ['hollowking', 'The Hollow King', 'The End of All Things', 'villain', 4, 240, ['Leader', 'Mystic', 'Merciless', 'Immortal'], 'void', null, 'A hunger shaped like a king. He has eaten nine universes.'],
  ['herald', 'Herald of Silence', 'Former Name Unknown', 'villain', 3, 85, ['Merciless', 'Swift'], 'void', null, 'The voice of the Hollow King. She speaks, and worlds fall quiet.'],
  ['entropy', 'Lady Entropy', 'Unknown', 'villain', 4, 150, ['Mystic', 'Immortal'], 'void', null, 'Everything decays. She just makes it go faster.'],
];

// Generated-character name parts (for Ember Storms, successors, etc.)
const NAME_PARTS = {
  pre: ['Iron', 'Night', 'Storm', 'Blaze', 'Silver', 'Shadow', 'Quantum', 'Crimson', 'Glacier', 'Echo', 'Static', 'Ember', 'Vortex', 'Titan', 'Hollow', 'Neon', 'Gale', 'Onyx', 'Solar', 'Rust'],
  suf: ['wing', 'fist', 'blade', 'shade', 'spark', 'heart', 'storm', 'fang', 'shield', 'walker', 'born', 'flare', 'lash', 'veil', 'strike', 'hound', 'crown', 'wolf'],
  first: ['Alex', 'Jordan', 'Sam', 'Riley', 'Morgan', 'Casey', 'Taylor', 'Quinn', 'Nia', 'Omar', 'Lena', 'Mateo', 'Yuki', 'Ivan', 'Zara', 'Kofi', 'Ines', 'Arjun', 'Hana', 'Leo'],
  last: ['Cruz', 'Okoye', 'Park', 'Novak', 'Silva', 'Hart', 'Mensah', 'Kowal', 'Reyes', 'Ito', 'Nkosi', 'Ferro', 'Lindqvist', 'Rao', 'Duarte', 'Black', 'Moreau', 'Adeyemi'],
};
const RANDOM_TRAITS = ['Swift', 'Brute', 'Tank', 'Stealth', 'Tech', 'Mystic', 'Flyer', 'Healer', 'Tactician', 'Merciless', 'Code'];
