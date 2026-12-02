# ASCENDANT

A turn-based superhero strategy game that runs in the browser. You start as a small American task force fighting street crime. You develop super soldiers, find people born with powers, compete with rival institutions around the world, and end up facing galactic empires and beings that eat worlds.

**Play:** open `index.html` in a browser. No build step and no install needed.

## The campaign

| Phase | What changes |
|---|---|
| 1. Task Force | Five agents and a crime-ridden United States. Research the Super Soldier Serum. |
| 2. Project Vanguard | Your first super soldier, Bulwark. Run volunteers through the program. Other nations start their own. |
| 3. The Offshoots | The Beacon Array detects *Corrupted Offshoots*, the B-list born from the blood and tears of cosmic beings. Recruit them (and Vroom, the fastest man alive) before they turn or someone else gets them. |
| 4. Going Global | You discover rival institutions (Crown Division, Project Zarya, Tianmen Bureau, Okoro Institute, Helix Consortium) and the Church of the Unknown, a cult gathering belief for something imprisoned. |
| 5. Backlash | Get too far ahead and rivals turn on you. The government's Warden Engine program raises a hard choice. |
| 6. The Crying Lady | The Endless Widow drifts toward Earth and Vroom dies trying to stop her. The Realms open. Mercy, Hope and Enden can be recruited, the First Viking can be freed, and Rigor can be petitioned (don't provoke him). |
| 7. The Coming War | Faith, the First Drip, breaks free and grows with every victory. Rage arrives when defenders fall. Break Faith three times, then face Grief & Rage, the Cataclysm Lovers. |

The cosmic story, characters and hierarchy (God, the Divine Sweat, Prime and Corrupted Offshoots, Faith, Hope, Mercy, Rage, Rigor, Enden, the Pacifier, the Four Guardians, the Crying Lady, Vroom, Grief) come from the creator's universe lore, and are collected in the in-game **Codex** tab.

## How a turn works (1 turn = 1 week)

- **Bulletin board:** crime and villain cases pinned up with a threat, a deadline and a reward. There are always more than you can handle, so you choose. Ignored cases have consequences: crime rises, villains grow, approval drops, rivals gain influence.
- **Recruitment board:** leads on agents, Offshoots, defectors and Prime Offshoots, paid for with intel (Enden wants cash). Unstable Offshoots you ignore may become villains. Rival orgs compete for the same people.
- Assign heroes, then **End turn**. Everything resolves automatically from team power against threat, with some luck.
- **Death:** losing (or winning while badly outmatched) can injure or kill heroes. Prime-tier heroes (1200+ power) can't die, except fragile Hope.
- **Managing power:** budget depends on Approval (the public) and Oversight (Congress). At 0 Oversight you're shut down, and you can choose to go dark and keep fighting.
- **Base and R&D:** Hero Wing, R&D Lab, Medical Bay, Beacon Array, Containment, Hangar, Quarters and Command Center, plus a 19-project research tree from Tactical Doctrine to the Faith Surge Protocol.
- **Ranks and roles:** appoint one **Director** (stays at HQ: +1 mission per turn, +3 influence, better recruiting) and up to three **Captains** (field leaders: +15% team power, fewer casualties). **Field agents** take any case; **Champions**, your superpowered heroes, only take dangerous ones.
- **Backstories:** every agent, super soldier and Offshoot gets a generated career history (special forces tours, SWAT, the President's detail, CIA, intelligence families) shown in their dossier.
- **Going rogue:** B-List heroes can lose faith. They waver first (3 turns' warning); talk them down or win a mission with them, or they turn villain. Capture a rogue and you can reform them back.
- **Boss trails:** powerful bosses never appear at random. You uncover a chain of their people (crews, money men, lieutenants) one link at a time, each revealing a clue. Let a link expire and the trail goes cold: you drop a step and the boss gets stronger. Pinstripe's trail runs through Grudge; Baron Kessel's runs through Serpentine.
- **Comic showdowns:** boss fights and fights against major cosmic beings play out as a short comic page built from what actually happened: who you sent, who got hurt, who landed the final blow, and who didn't come home.
- **Politics:** world influence, field offices, coalitions (allies lend champions and vote with you, but they make demands and will betray you if ignored), smear campaigns, raids, and World Council resolutions.

## Code

- `js/data.js`: content (regions, facilities, research, orgs, villains, case templates)
- `js/engine.js`: rules and turn resolution
- `js/story.js`: campaign events
- `js/rogue.js`: heroes wavering and going rogue
- `js/bosses.js`: boss trails and comic showdowns
- `js/backstory.js`: generated career backstories
- `js/profiles.js`: character dossiers (origin stories and abilities)
- `js/codex.js`: in-game lore entries for the cosmic hierarchy
- `js/ui.js`: interface
- `js/mapdata.js`: US and world maps, generated by `tools/mapgen` from Natural Earth / us-atlas data (public domain)
- `tools/simulate.js`: headless balance test with a scripted player (`node tools/simulate.js 10 200`)
- `tools/bundle.js`: builds a single shareable HTML file
- `tools/clean_labels.py`: removes the text labels from the creator's art (crop or inpaint)
- `tools/build_art.py`: turns the cleaned character art into portraits and `js/art.js` (`assets/art/` holds the processed images)

All characters, organizations and events are original to this project and its creator's universe.
