// Builds the browser version into web-preview/ with relative links and flat
// asset names, so it can be hosted from any folder.  Run: npm run preview
import { execSync } from 'node:child_process';
import { copyFileSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { basename, join } from 'node:path';

const out = 'web-preview';
rmSync(out, { recursive: true, force: true });
execSync('npx expo export -p web --output-dir dist', { stdio: 'inherit' });
mkdirSync(join(out, 'assets'), { recursive: true });

const files = readdirSync('dist/assets', { recursive: true, withFileTypes: true }).filter((f) => f.isFile());
const bundle = readdirSync('dist/_expo/static/js/web').find((f) => f.endsWith('.js'));
let js = readFileSync(join('dist/_expo/static/js/web', bundle), 'utf8');
for (const f of files) {
  const from = join(f.parentPath, f.name);
  copyFileSync(from, join(out, 'assets', basename(f.name)));
  js = js.replaceAll('/' + from.replaceAll('\\', '/').replace(/^dist\//, ''), `assets/${f.name}`);
}
writeFileSync(join(out, 'app.js'), js);

const html = readFileSync('dist/index.html', 'utf8')
  .replace(/<link rel="icon"[^>]*>/, '')
  .replace(/<script src="[^"]+" defer>/, '<script src="app.js" defer>')
  .replace('</title>', '</title>\n    <meta name="claude:search" content="Interactive phone app preview of Wilbur, a wallet for credit cards. Scroll the stacked cards to close them and reveal the monthly total, tap a card for its details, and chat with sample answers. Blue gradient, white panels.">');
writeFileSync(join(out, 'index.html'), html);
console.log(`Ready in ${out}/`);
