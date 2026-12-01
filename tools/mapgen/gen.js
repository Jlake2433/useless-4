const fs = require('fs');
const topo = require('topojson-client');
const simp = require('topojson-simplify');
const d3 = require('d3-geo');
const round = (s) => s.replace(/(\d+\.\d)\d+/g, '$1');

// ---------- USA ----------
let us = JSON.parse(fs.readFileSync('node_modules/us-atlas/states-albers-10m.json'));
us = simp.simplify(simp.presimplify(us), 1.2);
const US_GROUPS = {
  northeast: ['Maine','New Hampshire','Vermont','Massachusetts','Rhode Island','Connecticut','New York','New Jersey','Pennsylvania'],
  capital: ['Delaware','Maryland','District of Columbia','Virginia','West Virginia','North Carolina'],
  southeast: ['South Carolina','Georgia','Florida','Alabama','Mississippi','Tennessee','Kentucky'],
  lakes: ['Ohio','Michigan','Indiana','Illinois','Wisconsin','Minnesota'],
  heartland: ['Iowa','Missouri','Kansas','Nebraska','South Dakota','North Dakota','Arkansas','Oklahoma'],
  gulf: ['Texas','Louisiana','New Mexico'],
  mountain: ['Colorado','Utah','Nevada','Arizona','Wyoming','Montana','Idaho'],
  pacific: ['California','Oregon','Washington','Alaska','Hawaii'],
};
const usPath = d3.geoPath();
const usOut = { width: 975, height: 610, regions: {}, borders: '' };
const states = us.objects.states.geometries;
for (const [k, names] of Object.entries(US_GROUPS)) {
  const geoms = states.filter((g) => names.includes(g.properties.name));
  if (geoms.length !== names.length) console.error('US missing', k, names.filter(n => !geoms.find(g => g.properties.name === n)));
  const m = topo.merge(us, geoms);
  usOut.regions[k] = { d: round(usPath(m)), c: usPath.centroid(topo.merge(us, geoms.filter(g => !['Alaska','Hawaii'].includes(g.properties.name)))).map(Math.round) };
}
usOut.borders = round(usPath(topo.mesh(us, us.objects.states, (a, b) => a !== b)));

// ---------- World ----------
let w = JSON.parse(fs.readFileSync('node_modules/world-atlas/countries-110m.json'));
const L = {
  namerica: ['United States of America','Canada','Mexico','Greenland'],
  samerica: ['Venezuela','Guyana','Suriname','Colombia'],
  weurope: ['United Kingdom','Ireland','France','Spain','Portugal','Belgium','Netherlands','Luxembourg','Germany','Switzerland','Austria','Italy','Denmark','Norway','Sweden','Finland','Iceland'],
  russia: ['Russia'],
  mideast: ['Turkey','Syria','Iraq','Iran','Saudi Arabia','Yemen','Oman','United Arab Emirates','Qatar','Kuwait','Jordan','Israel','Palestine','Lebanon','Cyprus','N. Cyprus','Georgia','Armenia','Azerbaijan'],
  casia: ['Kazakhstan','Uzbekistan','Turkmenistan','Kyrgyzstan','Tajikistan','Afghanistan'],
  sasia: ['India','Pakistan','Bangladesh','Sri Lanka','Nepal','Bhutan'],
  easia: ['China','Mongolia','Japan','North Korea','South Korea','Taiwan'],
  oceania: ['Australia','New Zealand','Papua New Guinea','Fiji','Solomon Is.','Vanuatu','New Caledonia'],
};
const assign = (g) => {
  const n = g.properties.name;
  for (const [k, ns] of Object.entries(L)) if (ns.includes(n)) return k;
  if (n === 'Antarctica' || n === 'Fr. S. Antarctic Lands') return null;
  const [lon, lat] = d3.geoCentroid(topo.feature(w, g));
  if (lon < -30) return lat >= 7 ? 'namerica' : 'samerica';
  if (lat > 35 && lon < 45) return lon < 15 ? 'weurope' : 'eeurope';
  if (lon > -20 && lon < 52 && lat < 36) {
    if (lat > 14) return 'nafrica';
    return lon < 20 && lat > -12 ? 'wafrica' : 'safrica';
  }
  if (lon > 90 && lat < 29) return 'seasia';
  return 'UNASSIGNED';
};
const proj = d3.geoNaturalEarth1();
const land = topo.feature(w, { type: 'GeometryCollection', geometries: w.objects.countries.geometries.filter(g => assign(g)) });
proj.fitExtent([[5, 5], [995, 505]], land);
const wp = d3.geoPath(proj);
const groups = {};
w.objects.countries.geometries.forEach((g) => { const k = assign(g); if (!k) return; (groups[k] = groups[k] || []).push(g); });
const wOut = { width: 1000, height: 510, regions: {}, borders: '' };
for (const [k, gs] of Object.entries(groups)) {
  const m = topo.merge(w, gs);
  wOut.regions[k] = { d: round(wp(m)), c: wp.centroid(m).map(Math.round), members: gs.map(g => g.properties.name) };
}
const keep = (a, b) => a !== b && assign(a) === assign(b) && assign(a);
wOut.borders = round(wp(topo.mesh(w, w.objects.countries, keep)));
for (const [k, r] of Object.entries(wOut.regions)) console.log(k, r.c, r.members.length, r.members.slice(0, 40).join(', '));
for (const r of Object.values(wOut.regions)) delete r.members;
const js = `// Generated from us-atlas and world-atlas (Natural Earth, public domain) by tools/mapgen.\nconst MAP_US = ${JSON.stringify(usOut)};\nconst MAP_WORLD = ${JSON.stringify(wOut)};\n`;
fs.writeFileSync(require('path').join(__dirname, '../../js/mapdata.js'), js);
console.log('bytes', js.length, 'US', Object.keys(usOut.regions).map(k => k + ':' + usOut.regions[k].d.length).join(' '));
