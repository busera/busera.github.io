import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, existsSync} from 'node:fs';
import {resolve, dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const folder = 'previews/aeos-document-flow';
const evidence = 'docs/evidence/aeos-document-flow-2026-11-29';
const backup = '_backups/aeos-before-document-flow-2026-11-29';
const read = path => readFileSync(resolve(root, path), 'utf8');
const page = read(`${folder}/reference.html`);
const source = JSON.parse(read(`${evidence}/source-map.json`));
const records = [...page.matchAll(/<details class="doc-record"[^>]*data-flow-node="([^"]+)"[^>]*>([\s\S]*?)<\/details>/g)];
const graph = /      <figure class="ref-figure(?: doc-map)?" id="evidence-graph"[\s\S]*?<\/figure>/;
const decode = text => text.replaceAll('&amp;', '&').replaceAll('&#x27;', "'").replaceAll('&quot;', '"');
const edgeKey = edge => `${edge.source}|${edge.label}|${edge.target}`;
const withoutPrinciples = html => html.replace(/<section\b[^>]*\bid="principles"[^>]*>[\s\S]*?<\/section>/, 'PRINCIPLES');

// Source/structure coverage; actual rendering and interactions are checked separately.
test('Pinned owner diagram preserves its 14 nodes and 20 material directed edges', () => {
  const mermaid = read(`${evidence}/source-flow.mmd`);
  assert.equal(createHash('sha256').update(mermaid).digest('hex'), source.mermaid_sha256);
  assert.equal(source.commit, '8f373e14892d51e814421f2989e7833b730279b9');
  const parsed = [...mermaid.matchAll(/^\s*(\w+) -->\|(.+?)\| (\w+)\s*$/gm)]
    .map(([, source, label, target]) => ({source, label, target}));
  assert.equal(parsed.length, 20);
  assert.deepEqual(parsed, source.edges);
  assert.equal(records.length, 14);
  assert.deepEqual(records.map(([, id]) => id).sort(), Object.keys(source.nodes).sort());
  const actual = [...page.matchAll(/data-edge-from="([^"]+)" data-edge-to="([^"]+)" data-edge-label="([^"]+)"/g)]
    .map(([, source, target, label]) => ({source, target, label: decode(label)}));
  assert.equal(actual.length, 20);
  assert.deepEqual(actual.map(edgeKey).sort(), source.edges.map(edgeKey).sort());
});

test('Every record has reciprocal input links and the exact connected-node set', () => {
  for (const [tag, id, body] of records) {
    const incoming = [...body.matchAll(/class="doc-input"><a href="#doc-([^"]+)"/g)].map(m => m[1]).sort();
    assert.deepEqual(incoming, source.edges.filter(e => e.target === id).map(e => e.source).sort(), id);
    const adjacent = new Set(source.edges.filter(e => e.source === id || e.target === id).map(e => e.source === id ? e.target : e.source));
    assert.deepEqual(tag.match(/data-flow-neighbours="([^"]+)"/)[1].split(' ').sort(), [...adjacent].sort(), id);
    assert.match(tag, /name="aeos-document"/);
    assert.match(body, /<summary>[\s\S]+?<strong>[^<]+<\/strong>/);
  }
});

test('Reference remainder and overview remain exact baseline copies with declared integration paths', () => {
  const original = read(`${backup}/reference.html`);
  const normalized = page.replace(graph, 'GRAPH')
    .replace('href="../../aeos/v2/styles.css"', 'href="styles.css"')
    .replace('href="../../aeos/v2/reference.css"', 'href="reference.css"')
    .replace('  <link rel="stylesheet" href="document-flow.css">\n', '')
    .replace('src="../../aeos/v2/reference-script.js"', 'src="reference-script.js"')
    .replace('  <script src="document-flow.js" defer></script>\n', '');
  assert.equal(normalized, original.replace(graph, 'GRAPH'));
  const landing = read(`${folder}/index.html`).replace('href="../../aeos/v2/styles.css"', 'href="styles.css"')
    .replace('src="../../aeos/v2/script.js"', 'src="script.js"')
    .replace('\n            <a class="text-link" href="reference.html#evidence-graph">Explore the complete document flow <span aria-hidden="true">↗</span></a>', '');
  assert.equal(landing, read(`${backup}/index.html`));
});

test('Draft retains local resources, valid links, unique IDs and public AEOS naming', () => {
  for (const name of ['index.html', 'reference.html']) {
    const html = read(`${folder}/${name}`);
    const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]);
    assert.equal(new Set(ids).size, ids.length);
    assert.equal([...html.matchAll(/<h1\b/g)].length, 1);
    assert.match(html, /noindex, nofollow/);
    for (const [, ref] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
      if (/^https?:/.test(ref)) continue;
      const [file, fragment] = ref.split('#');
      const target = file ? resolve(root, folder, file) : resolve(root, folder, name);
      assert.ok(existsSync(target), ref);
      if (fragment) assert.ok(readFileSync(target, 'utf8').includes(`id="${fragment}"`), ref);
    }
    for (const [, references] of html.matchAll(/aria-labelledby="([^"]+)"/g)) {
      for (const id of references.split(/\s+/)) assert.ok(ids.includes(id), id);
    }
    const copy = html.replace(/<[^>]*>/g, ' ');
    assert.doesNotMatch(copy, /\bv2\b|not a released Graphify view|Approved Engagement Work Program/);
  }
  assert.equal([...page.matchAll(/<details\b/g)].length, 16);
  assert.match(page, /Optional \/ EWPx/);
  assert.match(page, /First-release target \/ PPTX/);
  assert.match(page, /Later \/ HTML/);
  assert.match(page, /selected matrix revision and an explicit reporting cut-off/);
  assert.match(page, /Advisory follows its approved question/);
});

