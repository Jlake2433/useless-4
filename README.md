# AFTERSHOCK: Age of Ember

A turn-based grand strategy game about superpowered factions: heroes, villains, antiheroes and everyone in between. It runs in the browser, with no build step and no dependencies.

**Play:** open `index.html` in a browser.

## The story

Twenty years ago, the *Meridian Event* rained Ember across Earth, and thousands of people gained powers. For two decades the Sentinel Accord kept the peace. Three days ago its founder, **Paragon**, was murdered on live TV, and the Accord shattered. You lead one of the pieces.

The story unfolds over the campaign: the Registration Act (turn 3), the Paragon Tapes (5), a signal from the Moon that opens the cosmos (8), the arrival of **the Hollow King** (12), Void rifts across Earth (14), the sleeper agent who really killed Paragon (17), and Paragon's last broadcast (22). Random events (Ember storms, riots, defectors, prison breaks) fill in the gaps.

## Factions

| Faction | Alignment | Perk |
|---|---|---|
| Sentinel Vanguard | Hero | Beacon: stronger patrols |
| The Obsidian Hand | Villain | Dominion: +10% attack, conquered land stays stable |
| Crimson Syndicate | Villain | Racket: +25% funds, double theft |
| The Gray Wardens | Antihero | Shadows: better schemes, recruiting and captures |
| Dawnstar Collective | Hero | Unity: cheaper diplomacy |
| *Found your own* | any | Self-Made: +30% XP (hard mode) |

## How it plays

- **Orders:** each turn, every character gets one order: Attack, Defend, Patrol, Scheme, Recruit, Train or Rest. All factions resolve their orders at the same time.
- **Tiers:** Street, Powered, Elite and Cosmic. Street, Powered and Elite characters **can die permanently** when they lose a fight (Street-level most often). Cosmic beings can only be banished. Losers may also be **captured**; you can release, ransom, recruit or execute prisoners.
- **Coalitions:** spend influence to improve relations, form coalitions, make peace, or broker peace between other factions. Allies can't attack each other and can launch attacks from each other's territory.
- **Loyalty:** heroes leave if you grow too infamous, villains drift away if you're too soft, and everyone leaves if payroll bounces.
- **Victory:** *Pax* (defeat the Void, then keep a war-free, stable world for 5 turns), *Domination* (all 12 Earth regions) or *Universal Conquest* (all 17 regions, including the cosmic realms).
- **Losing and rebuilding:** lose every region and you go into hiding. From hiding you can strike any Earth region to start over. If your whole roster dies, a successor takes up the mantle. If the Void or a rival takes over the world, you can keep fighting as the resistance.

## Code layout

- `js/data.js`: regions, factions, characters, traits
- `js/engine.js`: game state, combat, economy, AI, diplomacy, victory
- `js/story.js`: storyline and events
- `js/actions.js`: player actions
- `js/ui.js`: rendering and input
- `tools/simulate.js`: headless AI-vs-AI simulation for balance testing (`node tools/simulate.js 20 60`)

All characters, factions and places are original.
