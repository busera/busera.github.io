import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, existsSync} from 'node:fs';
import {resolve, dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const read = path => readFileSync(resolve(root, path), 'utf8');
const folder = 'previews/aeos-document-overview';
const evidence = 'docs/evidence/aeos-document-overview-2026-11-29';
const page = read(`${folder}/reference.html`);
const source = JSON.parse(read(`${evidence}/source-map.json`));
const layout = JSON.parse(read(`${evidence}/layout.json`));
const key = e => `${e.source}|${e.label}|${e.target}`;
const decode = text => text.replaceAll('&amp;', '&').replaceAll('&quot;', '"').replaceAll('&#x27;', "'");

// Static model and route checks; real rendering is verified separately.
test('Complete overview and detailed cards retain the same fourteen identities and twenty current relationships', () => {
  const mermaid = read(`${evidence}/source-flow.mmd`);
  assert.equal(createHash('sha256').update(mermaid).digest('hex'), source.mermaid_sha256);
  const parsed = [...mermaid.matchAll(/^\s*(\w+) -->\|(.+?)\| (\w+)\s*$/gm)].map(([, source, label, target]) => ({source, label, target}));
  assert.equal(parsed.length, 20);
  assert.deepEqual(parsed, source.edges);
  const nodes = [...page.matchAll(/data-overview-node="([^"]+)"/g)].map(m => m[1]);
  assert.equal(nodes.length, 14);
  assert.deepEqual(nodes.sort(), Object.keys(source.nodes).sort());
  for (const prefix of ['overview', 'edge']) {
    const pattern = prefix === 'overview'
      ? /data-overview-from="([^"]+)" data-overview-to="([^"]+)" data-overview-label="([^"]+)"/g
      : /data-edge-from="([^"]+)" data-edge-to="([^"]+)" data-edge-label="([^"]+)"/g;
    const edges = [...page.matchAll(pattern)].map(([, source, target, label]) => ({source, target, label: decode(label)}));
    assert.equal(edges.length, 20, prefix);
    assert.deepEqual(edges.map(key).sort(), source.edges.map(key).sort(), prefix);
  }
});

