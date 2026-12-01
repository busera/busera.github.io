import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, existsSync} from 'node:fs';
import {resolve, dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const folder = 'previews/aeos-product-copy';
const read = file => readFileSync(resolve(root, file), 'utf8');
const edits = JSON.parse(read('docs/evidence/aeos-product-copy-2026-11-29/copy-edits.json'));
const ids = html => [...html.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]);

function expected(name) {
  let text = read(`_backups/aeos-before-product-copy-2026-11-29/aeos/v2/${name}`);
  for (const [old, replacement] of edits[name]) {
    const count = name === 'reference.html' && ['First-release target / PPTX', 'Later / HTML'].includes(old) ? 2 : 1;
    assert.equal(text.split(old).length - 1, count, old);
    text = text.replaceAll(old, replacement);
  }
  const styles = name === 'index.html' ? ['styles', 'theme'] : ['styles', 'reference', 'document-flow', 'document-trees', 'document-overview', 'startup-flow', 'theme'];
  const scripts = name === 'index.html' ? ['theme', 'script'] : ['theme', 'reference-script', 'document-flow'];
  for (const asset of styles) text = text.replace(`href="${asset}.css"`, `href="../../aeos/v2/${asset}.css"`);
  for (const asset of scripts) text = text.replace(`src="${asset}.js"`, `src="../../aeos/v2/${asset}.js"`);
  return text;
}

test('Both pages contain exactly the declared copy cleanup and resource relocations', () => {
  for (const name of Object.keys(edits)) {
    const page = read(`${folder}/${name}`);
    assert.equal(page, expected(name));
    assert.deepEqual(ids(page), ids(read(`aeos/v2/${name}`)));
    assert.equal(ids(page).length, new Set(ids(page)).size);
    assert.match(page, /noindex, nofollow/);
    for (const [, ref] of page.matchAll(/(?:href|src)="([^"]+)"/g)) {
      if (/^https?:/.test(ref)) continue;
      const [file, fragment] = ref.split('#');
      const target = resolve(root, folder, file || name);
      assert.ok(existsSync(target), ref);
      if (fragment) assert.ok(readFileSync(target, 'utf8').includes(`id="${fragment}"`), ref);
    }
  }
});

test('Repeated readiness labels are gone without fictional release claims or loss of evidence boundaries', () => {
  for (const name of Object.keys(edits)) {
    const page = read(`${folder}/${name}`);
    assert.doesNotMatch(page, /in development|Fictional example|planned workflow|planned flow|planned capabilities|planned first release|current development status/i);
    assert.doesNotMatch(page, /production.ready|validated release|generally available|available now|released today|live product/i);
    assert.match(page, /Show what is planned, received, read, performed, reviewed and decided/);
    assert.match(page, /Grounding, accuracy and honest uncertainty/);
    assert.match(page, /Roadmap extensions/);
    assert.match(page, /the auditor|The auditor/);
  }
  const landing = read(`${folder}/index.html`);
  assert.equal((landing.match(/Example engagement/g) || []).length, 1);
  assert.match(landing, /Explore further<\/a><a href="reference.html">Full Reference/);
  const reference = read(`${folder}/reference.html`);
  assert.equal((reference.match(/Roadmap \/ HTML/g) || []).length, 2);
  assert.equal((reference.match(/data-overview-node="/g) || []).length, 14);
  assert.equal((reference.match(/data-overview-from="/g) || []).length, 20);
  assert.match(reference, /Before testing:<\/strong> the auditor reviews and adopts/);
  assert.match(reference, /<dt>How do I start\?<\/dt>/);
});

test('Prior pages/contracts remain in exact before-images; unchanged assets and frozen artifacts preserve baseline bytes', () => {
  const before = JSON.parse(read('docs/evidence/aeos-product-copy-2026-11-29/before.json'));
  const retained = JSON.parse(read('docs/evidence/aeos-product-copy-publication-2026-11-29/before.json')).backup;
  for (const [file, sha] of Object.entries(before.tracked_sha256)) {
    if (file === 'aeos/README.md') continue;
    assert.equal(createHash('sha256').update(readFileSync(resolve(root, retained[file]?.backup || file))).digest('hex'), sha, file);
  }
});

test('Published pages retain the reviewed copy with canonical resources and the declared typography adapter', () => {
  const typography='\n  <!-- Shared DESIGN.md typography; product content and theme stay unchanged. -->\n  <link rel="stylesheet" href="typography.css">';
  for (const name of Object.keys(edits)) {
    const promoted = read(`${folder}/${name}`).replaceAll('href="../../aeos/v2/', 'href="').replaceAll('src="../../aeos/v2/', 'src="');
    assert.equal(read(`aeos/v2/${name}`).replace(typography,''), promoted, name);
  }
  const before = JSON.parse(read('docs/evidence/aeos-product-copy-publication-2026-11-29/before.json'));
  for (const [file, receipt] of Object.entries(before.backup)) {
    assert.equal(createHash('sha256').update(readFileSync(resolve(root, receipt.backup))).digest('hex'), receipt.sha256, file);
  }
});
