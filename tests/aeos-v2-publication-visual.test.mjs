import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, existsSync} from 'node:fs';
import {resolve, dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const read = path => readFileSync(resolve(root, path), 'utf8');
const folder = 'aeos/v2';
const page = read(`${folder}/index.html`);

// Retrospective publication coverage, not a claimed RED/GREEN cycle.
test('Pre-copy landing preserves the reviewed prototype and declared publication amendments', () => {
  let expected = read('previews/aeos-v2-visual/index.html');
  for (const [before, after] of [
    ['A visual design prototype for AEOS v2, the AI-augmented engagement workspace for internal audit.', 'AEOS v2: an AI-augmented engagement workspace for internal audit. Explore the principles, planned workflow, methods and tools.'],
    ['AEOS v2 | Visual prototype', 'AEOS v2 | AI-augmented audit engagements'],
    ['AEOS v2 / design preview', 'AEOS v2 / in development'],
    ['href="../../aeos/v2/index.html"', 'href="reference.html"'],
    ['Independent personal project by Andre Buser. Local visual prototype.', 'Independent personal project by Andre Buser.'],
    ['White Studio / visual study', 'AEOS v2 / Independent project']
  ]) {
    assert.equal(expected.split(before).length - 1, 1, before);
    expected = expected.replace(before, after);
  }
  expected = expected.replace('AEOS <span>v2</span>', 'AEOS').replaceAll('AEOS v2', 'AEOS')
    .replace('V2 is in development', 'AEOS is in development')
    .replace('Planned v2 flow', 'Planned flow').replace('integrated v2 release', 'integrated release');
  assert.equal(read('_backups/aeos-before-positive-copy-2026-11-29/index.html'), expected);
  for (const file of ['styles.css', 'script.js']) {
    const retained = file === 'script.js' ? `_backups/aeos-before-positive-copy-2026-11-29/${file}` : `${folder}/${file}`;
    assert.equal(read(retained), read(`previews/aeos-v2-visual/${file}`), file);
  }
});

test('Both live v2 pages are unlisted, qualified and free of the rejected slogan and approval-qualified EWP input', () => {
  for (const file of ['index.html', 'reference.html']) {
    const html = read(`${folder}/${file}`);
    assert.match(html, /<meta name="robots" content="noindex, nofollow">/);
    assert.doesNotMatch(html.replace(/<[^>]*>/g, ' '), /Audit work, connected|Judgment, still yours|approved (?:EWP|Engagement Work Program)/);
    assert.match(html, /available Engagement Work Program/);
    assert.match(html, /Roadmap extensions/);
    assert.doesNotMatch(html, /in development|production.ready|generally available/i);
    assert.doesNotMatch(html.replace(/(?:href|src)="[^"]*"/g, ''), /\bv2\b/i);
    assert.equal([...html.matchAll(/<h1\b/g)].length, 1);
    const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);
    assert.equal(new Set(ids).size, ids.length);
    for (const [, ref] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
      if (/^https?:/.test(ref)) continue;
      if (ref.startsWith('#')) assert.ok(ids.includes(ref.slice(1)), ref);
      else assert.ok(existsSync(resolve(root, folder, ref.split('#')[0])), ref);
    }
  }
});

test('Visual production entry retains explorer, scroll stages, native details and real full reference', () => {
  assert.equal([...page.matchAll(/data-view="/g)].length, 4);
  assert.equal([...page.matchAll(/data-step="/g)].length, 4);
  assert.equal([...page.matchAll(/<details\b/g)].length, 8);
  assert.match(page, /href="reference.html"/);
  assert.doesNotMatch(page, /Local visual prototype|design preview|visual study|<iframe\b/);
  assert.equal((page.match(/Example engagement/g) || []).length, 1);
  assert.doesNotMatch(page, /Fictional example|planned workflow|planned flow/i);
  assert.match(page, /Independent personal project by Andre Buser/);
});
