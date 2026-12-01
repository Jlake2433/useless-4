// Bundles the game into one self-contained HTML fragment (for sharing as a single file).
// Usage: node tools/bundle.js out.html
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const fontLinks = (html.match(/<link rel="(?:preconnect|stylesheet)" href="https:\/\/fonts[^>]+>/g) || []).join('\n');
const body = html.slice(html.indexOf('<body>') + 6, html.indexOf('</body>')).replace(/\s*<script src="[^"]+"><\/script>/g, '');
const css = fs.readFileSync(path.join(root, 'css/style.css'), 'utf8');
const scripts = (html.match(/<script src="js\/[^"]+"><\/script>/g) || []).map((t) => t.match(/src="([^"]+)"/)[1]);
const js = scripts.map((f) => fs.readFileSync(path.join(root, f), 'utf8')).join('\n;\n');
const out = `<title>Ascendant</title>\n<meta name="claude:viewport-fit-sides" content="cover">\n${fontLinks}\n<style>\n${css}\n</style>\n${body.trim()}\n<script>\n${js}\n</script>\n`;
fs.writeFileSync(process.argv[2] || path.join(root, 'ascendant.html'), out);
console.log('wrote', out.length, 'bytes from', scripts.join(', '));
