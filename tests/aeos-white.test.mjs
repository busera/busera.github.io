import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, existsSync} from 'node:fs';
import {resolve, dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const folder = resolve(root, 'aeos/studio');
const main = readFileSync(resolve(root, 'aeos/index.html'), 'utf8');
const white = readFileSync(resolve(folder, 'white.html'), 'utf8');
const css = readFileSync(resolve(folder, 'white.css'), 'utf8');
const text = html => html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

test('White v2 companion retains selected main content and the disclaimer', () => {
  for (const tag of ['main', 'footer']) {
    const part = html => text(html.match(new RegExp(`<${tag}\\b[^>]*>([\\s\\S]*?)</${tag}>`))[1]);
    assert.equal(part(white), part(main));
  }
});

test('White edition loads its isolated colour layer last and uses white metadata', () => {
  assert.match(white, /data-theme="studio-white"/);
  assert.match(white, /name="theme-color" content="#ffffff"/);
  assert.ok(white.indexOf('href="white.css"') > white.indexOf('href="studio.css"'));
  assert.match(css, /color-scheme: light;/);
  assert.match(css, /--canvas: #ffffff;/);
  assert.match(css, /--accent: #21658c;/);
  assert.doesNotMatch(white, /localStorage|theme-toggle/);
});

test('White v2 companion resources, fragments and native disclosures resolve', () => {
  const ids = [...white.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
  assert.equal(new Set(ids).size, ids.length);
  for (const [,href] of white.matchAll(/(?:src|href)="([^"]+)"/g)) {
    if (href.startsWith('#')) assert.ok(ids.includes(href.slice(1)), href);
    else if (!/^https?:/.test(href)) assert.ok(existsSync(resolve(folder, href.split('#')[0])), href);
  }
  assert.equal([...white.matchAll(/<details\b/g)].length, 2);
  assert.equal([...white.matchAll(/<summary\b/g)].length, 2);
  assert.doesNotMatch(white, /data-dialog=|<script\b|<img\b/);
});