test('Every connector joins its actual source and target without crossing a third document box', () => {
  const perimeter = ([x, y], n) => x >= n.x && x <= n.x + n.width && y >= n.y && y <= n.y + n.height
    && [Math.abs(x - n.x), Math.abs(x - n.x - n.width), Math.abs(y - n.y), Math.abs(y - n.y - n.height)].some(d => d < .01);
  assert.deepEqual(layout.edges.map(key).sort(), source.edges.map(key).sort());
  for (const edge of layout.edges) {
    const label = key(edge);
    const rendered = [...page.matchAll(/<div class="overview-edge[^"]*" data-overview-from="([^"]+)" data-overview-to="([^"]+)"[^>]*>([\s\S]*?)<\/div>/g)]
      .find(m => m[1] === edge.source && m[2] === edge.target);
    assert.ok(rendered, label);
    const segments = [...rendered[3].matchAll(/--x:([\d.-]+)px;--y:([\d.-]+)px;--length:([\d.-]+)px;--angle:([\d.-]+)deg/g)];
    assert.equal(segments.length, edge.points.length - 1, label);
    segments.forEach((segment, index) => {
      const [x, y, length, angle] = segment.slice(1).map(Number);
      const radians = angle * Math.PI / 180;
      assert.ok(Math.abs(x - edge.points[index][0]) < .01 && Math.abs(y - edge.points[index][1]) < .01, label);
      assert.ok(Math.abs(x + length * Math.cos(radians) - edge.points[index + 1][0]) < .01
        && Math.abs(y + length * Math.sin(radians) - edge.points[index + 1][1]) < .01, label);
    });
    assert.ok(perimeter(edge.points[0], layout.nodes[edge.source]), label);
    assert.ok(perimeter(edge.points.at(-1), layout.nodes[edge.target]), label);
    for (let i = 1; i < edge.points.length; i++) {
      const [a, b] = [edge.points[i - 1], edge.points[i]];
      assert.ok(a[0] === b[0] || a[1] === b[1], label);
      for (const [id, n] of Object.entries(layout.nodes)) {
        const verticalCollision = a[0] === b[0] && a[0] > n.x + .01 && a[0] < n.x + n.width - .01
          && Math.min(Math.max(a[1], b[1]), n.y + n.height) - Math.max(Math.min(a[1], b[1]), n.y) > .01;
        const horizontalCollision = a[1] === b[1] && a[1] > n.y + .01 && a[1] < n.y + n.height - .01
          && Math.min(Math.max(a[0], b[0]), n.x + n.width) - Math.max(Math.min(a[0], b[0]), n.x) > .01;
        assert.ok(!verticalCollision && !horizontalCollision, `${label}: ${id}`);
      }
    }
  }
});

test('EWP is the visible entry point while auditor retention, adoption and release qualifications stay explicit', () => {
  assert.match(page, /AEOS starts with the available Engagement Work Program\./);
  assert.match(page, /The auditor retains the original EWP\./);
  assert.match(page, /prepares draft stage workpapers for auditor adoption/);
  assert.match(page, /class="overview-node is-start"[^>]*><a id="overview-ewp"/);
  for (const phrase of ['Optional / EWPx', 'Conceptual grouping', 'First-release target / PPTX', 'Later / HTML', 'integrated first release remains in development']) assert.ok(page.includes(phrase), phrase);
  assert.equal(source.changes_from_published_model.length, 2);
  assert.equal([...page.matchAll(/data-tree-current="/g)].length, 14);
});

test('Existing reference content is unchanged apart from the overview, entry-point emphasis and two current source meanings', () => {
  let normalized = page.replace(/        <section class="doc-overview"[\s\S]*?        <\/section>\n/, '')
    .replace('  <link rel="stylesheet" href="document-overview.css">\n', '')
    .replace('Start here / EWP</span>', 'EWP</span>')
    .replace('Supply the available EWP; adopt the prepared stage procedures before testing.', 'The starting scope for the engagement.')
    .replaceAll('adopted current scope and stage workpaper results', 'approved scope and stage workpaper results');
  for (const change of source.changes_from_published_model) normalized = normalized.replaceAll(change.new, change.old);
  for (const name of ['styles.css', 'reference.css', 'document-flow.css', 'document-trees.css']) normalized = normalized.replace(`href="../../aeos/v2/${name}"`, `href="${name}"`);
  for (const name of ['reference-script.js', 'document-flow.js']) normalized = normalized.replace(`src="../../aeos/v2/${name}"`, `src="${name}"`);
  normalized = normalized.replace('href="../../aeos/v2/index.html"', 'href="index.html"');
  assert.equal(normalized, read('_backups/aeos-before-startup-overview-2026-11-29/reference.html'));
});

test('Overview remains native linked HTML/CSS with accessible relationship text and valid original anchors', () => {
  const ids = [...page.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]);
  assert.equal(ids.length, new Set(ids).size);
  for (const [, ref] of page.matchAll(/(?:href|src)="([^"]+)"/g)) {
    if (/^https?:/.test(ref)) continue;
    const [file, fragment] = ref.split('#');
    const target = file ? resolve(root, folder, file) : resolve(root, folder, 'reference.html');
    assert.ok(existsSync(target), ref);
    if (fragment) assert.ok(readFileSync(target, 'utf8').includes(`id="${fragment}"`), ref);
  }
  assert.match(page, /<ul class="sr-only" aria-label="Document relationships">/);
  assert.equal([...page.matchAll(/<script\b/g)].length, 2);
  assert.equal([...page.matchAll(/<details\b/g)].length, 16);
  assert.doesNotMatch(page, /<svg\b|<iframe\b|<img\b/);
  const css = read(`${folder}/document-overview.css`);
  assert.doesNotMatch(css, /@import|url\(|animation:|scroll-snap/);
  assert.match(css, /overflow: auto/);
  assert.match(css, /:has\(/);
  assert.match(css, /:focus-visible/);
  for (const id of Object.keys(source.nodes)) assert.ok(css.includes(`data-overview-node="${id}"`), id);
});

test('Prior reference/contracts and unchanged shared assets retain all baseline bytes', () => {
  const before = JSON.parse(read(`${evidence}/before.json`));
  const retained = JSON.parse(read('docs/evidence/aeos-startup-overview-publication-2026-11-29/before.json')).backup;
  for (const [file, sha] of Object.entries(before.tracked_sha256)) {
    if (file === 'aeos/README.md') continue;
    const published = JSON.parse(read('docs/evidence/aeos-menu-theme-publication-2026-11-29/before.json')).backup;
    const copy = JSON.parse(read('docs/evidence/aeos-product-copy-publication-2026-11-29/before.json')).backup;
    assert.equal(createHash('sha256').update(readFileSync(resolve(root, retained[file]?.backup || published[file]?.backup || copy[file]?.backup || file))).digest('hex'), sha, file);
  }
});
