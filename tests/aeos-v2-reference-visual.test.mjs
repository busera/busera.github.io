import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, existsSync} from 'node:fs';
import {resolve, dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const folder = resolve(root, 'previews/aeos-v2-reference');
const read = path => readFileSync(resolve(root, path), 'utf8');
const page = read('previews/aeos-v2-reference/index.html');
const main = html => html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)[1];
const normalize = text => text.replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();

// Retrospective content/structure coverage; rendered browser checks are separate.
test('Reference visual draft preserves the complete existing main content and original anchors', () => {
  const original = read('_backups/aeos-reference-before-visual-2026-11-29/reference.html');
  const text = normalize(main(page));
  const units = [...main(original).matchAll(/<(p|h[1-3]|dt|dd|th|td|li)\b[^>]*>([\s\S]*?)<\/\1>/g)];
  assert.ok(units.length > 60);
  for (const [, , html] of units) {
    const expected = normalize(html)
      .replace('Approved EWP procedure', 'Available Engagement Work Program')
      .replace(/\bHow v2\b/g, 'How AEOS')
      .replace(/\bin v2\b/g, 'in AEOS')
      .replace(/\bv2\s*/gi, '').replace(/\s+/g, ' ').trim();
    assert.ok(text.includes(expected), expected);
  }
  for (const [, id] of original.matchAll(/\bid="([^"]+)"/g)) assert.ok(page.includes(`id="${id}"`), id);
  assert.match(page, /integrated release is in development/);
  assert.match(page, /<title>AEOS \| Product reference<\/title>/);
  assert.doesNotMatch(page.replace(/(?:href|src)="[^"]*"/g, ''), /\bv2\b/i);
  assert.doesNotMatch(page, /Audit work, connected|Judgment, still yours|Approved EWP procedure/);
});

test('Three explanatory maps expose the lifecycle, source-use branches and controlled review loop', () => {
  for (const id of ['engagement-lifecycle', 'evidence-graph', 'review-flow']) assert.ok(page.includes(`id="${id}"`));
  assert.equal([...page.matchAll(/data-lifecycle="/g)].length, 6);
  assert.equal([...page.matchAll(/class="graph-branch"/g)].length, 2);
  assert.match(page, /Original \+ central source register/);
  assert.match(page, /Test paper A/);
  assert.match(page, /Test paper B/);
  assert.match(page, /Workpaper A/);
  assert.match(page, /Workpaper B/);
  assert.match(page, /not a released Graphify view/);
  assert.match(page, /Agent review is assistance—not sign-off/);
  assert.match(page, /Reuse its identity, not an assessment/);
});

test('Reference draft retains white/blue tokens, safe local assets, valid IDs and native disclosures', () => {
  assert.match(page, /<meta name="robots" content="noindex, nofollow">/);
  assert.match(page, /href="\.\.\/\.\.\/aeos\/v2\/styles.css"/);
  assert.equal([...page.matchAll(/<h1\b/g)].length, 1);
  assert.equal([...page.matchAll(/<details\b/g)].length, 2);
  const ids = [...page.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]);
  assert.equal(new Set(ids).size, ids.length);
  for (const [, ref] of page.matchAll(/(?:href|src)="([^"]+)"/g)) {
    if (/^https?:/.test(ref)) continue;
    if (ref.startsWith('#')) assert.ok(ids.includes(ref.slice(1)), ref);
    else assert.ok(existsSync(resolve(folder, ref.split('#')[0])), ref);
  }
  for (const [, ids] of page.matchAll(/aria-labelledby="([^"]+)"/g)) {
    for (const id of ids.split(/\s+/)) assert.ok(page.includes(`id="${id}"`), id);
  }
  const css = read('previews/aeos-v2-reference/reference.css');
  const js = read('previews/aeos-v2-reference/script.js');
  assert.doesNotMatch(css, /scroll-snap|animation:.*infinite|url\(https?:|@import/);
  assert.doesNotMatch(js, /fetch\(|XMLHttpRequest|localStorage|sessionStorage|setInterval\(|addEventListener\(['"](?:wheel|touchmove)/);
  assert.match(js, /prefers-reduced-motion: reduce/);
  assert.match(js, /button.disabled = media.matches/);
});

test('Exact prior landing/reference backups and unchanged shared assets retain the prior publication bytes', () => {
  const manifest = JSON.parse(read('docs/evidence/aeos-v2-visual-publication-2026-11-28/candidate.json'));
  for (const [file, expected] of Object.entries(manifest.product_sha256)) {
    const retained = file === 'aeos/v2/script.js' ? '_backups/aeos-before-positive-copy-2026-11-29/script.js'
      : ['aeos/v2/index.html', 'aeos/v2/reference.html'].includes(file)
        ? `_backups/aeos-reference-before-visual-2026-11-29/${file.split('/').at(-1)}` : file;
    assert.equal(createHash('sha256').update(readFileSync(resolve(root, retained))).digest('hex'), expected, retained);
  }
});

test('Pre-copy full reference preserves the approved named draft with only three relocated URLs', () => {
  const expected = page.replace('href="../../aeos/v2/styles.css"', 'href="styles.css"')
    .replace('href="../../aeos/v2/index.html"', 'href="index.html"')
    .replace('src="script.js"', 'src="reference-script.js"');
  assert.equal(read('_backups/aeos-before-positive-copy-2026-11-29/reference.html'), expected);
  assert.equal(read('aeos/v2/reference.css'), read('previews/aeos-v2-reference/reference.css'));
  assert.equal(read('aeos/v2/reference-script.js'), read('previews/aeos-v2-reference/script.js'));
});
