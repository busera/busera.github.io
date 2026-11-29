import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, existsSync} from 'node:fs';
import {resolve, dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import vm from 'node:vm';
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const read = file => readFileSync(resolve(root, file), 'utf8');
const folder = 'previews/aeos-menu-theme';
const script = read(`${folder}/theme.js`);

function restorePage(name) {
  let text = read(`${folder}/${name}`)
    .replace('  <script src="theme.js"></script>\n', '')
    .replace('  <link rel="stylesheet" href="theme.css">\n', '')
    .replace('    <div class="header-controls">\n', '')
    .replace(/    <button class="theme-toggle"[^\n]+\n/, '')
    .replace('    </div>\n    <div class="reading-line"', '    <div class="reading-line"');
  if (name === 'index.html') return text
    .replaceAll('href="reference.html', 'href="../../aeos/v2/reference.html')
    .replace('src="../aeos-full-reference-menu/script.js"', 'src="script.js"');
  for (const sheet of ['styles', 'reference', 'document-flow', 'document-trees', 'document-overview', 'startup-flow']) {
    text = text.replace(`href="../../aeos/v2/${sheet}.css"`, `href="${sheet}.css"`);
  }
  for (const file of ['reference-script', 'document-flow']) text = text.replace(`src="../../aeos/v2/${file}.js"`, `src="${file}.js"`);
  return text;
}

test('Both menus have exactly one accessible shared theme toggle, with content/IDs unchanged', () => {
  for (const [name, original] of [['index.html', 'previews/aeos-full-reference-menu/index.html'], ['reference.html', '_backups/aeos-before-menu-theme-2026-11-29/aeos/v2/reference.html']]) {
    const html = read(`${folder}/${name}`);
    assert.equal(restorePage(name), read(original));
    assert.equal((html.match(/id="theme-toggle"/g) || []).length, 1);
    assert.match(html, /aria-label="Dark mode" aria-pressed="false"/);
    assert.ok(html.indexOf('src="theme.js"') < html.indexOf('rel="stylesheet"'));
    for (const match of html.matchAll(/(?:href|src)="([^"#]+\.(?:css|js|html))(?:#[^"]*)?"/g)) {
      assert.ok(existsSync(resolve(root, folder, match[1])), match[1]);
    }
  }
});

function browser({url = 'https://example.test/aeos/v2/index.html', dark = false, blockedHistory = false} = {}) {
  const location = new URL(url);
  const root = {dataset: {}};
  const listeners = {};
  const media = {matches: dark, addEventListener: (type, fn) => { listeners.media = fn; }};
  const button = {hidden: true, attrs: {}, setAttribute(key, value) { this.attrs[key] = value; }, addEventListener(type, fn) { listeners.click = fn; }};
  const meta = {};
  const links = ['#principles', 'reference.html#document-overview', 'index.html', 'https://other.test/reference.html', '../older/index.html'].map(href => ({
    value: href, get href() { return new URL(this.value, location.href).href; }, set href(value) { this.value = value; }, getAttribute() { return this.value; }
  }));
  const document = {documentElement: root, getElementById: () => button, querySelector: () => meta, querySelectorAll: () => links, addEventListener: (type, fn) => { listeners[type] = fn; }};
  vm.runInNewContext(script, {document, window: {matchMedia: () => media}, location, URL,
    history: {replaceState: (_, unused, url) => { if (blockedHistory) throw new Error('blocked'); location.href = url; }},
    addEventListener: (type, fn) => { listeners[type] = fn; }});
  listeners.DOMContentLoaded();
  return {root, listeners, media, button, meta, links, location};
}

test('System default, manual override and cross-page URL state work without storage', () => {
  const b = browser({dark: true});
  assert.equal(b.root.dataset.theme, 'dark');
  assert.equal(b.button.attrs['aria-pressed'], 'true');
  assert.equal(b.button.hidden, false);
  b.listeners.click();
  assert.equal(b.root.dataset.theme, 'light');
  assert.equal(b.meta.content, '#ffffff');
  assert.equal(b.location.search, '?theme=light');
  assert.equal(new URL(b.links[1].href).search, '?theme=light');
  assert.equal(new URL(b.links[1].href).hash, '#document-overview');
  assert.equal(b.links[0].value, '#principles');
  assert.equal(b.links[3].value, 'https://other.test/reference.html');
  assert.equal(b.links[4].value, '../older/index.html');
  b.media.matches = false; b.listeners.media(); b.media.matches = true; b.listeners.media();
  assert.equal(b.root.dataset.theme, 'light');
  const reference = browser({url: b.links[1].href, dark: true});
  assert.equal(reference.root.dataset.theme, 'light');
  assert.equal(new URL(reference.links[2].href).search, '?theme=light');
  assert.doesNotMatch(script, /localStorage|sessionStorage|document\.cookie|fetch\(|XMLHttpRequest|window\.name/);
});

test('Invalid URL preference follows OS, updates live, and restores state on history/pageshow', () => {
  const b = browser({url: 'https://example.test/aeos/v2/index.html?theme=unknown', dark: false});
  assert.equal(b.root.dataset.theme, 'light');
  b.media.matches = true; b.listeners.media();
  assert.equal(b.root.dataset.theme, 'dark');
  b.location.search = '?theme=light'; b.listeners.popstate();
  assert.equal(b.root.dataset.theme, 'light');
  b.location.search = '?theme=dark'; b.listeners.pageshow();
  assert.equal(b.root.dataset.theme, 'dark');
  const blocked = browser({blockedHistory: true});
  assert.doesNotThrow(() => blocked.listeners.click());
  assert.equal(blocked.root.dataset.theme, 'dark');
  assert.equal(new URL(blocked.links[1].href).search, '?theme=dark');
});

test('Dark tokens cover native no-JS fallback, fixed-white cards and filled-action contrast', () => {
  const css = read(`${folder}/theme.css`);
  const explicit = css.match(/:root\[data-theme='dark'\] \{([\s\S]*?)\n  \}/)[1].trim();
  const fallback = css.match(/:root:not\(\[data-theme='light'\]\) \{([\s\S]*?)\n  \}/)[1].trim();
  assert.equal(explicit, fallback);
  assert.match(css, /@media screen and \(prefers-color-scheme: dark\)/);
  for (const selector of ['.story-visual', '.doc-symbol', '.secondary', '.node-step', '.graph-card', '.ref-review-steps li', '.skip']) assert.ok(css.includes(selector));
  assert.match(css, /\.doc-record\[open\] > summary/);
  const luminance = hex => {
    const rgb = hex.match(/[a-f0-9]{2}/g).map(v => parseInt(v, 16) / 255).map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4);
    return rgb[0] * .2126 + rgb[1] * .7152 + rgb[2] * .0722;
  };
  for (const [foreground, background] of [['eef4f8', '111a23'], ['c5d1dc', '182633'], ['a3b4c4', '1d3545'], ['87c8ed', '1d3545'], ['ffffff', '24668a'], ['ffffff', '2f769e']]) {
    const a = luminance(foreground), b = luminance(background);
    assert.ok((Math.max(a, b) + .05) / (Math.min(a, b) + .05) >= 4.5, `${foreground}/${background}`);
  }
});

test('All earlier published and draft artifacts remain byte-identical except current handoff', () => {
  const before = JSON.parse(read('docs/evidence/aeos-menu-theme-2026-11-29/before.json'));
  for (const [file, sha] of Object.entries(before.prior_sha256)) {
    if (file === 'aeos/README.md') continue;
    const published = JSON.parse(read('docs/evidence/aeos-menu-theme-publication-2026-11-29/before.json')).backup;
    const copy = JSON.parse(read('docs/evidence/aeos-product-copy-publication-2026-11-29/before.json')).backup;
    assert.equal(createHash('sha256').update(readFileSync(resolve(root, published[file]?.backup || copy[file]?.backup || file))).digest('hex'), sha, file);
  }
});

test('Pre-copy menus preserve the reviewed linked pair; current theme and scripts remain identical', () => {
  for (const name of ['index.html', 'reference.html']) {
    let expected = read(`${folder}/${name}`);
    if (name === 'index.html') expected = expected.replace('href="../../aeos/v2/styles.css"', 'href="styles.css"')
      .replace('src="../aeos-full-reference-menu/script.js"', 'src="script.js"');
    else {
      for (const sheet of ['styles', 'reference', 'document-flow', 'document-trees', 'document-overview', 'startup-flow']) expected = expected.replace(`href="../../aeos/v2/${sheet}.css"`, `href="${sheet}.css"`);
      for (const file of ['reference-script', 'document-flow']) expected = expected.replace(`src="../../aeos/v2/${file}.js"`, `src="${file}.js"`);
    }
    assert.equal(read(`_backups/aeos-before-product-copy-2026-11-29/aeos/v2/${name}`), expected);
  }
  for (const name of ['theme.css', 'theme.js']) assert.equal(read(`aeos/v2/${name}`), read(`${folder}/${name}`));
  assert.equal(read('aeos/v2/script.js'), read('previews/aeos-full-reference-menu/script.js'));
  const before = JSON.parse(read('docs/evidence/aeos-menu-theme-publication-2026-11-29/before.json'));
  for (const [file, sha] of Object.entries(before.tracked_sha256)) {
    if (file === 'aeos/README.md') continue;
    const copy = JSON.parse(read('docs/evidence/aeos-product-copy-publication-2026-11-29/before.json')).backup;
    assert.equal(createHash('sha256').update(readFileSync(resolve(root, before.backup[file]?.backup || copy[file]?.backup || file))).digest('hex'), sha, file);
  }
});
