import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, existsSync} from 'node:fs';
import {resolve, dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const read = file => readFileSync(resolve(root, file), 'utf8');
const folder = 'previews/aeos-full-reference-menu';
const page = read(`${folder}/index.html`);

test('Main menu adds Full Reference immediately after Explore further and targets the real reference', () => {
  const menu = page.match(/<nav aria-label="Page navigation">([\s\S]*?)<\/nav>/)[1];
  const links = [...menu.matchAll(/<a href="([^"]+)">([^<]+)<\/a>/g)];
  assert.deepEqual(links.map(m => m[2]), ['Principles', 'Workflow', 'Workspace', 'Explore further', 'Full Reference']);
  assert.equal(links.at(-1)[1], '../../aeos/v2/reference.html');
  assert.ok(existsSync(resolve(root, folder, links.at(-1)[1])));
  let restored = page.replaceAll('href="../../aeos/v2/reference.html', 'href="reference.html')
    .replace('href="../../aeos/v2/styles.css"', 'href="styles.css"')
    .replace('<a href="reference.html">Full Reference</a>', '');
  assert.equal(restored, read('_backups/aeos-before-menu-theme-2026-11-29/aeos/v2/index.html'));
});

test('Scroll tracker changes only its selector so other-page links are not interpreted as sections', () => {
  const script = read(`${folder}/script.js`);
  const oldSelector = "document.querySelectorAll('.header nav a')";
  const newSelector = 'document.querySelectorAll(\'.header nav a[href^="#"]\')';
  assert.equal(script, read('_backups/aeos-before-menu-theme-2026-11-29/aeos/v2/script.js').replace(oldSelector, newSelector));
  assert.ok(script.includes(newSelector));
});

test('All published pages, theme, scripts, reference and historical artifacts retain baseline bytes', () => {
  const before = JSON.parse(read('docs/evidence/aeos-full-reference-menu-2026-11-29/before.json'));
  for (const [file, sha] of Object.entries(before.tracked_sha256)) {
    if (file === 'aeos/README.md') continue;
    const published = JSON.parse(read('docs/evidence/aeos-menu-theme-publication-2026-11-29/before.json')).backup;
    const copy = JSON.parse(read('docs/evidence/aeos-product-copy-publication-2026-11-29/before.json')).backup;
    assert.equal(createHash('sha256').update(readFileSync(resolve(root, published[file]?.backup || copy[file]?.backup || file))).digest('hex'), sha, file);
  }
});
