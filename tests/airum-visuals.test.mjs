import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {withoutProductPresentation} from './product-presentation-helpers.mjs';


const root = new URL('../', import.meta.url);
const read = p => readFileSync(new URL(p, root), 'utf8');
const preview = new URL('previews/airum-visuals/index.html', root);
const page = readFileSync(preview, 'utf8');
const css = read('previews/airum-visuals/visuals.css');
const before = JSON.parse(read('docs/evidence/airum-visuals-2026-11-29/before.json'));
const digest = p => createHash('sha256').update(readFileSync(new URL(p, root))).digest('hex');
const block = name => page.match(new RegExp(`<!-- AIRUM visual:${name}:start -->[\\s\\S]*?<!-- AIRUM visual:${name}:end -->`))[0];
const nodes = text => [...text.matchAll(/data-visual-node="([^"]+)"/g)].map(m => m[1]);

test('Added visuals retain the entire accepted page apart from resource relocation', () => {
  const retained = page
    .replace(/<!-- AIRUM visual:([a-z-]+):start -->[\s\S]*?<!-- AIRUM visual:\1:end -->\n\n?/g, '')
    .replace('  <link rel="stylesheet" href="visuals.css">\n', '')
    .replaceAll('../../aeos/v2/', '../aeos/v2/')
    .replace('../../images/favicon.ico', '../images/favicon.ico')
    .replace('href="../../airum/airum.css"', 'href="airum.css"')
    .replace('src="../../airum/script.js"', 'src="script.js"');
  assert.equal(retained, read('_backups/airum-before-visuals-2026-11-29/index.html'));
  assert.equal(digest('_backups/airum-before-visuals-2026-11-29/index.html'), before.source_html_sha256);
});

test('Three figures expose complementary sources, parallel audit uses and an outside human decision owner', () => {
  assert.deepEqual([...page.matchAll(/data-airum-visual="([^"]+)"/g)].map(m => m[1]), ['method', 'audit-use', 'review']);
  assert.deepEqual(nodes(block('method')), ['failure-modes', 'control-expectations', 'risk-universe']);
  assert.deepEqual(nodes(block('audit-use')), ['candidate-topics', 'baseline', 'direct', 'specialist', 'lifecycle', 'watch']);
  assert.deepEqual(nodes(block('review')), ['preparation', 'conversation', 'evidence', 'auditor-decisions']);
  for (const label of ['Baseline governance', 'Direct process risks', 'Specialist dependencies', 'Lifecycle considerations', 'Contextual watch items']) assert.ok(block('audit-use').includes(label), label);
  const review = block('review');
  assert.ok(review.indexOf('</ol>') < review.indexOf('data-visual-node="auditor-decisions"'));
  for (const disposition of ['Retain', 'Amend', 'Escalate', 'Defer', 'Remove']) assert.ok(review.includes(`<li>${disposition}</li>`));
  assert.match(review, /Revise the preparation when evidence changes the assumptions/);
});

test('The diagrams are native readable markup with no extra script, network or private implementation', () => {
  assert.equal((page.match(/<h1\b/g) || []).length, 1);
  assert.equal((page.match(/<script\b/g) || []).length, 2);
  assert.match(page, /AI audit planning\./);
  assert.match(page, /noindex, nofollow/);
  for (const [, ref] of page.matchAll(/(?:href|src)="([^"]+)"/g)) {
    if (/^https?:/.test(ref)) continue;
    const [path, fragment] = ref.split('#');
    const target = new URL(path || 'index.html', preview);
    assert.ok(existsSync(target), ref);
    if (fragment) assert.ok(readFileSync(target, 'utf8').includes(`id="${fragment}"`), ref);
  }
  const additions = ['method', 'audit-use', 'review'].map(block).join('\n');
  assert.doesNotMatch(additions, /<canvas|<img|<iframe|<script|<form|RiskSelectionEngine|StableRiskId|production.ready|validated release|\b(?:67|75|212)\b/);
  assert.doesNotMatch(css, /@import|url\(/);
  assert.match(css, /var\(--canvas\)/);
  assert.match(css, /var\(--blue\)/);
});

test('Baseline assets and prior previews stay byte-identical except the declared canonical page, handoff and affected contract', () => {
  for (const [p, h] of Object.entries(before.tracked_sha256)) {
    if (['airum/README.md', 'airum/index.html', 'tests/airum-product-page.test.mjs'].includes(p)) continue;
    assert.equal(digest(p), h, p);
  }
});

test('Canonical visuals equal the reviewed preview with relocation and the approved introduction menu link', () => {
  const expected = page.replaceAll('../../aeos/v2/', '../aeos/v2/').replace('../../images/favicon.ico', '../images/favicon.ico').replace('href="../../airum/airum.css"', 'href="airum.css"').replace('src="../../airum/script.js"', 'src="script.js"').replace('</nav>', '<a href="https://busera.github.io/AIRUM-public-demo/">AIRUM introduction</a></nav>');
  assert.equal(withoutProductPresentation(read('airum/index.html')), expected);
  assert.equal(read('airum/visuals.css'), css);
});

test('The introduction menu link follows Explore further; its historical publication changed no other asset', () => {
  const canonical = withoutProductPresentation(read('airum/index.html'));
  const link = '<a href="https://busera.github.io/AIRUM-public-demo/">AIRUM introduction</a>';
  const baseline = JSON.parse(read('docs/evidence/airum-menu-2026-11-29/before.json'));
  assert.equal(canonical.split(link).length - 1, 1);
  assert.ok(canonical.includes(`<a href="#details">Explore further</a>${link}</nav>`));
  assert.equal(createHash('sha256').update(canonical.replace(link, '')).digest('hex'), baseline.source_sha256['airum/index.html']);
  assert.equal(digest(baseline.snapshot), baseline.source_sha256['airum/index.html']);
  for (const [p, sha] of Object.entries(baseline.source_sha256)) if (p !== 'airum/index.html') {
    const historical=execFileSync('git',['show','21807ffc228a67242e42b66b10a39e9fccc37aa3:'+p],{cwd:root});
    assert.equal(createHash('sha256').update(historical).digest('hex'),sha,p);
  }
});
