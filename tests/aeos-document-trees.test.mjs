import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, existsSync} from 'node:fs';
import {resolve, dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const read = path => readFileSync(resolve(root, path), 'utf8');
const folder = 'previews/aeos-document-trees';
const html = read(`${folder}/reference.html`);
const source = JSON.parse(read('docs/evidence/aeos-document-flow-2026-11-29/source-map.json'));
const records = [...html.matchAll(/(<details class="doc-record"[^>]*data-flow-node="([^"]+)"[^>]*>)([\s\S]*?)(<\/details>)/g)];
const decode = text => text.replaceAll('&amp;', '&').replaceAll('&quot;', '"').replaceAll('&#x27;', "'");

test('Every existing document has its own correctly ordered visual relationship tree', () => {
  assert.equal(records.length, 14);
  assert.deepEqual(records.map(m => m[2]).sort(), Object.keys(source.nodes).sort());
  for (const [, , key, body] of records) {
    const current = body.indexOf(`data-tree-current="${key}"`);
    assert.ok(current > 0, key);
    const input = body.indexOf('class="doc-tree-parents"');
    const output = body.indexOf('class="doc-tree-children"');
    const inputs = source.edges.filter(e => e.target === key);
    const outputs = source.edges.filter(e => e.source === key);
    assert.equal(input >= 0, inputs.length > 0, key);
    assert.equal(output >= 0, outputs.length > 0, key);
    if (inputs.length) assert.ok(input < current, key);
    if (outputs.length) assert.ok(output > current, key);
    assert.doesNotMatch(body, /Inputs to this record|Feeds into/);
    const title = body.match(/<summary>[\s\S]*?<strong>([^<]+)<\/strong>/)[1];
    assert.ok(body.includes(`<strong>${title}</strong></div>`), key);
  }
});

test('All twenty directed relationships, reciprocal inputs and accessible meanings stay exact', () => {
  const edges = [...html.matchAll(/data-edge-from="([^"]+)" data-edge-to="([^"]+)" data-edge-label="([^"]+)"/g)]
    .map(([, source, target, label]) => ({source, target, label: decode(label)}));
  assert.equal(edges.length, 20);
  const signature = e => `${e.source}|${e.label}|${e.target}`;
  assert.deepEqual(edges.map(signature).sort(), source.edges.map(signature).sort());
  for (const [, , key, body] of records) {
    const incoming = [...body.matchAll(/class="doc-input"><a href="#doc-([^"]+)">/g)].map(m => m[1]);
    assert.deepEqual(incoming.sort(), source.edges.filter(e => e.target === key).map(e => e.source).sort(), key);
    const notes = [...body.matchAll(/<li\b[^>]*><a\b[^>]*>[^<]+<\/a><span class="sr-only">([^<]+)<\/span><\/li>/g)];
    assert.equal(notes.length, incoming.length + edges.filter(e => e.source === key).length, key);
  }
});

test('The rest of the full reference and every original summary remain unchanged', () => {
  let restored = html;
  for (const name of ['styles.css', 'reference.css', 'document-flow.css']) restored = restored.replace(`href="../../aeos/v2/${name}"`, `href="${name}"`);
  for (const name of ['reference-script.js', 'document-flow.js']) restored = restored.replace(`src="../../aeos/v2/${name}"`, `src="${name}"`);
  restored = restored.replaceAll('href="../../aeos/v2/index.html"', 'href="index.html"')
    .replace('  <link rel="stylesheet" href="document-trees.css">\n', '');
  const normalize = page => page.replace(/(<details class="doc-record"[^>]*>)([\s\S]*?)(<\/details>)/g,
    (_, opening, body, closing) => opening + body.slice(0, body.search(/<div class="doc-links(?: doc-tree)?"/)) + 'TREE' + closing);
  assert.equal(normalize(restored), normalize(read('aeos/v2/reference.html')));
});

test('Trees reuse native controls and local assets without another script or renderer', () => {
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]);
  assert.equal(new Set(ids).size, ids.length);
  for (const [, ref] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    if (/^https?:/.test(ref)) continue;
    const [file, fragment] = ref.split('#');
    const target = file ? resolve(root, folder, file) : resolve(root, folder, 'reference.html');
    assert.ok(existsSync(target), ref);
    if (fragment) assert.ok(readFileSync(target, 'utf8').includes(`id="${fragment}"`), ref);
  }
  assert.equal([...html.matchAll(/<script\b/g)].length, 2);
  assert.equal([...html.matchAll(/<details\b/g)].length, 16);
  assert.equal([...html.matchAll(/<h1\b/g)].length, 1);
  assert.match(html, /noindex, nofollow/);
  const css = read(`${folder}/document-trees.css`);
  assert.doesNotMatch(css, /@import|url\(|animation:|scroll-snap/);
  assert.match(css, /doc-tree-parents/);
  assert.match(css, /doc-tree-children/);
});

test('Published pages, shared assets and earlier evidence retain their baseline bytes', () => {
  const before = JSON.parse(read('docs/evidence/aeos-document-trees-2026-11-29/before.json'));
  for (const [file, sha] of Object.entries(before.tracked_sha256)) {
    if (file === 'aeos/README.md') continue;
    assert.equal(createHash('sha256').update(readFileSync(resolve(root, file))).digest('hex'), sha, file);
  }
});
