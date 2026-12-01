import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, existsSync} from 'node:fs';
import {resolve, dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {withoutProductPresentation} from './product-presentation-helpers.mjs';
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const folder = 'previews/airum-product';
const read = file => readFileSync(resolve(root, file), 'utf8');
const page = read(`${folder}/index.html`);
const sources = JSON.parse(read('docs/evidence/airum-product-page-2026-11-29/sources.json'));
const digest = file => createHash('sha256').update(readFileSync(resolve(root, file))).digest('hex');

test('AIRUM uses the accepted AEOS typography/theme and native controls with valid local references', () => {
  assert.match(page, /<title>AIRUM \| AI Risk Universe Matrix<\/title>/);
  assert.match(page, /noindex, nofollow/);
  assert.equal((page.match(/<h1\b/g) || []).length, 1);
  assert.deepEqual([...page.matchAll(/rel="stylesheet" href="([^"]+)"/g)].map(m => m[1]), ['../../aeos/v2/styles.css', '../../aeos/v2/theme.css', 'airum.css']);
  const ids = [...page.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]);
  assert.equal(ids.length, new Set(ids).size);
  for (const [, ref] of page.matchAll(/(?:href|src)="([^"]+)"/g)) {
    if (/^https?:/.test(ref)) continue;
    const [file, fragment] = ref.split('#');
    const target = resolve(root, folder, file || 'index.html');
    assert.ok(existsSync(target), ref);
    if (fragment) assert.ok(readFileSync(target, 'utf8').includes(`id="${fragment}"`), ref);
  }
  assert.equal((page.match(/id="theme-toggle"/g) || []).length, 1);
  assert.equal((page.match(/id="motion-toggle"/g) || []).length, 1);
  assert.equal((page.match(/data-view="/g) || []).length, 4);
  assert.equal((page.match(/data-step="/g) || []).length, 4);
  assert.equal((page.match(/data-node="/g) || []).length, 4);
  assert.equal((page.match(/data-airum-principle="/g) || []).length, 4);
  assert.equal((page.match(/<details\b/g) || []).length, 10);
});

test('Presentation logic differs from the accepted template only by four source-grounded captions', () => {
  let expected = read('aeos/v2/script.js');
  for (const [old, replacement] of Object.entries(sources.captions)) {
    assert.equal(expected.split(old).length - 1, 1);
    expected = expected.replace(old, replacement);
  }
  assert.equal(read(`${folder}/script.js`), expected);
  assert.doesNotMatch(read(`${folder}/script.js`), /fetch\(|XMLHttpRequest|localStorage|sessionStorage|document\.cookie/);
  assert.doesNotMatch(read(`${folder}/airum.css`), /@import|url\(/);
});

test('AIRUM story keeps public boundaries, seven families and professional responsibility without private implementation', () => {
  assert.ok(page.indexOf('id="public-boundary"') < page.indexOf('id="principles"'));
  assert.ok(page.indexOf('id="principles"') < page.indexOf('id="workflow"'));
  for (const text of ['deterministic', 'expected controls', 'discovery', 'specialist', 'auditor', 'reduced', 'confidential', 'synthetic', 'Future directions']) assert.ok(page.toLowerCase().includes(text.toLowerCase()), text);
  const families = page.match(/<ul class="family-map"[\s\S]*?<\/ul>/)[0].replaceAll('&amp;', '&');
  for (const label of Object.keys(sources.risk_families)) assert.ok(families.includes(label), label);
  assert.equal((families.match(/<li>/g) || []).length, 7);
  assert.doesNotMatch(page.replace(/(?:href|src)="[^"]*"/g, ''), /AEOS|Engagement Work Program|Workpapers<\/button>/i);
  assert.doesNotMatch(page, /\/Users\/|file:\/\/|obsidian:\/\/|RiskSelectionEngine|StableRiskId|data\/risk_matrix|(?:67|68|75|212)\s+(?:AI |consolidated |risk-control )?(?:Risks|controls|mappings)/i);
  assert.doesNotMatch(page, /production.ready|generally available|validated release|validated coverage|replaces (?:the )?auditor/i);
  assert.doesNotMatch(page, /<iframe\b|<form\b|<input\b/);
  const urls = new Set([...page.matchAll(/(?:href|src)="(https?:[^"]+)"/g)].map(m => m[1]));
  assert.deepEqual([...urls].sort(), ['https://busera.github.io/AIRUM-public-demo/', 'https://busera.github.io/AIRUM-public-demo/explore/', 'https://busera.github.io/AIRUM-public-demo/examples/reduced-discovery-working-paper.html'].sort());
});

test('Every tracked baseline file, including AEOS, profile and historical evidence, remains byte-identical', () => {
  const before = JSON.parse(read('docs/evidence/airum-product-page-2026-11-29/before.json'));
  for (const [file, sha] of Object.entries(before.tracked_sha256)) assert.equal(digest(file), sha, file);
});

test('Published AIRUM matches the reviewed visuals with resource relocation and the approved introduction menu link', () => {
  const expected = read('previews/airum-visuals/index.html').replaceAll('../../aeos/v2/', '../aeos/v2/').replace('../../images/favicon.ico', '../images/favicon.ico').replace('href="../../airum/airum.css"', 'href="airum.css"').replace('src="../../airum/script.js"', 'src="script.js"').replace('</nav>', '<a href="https://busera.github.io/AIRUM-public-demo/">AIRUM introduction</a></nav>');
  assert.equal(withoutProductPresentation(read('airum/index.html')), expected);
  assert.match(read('airum/index.html'), /<h1 id="hero-title">Prepare your next <span>AI audit planning\.<\/span><\/h1>/);
  for (const name of ['airum.css', 'script.js']) assert.equal(read(`airum/${name}`), read(`${folder}/${name}`), name);
  for (const [, ref] of withoutProductPresentation(read('airum/index.html')).matchAll(/(?:href|src)="([^"]+)"/g)) {
    if (/^https?:/.test(ref)) continue;
    const [file, fragment] = ref.split('#');
    const target = resolve(root, 'airum', file || 'index.html');
    assert.ok(existsSync(target), ref);
    if (fragment) assert.ok(readFileSync(target, 'utf8').includes(`id="${fragment}"`), ref);
  }
});
