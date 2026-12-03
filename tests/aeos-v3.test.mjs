import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync, existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {resolve, dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import vm from 'node:vm';
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const read = path => readFileSync(resolve(root, path), 'utf8');
const candidate = JSON.parse(read('docs/evidence/aeos-v3-navigation-publication/candidate.json'));
const baseline = JSON.parse(read('docs/evidence/aeos-v3-navigation-publication/baseline.json'));
const digest = path => createHash('sha256').update(readFileSync(resolve(root, path))).digest('hex');
const ids = html => [...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);
function redirect(fragment) {
  let result;
  const search = '?theme=dark&next=https%3A%2F%2Fexample.invalid';
  const location = {href: 'https://busera.github.io/aeos/' + search + fragment, search, hash: fragment, replace: value => { result = new URL(value); }};
  vm.runInNewContext(read('aeos/activate-v3.js'), {location, URL, Set, Object});
  return result;
}

test('The thirteen current runtime files and all resources match the exact source candidate', () => {
  assert.equal(Object.keys(candidate.runtime_hashes).length, 13);
  for (const [path, hash] of Object.entries(candidate.all_resource_hashes)) assert.equal(digest(path), hash, path);
  assert.deepEqual(readdirSync(resolve(root, 'aeos/v3')).sort(), ['document-map.html', 'explainer.css', 'index.html', 'reference.css', 'reference.html', 'script.js', 'styles.css']);
});

test('Every baseline file outside the publication boundary remains byte-identical', () => {
  for (const [path, hash] of Object.entries(baseline.preserved_file_hashes)) assert.equal(digest(path), hash, path);
});

test('All V3 pages have one H1, unique IDs and resolving same-page and local links', () => {
  for (const name of ['index.html', 'reference.html', 'document-map.html']) {
    const path = 'aeos/v3/' + name, html = read(path), pageIds = ids(html);
    assert.equal((html.match(/<h1\b/g) || []).length, 1, name);
    assert.equal(new Set(pageIds).size, pageIds.length, name);
    assert.match(html, /noindex, nofollow/);
    assert.doesNotMatch(html, /previous\s+edition/i);
    if (name !== 'document-map.html') assert.match(html, /data-supporting-principles open>/);
    for (const [, ref] of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
      if (/^(?:https?:|mailto:|data:)/.test(ref)) continue;
      if (ref.startsWith('#')) { assert.ok(pageIds.includes(ref.slice(1)), name + ref); continue; }
      const target = new URL(ref, 'https://busera.github.io/' + path);
      if (target.pathname === '/') continue;
      let local = resolve(root, target.pathname.slice(1));
      if (target.pathname.endsWith('/')) local = resolve(local, 'index.html');
      assert.ok(existsSync(local), name + ' -> ' + ref);
      if (target.hash && local.endsWith('.html')) assert.ok(ids(readFileSync(local, 'utf8')).includes(target.hash.slice(1)), name + ' -> ' + ref);
    }
  }
});

test('Current and legacy landing aliases preserve origin, search and meaningful V3 destinations', () => {
  for (const [old, target] of [['workflow', 'walkthrough'], ['explorer', 'walkthrough'], ['details', 'questions'], ['full-reference', 'closing-title'], ['principles', 'principles'], ['workspace', 'workspace']]) {
    const result = redirect('#' + old);
    assert.equal(result.origin, 'https://busera.github.io');
    assert.equal(result.pathname, '/aeos/v3/');
    assert.equal(result.searchParams.get('theme'), 'dark');
    assert.equal(result.hash, '#' + target);
    assert.ok(ids(read('aeos/v3/index.html')).includes(target), old);
  }
  for (const id of ['doc-ewp', 'overview-ewp', 'support-step-2', 'controls']) {
    const result = redirect('#' + id);
    assert.equal(result.pathname, '/aeos/v3/reference.html');
    assert.ok(ids(read('aeos/v3/reference.html')).includes(id), id);
  }
});

test('The overview retains the definition, four stages and the matching reference suite', () => {
  const html = read('aeos/v3/index.html');
  assert.match(html, /AI-Augmented Engagement Operating System/);
  assert.match(html, /opinionated agent harness setup for technically oriented Internal Auditors/);
  for (const stage of ['plan', 'execute', 'document', 'report']) assert.match(html, new RegExp('id="stage-' + stage + '"'));
  for (const principle of ['grounding', 'simplicity', 'explainability']) assert.ok(html.includes('data-core-principle="' + principle + '"'));
  assert.match(html, /href="reference.html"/);
  assert.match(html, /href="document-map.html"/);
  assert.doesNotMatch(html, /href="\.\.\/v2\/index.html"/);
  assert.doesNotMatch(html, /not a live application|proof of product release|not a measured benchmark/);
});

test('The matching reference retains all fourteen document identities and twenty relationships', () => {
  const old = read('aeos/v2/reference.html'), current = read('aeos/v3/reference.html');
  const values = (html, attribute) => [...html.matchAll(new RegExp(attribute + '="([^"]+)"', 'g'))].map(match => match[1]);
  assert.deepEqual(values(current, 'data-flow-node'), values(old, 'data-flow-node'));
  assert.deepEqual(values(current, 'data-edge-from'), values(old, 'data-edge-from'));
  assert.equal(values(current, 'data-flow-node').length, 14);
  assert.equal(values(current, 'data-edge-from').length, 20);
});
