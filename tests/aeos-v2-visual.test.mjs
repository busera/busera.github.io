import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, existsSync} from 'node:fs';
import {resolve, dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const folder = resolve(root, 'previews/aeos-v2-visual');
const page = readFileSync(resolve(folder, 'index.html'), 'utf8');
const css = readFileSync(resolve(folder, 'styles.css'), 'utf8');
const script = readFileSync(resolve(folder, 'script.js'), 'utf8');

test('Visual prototype is complete, local and keeps its independent review identity', () => {
  assert.match(page, /<meta name="robots" content="noindex, nofollow">/);
  assert.match(page, /Fictional example · planned workflow/);
  assert.match(page, /not released software/);
  assert.doesNotMatch(page, /Audit work, connected|Judgment, still yours|<iframe\b/);
  assert.equal([...page.matchAll(/<h1\b/g)].length, 1);
  const ids = [...page.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);
  assert.equal(new Set(ids).size, ids.length);
  for (const [, ref] of page.matchAll(/(?:href|src)="([^"]+)"/g)) {
    assert.doesNotMatch(ref, /^https?:/, ref);
    if (ref.startsWith('#')) assert.ok(ids.includes(ref.slice(1)), ref);
    else assert.ok(existsSync(resolve(folder, ref)), ref);
  }
});

test('Every explorer control binds one existing, readable panel', () => {
  const controls = [...page.matchAll(/<button[^>]+data-view="([^"]+)"[^>]+aria-controls="([^"]+)"/g)];
  assert.deepEqual(controls.map(match => match[1]), ['evidence', 'testing', 'papers', 'review']);
  for (const [, , target] of controls) assert.match(page, new RegExp(`id="${target}"`));
  assert.equal([...page.matchAll(/class="explorer-panel"/g)].length, 4);
  assert.equal([...page.matchAll(/data-step="\d"/g)].length, 4);
  assert.equal([...page.matchAll(/data-node="\d"/g)].length, 4);
});

test('Motion has reduced-motion and manual-off rules without scroll hijacking or external actions', () => {
  assert.match(css, /prefers-reduced-motion: reduce/);
  assert.match(css, /html\[data-motion='off'\]/);
  assert.match(css, /--canvas: #ffffff/);
  assert.match(css, /--blue: #21658c/);
  assert.doesNotMatch(css, /scroll-snap|animation:.*infinite|url\(https?:/);
  assert.doesNotMatch(script, /fetch\(|XMLHttpRequest|localStorage|sessionStorage|setInterval\(|addEventListener\(['"](?:wheel|touchmove)/);
});

test('The prototype keeps deeper content and a full-reference path available without scripts', () => {
  assert.equal([...page.matchAll(/<details\b/g)].length, 9);
  assert.match(page, /href="\.\.\/\.\.\/aeos\/v2\/index.html"/);
  assert.doesNotMatch(page, /class="explorer-panel"[^>]+hidden/);
  for (const id of ['principles', 'workflow', 'workspace', 'details']) assert.ok(page.includes(`id="${id}"`));
});
