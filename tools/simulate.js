// Headless balance/smoke test: node tools/simulate.js [games] [turns]
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const ctx = { console, Math, JSON, localStorage: { s: {}, setItem(k, v) { this.s[k] = v; }, getItem(k) { return this.s[k] || null; } } };
vm.createContext(ctx);
for (const f of ['data.js', 'engine.js', 'story.js', 'actions.js']) vm.runInContext(fs.readFileSync(path.join(__dirname, '../js', f), 'utf8'), ctx, { filename: f });
const games = +process.argv[2] || 20, turns = +process.argv[3] || 60;
const starts = ['sentinel', 'obsidian', 'crimson', 'wardens', 'dawnstar', 'indie:atlas', 'indie:kalira', 'indie:nephthys', 'indie:leviathan'];
const out = { wins: {}, losses: {}, deaths: 0, falls: 0 };
vm.runInContext(`
function simGame(start, turns) {
  newGame(start, '');
  for (let t = 0; t < turns; t++) {
    while (G.pending.length) { const ev = G.pending[0]; const n = EVENTS[ev.id].choices(ev).length; chooseEvent(Math.floor(Math.random() * n)); }
    aiOrders(player());
    endTurn();
    if (G.over && !G.continued) { G.continued = true; }
  }
  while (G.pending.length) chooseEvent(0);
  return { over: G.over, falls: G.falls, regions: regionsOf(G.player).length, dead: Object.values(G.chars).filter(c=>c.status==='dead').length,
    owners: Object.fromEntries(Object.keys(G.factions).map(f=>[f, regionsOf(f).length])), voidAlive: F('void').alive, turn: G.turn };
}`, ctx);
for (let i = 0; i < games; i++) {
  const s = starts[i % starts.length];
  const r = vm.runInContext(`simGame(${JSON.stringify(s)}, ${turns})`, ctx);
  console.log(s.padEnd(16), 'over:', r.over ? r.over.type + '@' + r.over.turn : '-', 'falls', r.falls, 'myRegions', r.regions, 'dead', r.dead, 'voidAlive', r.voidAlive, JSON.stringify(r.owners));
}