test('Diagram adds native disclosures and progressive enhancement without new services or motion', () => {
  const js = read(`${folder}/document-flow.js`);
  const css = read(`${folder}/document-flow.css`);
  assert.doesNotMatch(js, /fetch\(|XMLHttpRequest|innerHTML|localStorage|sessionStorage|setInterval|setTimeout/);
  assert.doesNotMatch(css, /url\(|@import|animation:|scroll-snap/);
  assert.match(js, /addEventListener\('toggle', update\)/);
  assert.match(js, /addEventListener\('hashchange', followFragment\)/);
  assert.match(css, /@media \(max-width: 480px\)/);
});

test('Prior entries and contracts are preserved; shared assets and historical evidence stay byte-identical', () => {
  const before = JSON.parse(read(`${evidence}/before.json`));
  const retained = {
    'aeos/v2/index.html': `${backup}/index.html`,
    'aeos/v2/reference.html': `${backup}/reference.html`,
    'tests/aeos-v2.test.mjs': `${backup}/tests/aeos-v2.test.mjs`,
    'tests/aeos-v2-publication-visual.test.mjs': `${backup}/tests/aeos-v2-publication-visual.test.mjs`
  };
  for (const [file, expected] of Object.entries(before.tracked_sha256)) {
    if (file === 'aeos/README.md') continue;
    const published = JSON.parse(read('docs/evidence/aeos-menu-theme-publication-2026-11-29/before.json')).backup;
    const copy = JSON.parse(read('docs/evidence/aeos-product-copy-publication-2026-11-29/before.json')).backup;
    assert.equal(createHash('sha256').update(readFileSync(resolve(root, retained[file] || published[file]?.backup || copy[file]?.backup || file))).digest('hex'), expected, file);
  }
});

test('Outside the separately tested principles, landing and pre-tree reference retain the draft and declared shadow/reporting amendments', () => {
  const shadow = read('aeos/v2/styles.css').match(/\.explorer\s*\{[^}]*box-shadow:\s*([^;]+);/)[1];
  assert.equal(withoutPrinciples(read('_backups/aeos-before-menu-theme-2026-11-29/aeos/v2/index.html')), withoutPrinciples(read(`${folder}/index.html`)
    .replace('href="../../aeos/v2/styles.css"', 'href="styles.css"')
    .replace('src="../../aeos/v2/script.js"', 'src="script.js"')
    .replace('<aside class="story-visual"', `<aside class="story-visual" style="box-shadow: ${shadow};"`)));
  assert.equal(withoutPrinciples(read('_backups/aeos-before-document-trees-2026-11-29/reference.html')), withoutPrinciples(page
    .replace('href="../../aeos/v2/styles.css"', 'href="styles.css"')
    .replace('href="../../aeos/v2/reference.css"', 'href="reference.css"')
    .replace('src="../../aeos/v2/reference-script.js"', 'src="reference-script.js"')
    .replace('The first-release target includes an engagement Markdown Testing Scope Matrix and a reviewed weekly PowerPoint workflow. Connect approved scope and criteria to actual paper results, with separate design and operating positions, untested scope, source revisions and the reporting cut-off visible.', 'The planned reporting workflow uses the engagement Markdown Testing Scope Matrix as the shared basis for HTML dashboards and PowerPoint (PPTX) presentations. Keep distinct design and operating positions, untested scope, source revisions and the reporting cut-off visible. At final engagement closure, all relevant test papers (TPs) and workpapers (WPs) can also be converted to Word (DOCX).')
    .replace('Reconcile the reporting matrix to the actual papers. Prepare the weekly PPTX from that revision and cut-off. A later authorized combined workpaper retains distinct design and operating conclusions. The auditor signs off separately.', 'Reconcile the reporting matrix to the actual papers. Prepare HTML dashboards and PPTX presentations from the selected matrix revision and reporting cut-off. A later authorized combined workpaper retains distinct design and operating conclusions. The auditor signs off separately.')
    .replace('<tr><th scope="row">Markdown matrix + PPTX</th><td data-label="Purpose">Connect approved testing scope to actual results and prepare the weekly interim presentation.</td><td data-label="Scope">First-release targets. Reporting must retain exact source revisions, cut-off, untested work and material limits.</td></tr>', '<tr><th scope="row">Reporting &amp; closure formats</th><td data-label="Purpose">Use the Markdown matrix for HTML dashboards and PowerPoint (PPTX) presentations. Convert relevant test papers and workpapers to Word (DOCX) for final engagement closure.</td><td data-label="Scope">Planned reporting and optional closure outputs. Retain exact source revisions, reporting cut-off, untested work and material limits.</td></tr>')));
  for (const file of ['document-flow.css', 'document-flow.js']) assert.equal(read(`aeos/v2/${file}`), read(`${folder}/${file}`));
});
