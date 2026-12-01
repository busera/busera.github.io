import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {resolve, dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const read = path => readFileSync(resolve(root, path), 'utf8');
const page = read('aeos/v2/reference.html');
const hash = value => createHash('sha256').update(value).digest('hex');

// Exact prior source is retained, not silently overwritten in the historical proof.
test('Archived reference preserves the prior draft with only declared publication amendments', () => {
  const restored = read('_backups/aeos-reference-before-visual-2026-11-29/reference.html').replace('href="../../images/favicon.ico"', 'href="../images/favicon.ico"')
    .replace('href="../styles.css"', 'href="styles.css"')
    .replace('href="../studio/studio.css"', 'href="studio/studio.css"')
    .replace('href="../studio/white.css"', 'href="studio/white.css"')
    .replace('<title>AEOS v2 | Product reference</title>', '<title>AEOS v2 | Audit work, connected.</title>')
    .replace('Put AI to work across your<br><em>audit engagement.</em>', 'Audit work, connected.<br><em>Judgment, still yours.</em>')
    .replace('an available Engagement Work Program (EWP)', 'an available, approved Engagement Work Program (EWP)')
    .replace('With an available Engagement Work Program and', 'With an available approved EWP and');
  const draft = JSON.parse(read('docs/evidence/aeos-v2-page-2026-11-28/verification.json'));
  assert.equal(hash(restored), draft.product_sha256['aeos/index.html']);
});

test('V2 is the active AEOS destination while prior profile content stays unchanged', () => {
  assert.match(page, /<meta name="robots" content="noindex, nofollow">/);
  for (const file of ['aeos/index.html','aeos/studio/white.html']) {
    assert.match(read(file), /url=\/aeos\/v2\//);
    assert.match(read(file), /activate-v2\.js/);
  }
  for (const file of ['_config.yml','index.md','_layouts/profile-white.html']) {
    assert.equal(read(file),execFileSync('git',['show','f97e66600846e4402aa7a7e9013d6c2cc2713045:'+file],{cwd:root,encoding:'utf8'}));
  }
});

test('AEOS reference retains the reviewed white/blue stylesheet chain, unique IDs and local references', () => {
  assert.match(page, /class="reference-page"/);
  assert.deepEqual([...page.matchAll(/<link rel="stylesheet" href="([^"]+)"/g)].map(match => match[1]),
    ['styles.css', 'reference.css', 'document-flow.css', 'document-trees.css', 'document-overview.css', 'startup-flow.css', 'theme.css', 'typography.css', 'reference-navigation.css']);
  const ids = [...page.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);
  assert.equal(new Set(ids).size, ids.length);
  for (const [, ref] of page.matchAll(/(?:src|href)="([^"]+)"/g)) {
    if (/^https?:/.test(ref)) continue;
    if (ref.startsWith('#')) assert.ok(ids.includes(ref.slice(1)), ref);
    else assert.ok(existsSync(resolve(root, 'aeos/v2', ref.split('#')[0])), ref);
  }
  assert.deepEqual([...page.matchAll(/<script src="([^"]+)"/g)].map(match => match[1]), ['theme.js', 'reference-script.js', 'document-flow.js']);
  assert.doesNotMatch(page, /<iframe\b|<img\b/);
});

test('V2 retains principles first, capabilities and the document-flow disclosures', () => {
  assert.ok(page.indexOf('id="principles"') < page.indexOf('id="support"'));
  assert.equal([...page.matchAll(/id="support-step-/g)].length, 6);
  assert.equal([...page.matchAll(/<details\b/g)].length, 17);
  assert.equal([...page.matchAll(/<summary\b/g)].length, 17);
  assert.equal([...page.matchAll(/data-flow-node="/g)].length, 14);
  assert.equal([...page.matchAll(/data-edge-from="/g)].length, 20);
  assert.match(page, /Core workflow and roadmap/);
  assert.doesNotMatch(page, /in development|production.ready|generally available/i);
  for (const id of ['principles', 'support', 'what-it-is', 'methods', 'setup', 'roadmap']) {
    assert.ok(page.includes(`id="${id}"`), id);
  }
});
