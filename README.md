# ASCENDANT

A turn-based superhero strategy game that runs in the browser. You start as a federal intelligence agency handling domestic threats, then build super soldiers, recruit agents and people born with powers, expose hostile organizations, and work up to galactic threats.

**Play:** open `index.html` in a browser. No build step and no install needed.

## Clearance levels

| Level | What opens up |
|---|---|
| 1. Domestic Intelligence | Crime and intelligence cases (surveillance, counter-espionage, cyberattacks), agent recruitment, the first organizations |
| 2. Project Vanguard | Super soldier program, powered criminals |
| 3. The Offshoots | Offshoot recruits from the Beacon Array, Champions |
| 4. Going Global | World map, rival institutions, the World Council, global organizations |
| 5. Backlash | Rival strikes against you |
| 6. Galactic Threats | The Realms, Prime Offshoot recruits, galactic organizations |
| 7. The Cosmic War | The final threat |

## Systems

- **Cases:** a bulletin board of crime, intelligence, rescue and villain cases, each with a deadline, a danger rating (Low to Lethal) and a stat focus (Combat, Intel or Stealth). Ignored cases have consequences.
- **Characters:** every character has Combat, Intel and Stealth. Agents come in 8 specialties (Operator, Marksman, Breacher, Infiltrator, Analyst, Hacker, Negotiator, Field Medic); super soldiers in 4; Offshoots have 21 power sets. Everyone has a generated career backstory.
- **Death:** death chance rises with a case's danger and with how outmatched someone is. The team picker shows each person's risk. Immortal and Prime-tier characters can't die.
- **Roster:** a grid of full-body characters with filters and sorting. Each person has a page for gear, training focus, fatigue, promotion (Director, Captain, Champion) and their file.
- **Research and gear:** 39 projects across 6 branches (Intelligence, Arms & Armor, Super Soldier, Medical, Offshoot Science, Global & Cosmic). Gear research unlocks armor, weapons and gadgets you manufacture in the Armory and equip per person.
- **Organizations:** six hostile organizations, from a Gulf Coast crime family to Faith's War-Host. Each is a chain of links (investigations, raids, lieutenants, leader) exposed one at a time.
- **Politics, rogue heroes, base building, containment** as before.

## Code

- `js/data.js`: content (regions, specialties, gear, research, villains, case templates)
- `js/engine.js`: rules and turn resolution
- `js/networks.js`: hostile organizations
- `js/figures.js`: full-body character figures
- `js/backstory.js`, `js/profiles.js`: backstories and character dossiers
- `js/rogue.js`: heroes going rogue
- `js/story.js`: the few decision events
- `js/ui.js`: interface
- `js/catalog.js`: main-menu catalog of every character, organization, specialty and power set
- `js/mapdata.js`, `js/art.js`: maps and the creator's character art
- `tools/simulate.js`: headless balance test with a scripted player (`node tools/simulate.js 10 200`)
- `tools/bundle.js`: builds a single shareable HTML file
- `tools/build_art.py`, `tools/clean_labels.py`, `tools/mapgen/`: asset pipelines
- `assets/designs/`: original character designs drawn for the game (SVG source + render)

All characters, organizations and events are original to this project and its creator's universe.
