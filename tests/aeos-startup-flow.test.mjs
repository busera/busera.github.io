import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, existsSync} from 'node:fs';
import {resolve, dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const folder = 'previews/aeos-startup-flow';
const read = path => readFileSync(resolve(root, path), 'utf8');
const page = read(`${folder}/reference.html`);
const process = page.match(/        <section class="startup-process"[\s\S]*?        <\/section>\n/)[0];

test('Startup process has the owner three-step sequence before the complete relationship map', () => {
  const steps = [...process.matchAll(/data-startup-step="([^"]+)"[\s\S]*?<h5>([^<]+)<\/h5>/g)];
  assert.deepEqual(steps.map(m => m[1]), ['initialize', 'details', 'papers']);
  assert.deepEqual(steps.map(m => m[2]), ['Initialize AEOS', 'Set up audit details', 'Prepare TOD and TOE workpapers']);
  assert.ok(page.indexOf('id="startup-process"') < page.indexOf('id="document-overview"'));
  assert.match(process, /planned Audit setup/);
  assert.match(process, /engagement context and audit team/);
  assert.match(process, /Draft papers for the applicable Audit stages/);
  assert.match(process, /auditor reviews and adopts the prepared procedures/);
  assert.match(process, /original EWP stays with the auditor/);
  assert.match(page, /href="#startup-process" data-lifecycle="1"/);
  const links = [...process.matchAll(/href="([^"]+)"/g)].map(m => m[1]);
  assert.deepEqual(links, ['#doc-tod', '#doc-toe']);
});

test('The complete graph, earlier trees and reference remainder are exact copies of the prior draft', () => {
  const restored = page.replace(process, '')
    .replace('  <link rel="stylesheet" href="startup-flow.css">\n', '')
    .replace('href="../aeos-document-overview/document-overview.css"', 'href="document-overview.css"')
    .replace('href="#startup-process" data-lifecycle="1"', 'href="#support-step-1" data-lifecycle="1"');
  assert.equal(restored, read('previews/aeos-document-overview/reference.html'));
  assert.equal([...page.matchAll(/data-overview-node="/g)].length, 14);
  assert.equal([...page.matchAll(/data-overview-from="/g)].length, 20);
  assert.equal([...page.matchAll(/data-tree-current="/g)].length, 14);
});

test('Sequence uses native HTML/CSS, valid anchors and responsive arrows without new scripts or assets', () => {
  const ids = [...page.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]);
  assert.equal(ids.length, new Set(ids).size);
  for (const [, ref] of page.matchAll(/(?:href|src)="([^"]+)"/g)) {
    if (/^https?:/.test(ref)) continue;
    const [file, fragment] = ref.split('#');
    const target = file ? resolve(root, folder, file) : resolve(root, folder, 'reference.html');
    assert.ok(existsSync(target), ref);
    if (fragment) assert.ok(readFileSync(target, 'utf8').includes(`id="${fragment}"`), ref);
  }
  assert.equal([...page.matchAll(/<script\b/g)].length, 2);
  assert.equal([...page.matchAll(/<details\b/g)].length, 16);
  assert.equal([...page.matchAll(/<h1\b/g)].length, 1);
  const css = read(`${folder}/startup-flow.css`);
  assert.doesNotMatch(css, /@import|url\(|animation:|scroll-snap/);
  assert.match(css, /content: '→'/);
  assert.match(css, /content: '↓'/);
  assert.match(css, /@media \(max-width: 800px\)/);
});

test('Prior reference/contracts and frozen overview artifacts retain their reviewed bytes', () => {
  const before = JSON.parse(read('docs/evidence/aeos-startup-flow-2026-11-29/before.json'));
  const retained = JSON.parse(read('docs/evidence/aeos-startup-overview-publication-2026-11-29/before.json')).backup;
  for (const [file, sha] of Object.entries({...before.tracked_sha256, ...before.prior_draft_sha256})) {
    if (file === 'aeos/README.md') continue;
    const published = JSON.parse(read('docs/evidence/aeos-menu-theme-publication-2026-11-29/before.json')).backup;
    const copy = JSON.parse(read('docs/evidence/aeos-product-copy-publication-2026-11-29/before.json')).backup;
    assert.equal(createHash('sha256').update(readFileSync(resolve(root, retained[file]?.backup || published[file]?.backup || copy[file]?.backup || file))).digest('hex'), sha, file);
  }
});

test('Pre-menu startup and overview equal the accepted integrated preview with exactly eight relocated resources/links', () => {
  let promoted = page;
  for (const name of ['styles.css', 'reference.css', 'document-flow.css', 'document-trees.css']) {
    promoted = promoted.replace(`href="../../aeos/v2/${name}"`, `href="${name}"`);
  }
  for (const name of ['reference-script.js', 'document-flow.js']) {
    promoted = promoted.replace(`src="../../aeos/v2/${name}"`, `src="${name}"`);
  }
  promoted = promoted.replace('href="../../aeos/v2/index.html"', 'href="index.html"')
    .replace('href="../aeos-document-overview/document-overview.css"', 'href="document-overview.css"');
  assert.equal(read('_backups/aeos-before-menu-theme-2026-11-29/aeos/v2/reference.html'), promoted);
  assert.equal(read('aeos/v2/document-overview.css'), read('previews/aeos-document-overview/document-overview.css'));
  assert.equal(read('aeos/v2/startup-flow.css'), read(`${folder}/startup-flow.css`));
  const before = JSON.parse(read('docs/evidence/aeos-startup-overview-publication-2026-11-29/before.json'));
  for (const receipt of Object.values(before.backup)) {
    assert.equal(createHash('sha256').update(readFileSync(resolve(root, receipt.backup))).digest('hex'), receipt.sha256);
  }
});
