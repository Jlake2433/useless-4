// Bundles the game into one self-contained HTML fragment: node tools/bundle.js out.html
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const body = html.slice(html.indexOf('<body>') + 6, html.indexOf('</body>')).replace(/\s*<script src="[^"]+"><\/script>/g, '');
const css = fs.readFileSync(path.join(root, 'css/style.css'), 'utf8');
const js = ['data.js', 'engine.js', 'story.js', 'actions.js', 'ui.js'].map((f) => fs.readFileSync(path.join(root, 'js', f), 'utf8')).join('\n;\n');
const out = `<title>Aftershock: Age of Ember</title>\n<style>\n${css}\n</style>\n${body.trim()}\n<script>\n${js}\n</script>\n`;
fs.writeFileSync(process.argv[2] || path.join(root, 'aftershock.html'), out);
console.log('wrote', out.length, 'bytes');
