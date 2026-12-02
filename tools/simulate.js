// Headless playtest: a scripted auto-player runs full campaigns.
// Usage: node tools/simulate.js [games] [turns]
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ctx = { console, Math, JSON, Date, Set, localStorage: { s: {}, setItem(k, v) { this.s[k] = v; }, getItem(k) { return this.s[k] || null; } } };
vm.createContext(ctx);
for (const f of ['data.js', 'profiles.js', 'backstory.js', 'engine.js', 'story.js', 'networks.js', 'rogue.js', 'figures.js']) vm.runInContext(fs.readFileSync(path.join(__dirname, '../js', f), 'utf8'), ctx, { filename: f });
vm.runInContext(fs.readFileSync(path.join(__dirname, 'autoplayer.js'), 'utf8'), ctx, { filename: 'autoplayer.js' });

const games = Number(process.argv[2]) || 5;
const turns = Number(process.argv[3]) || 150;
for (let g = 0; g < games; g++) {
  const verbose = games === 1;
  console.log(vm.runInContext(`playGame(${turns}, ${verbose})`, ctx));
}
