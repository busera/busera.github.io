import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {resolve, dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const read = path => readFileSync(resolve(root, path), 'utf8');
const source = JSON.parse(read('docs/evidence/aeos-principles-publication-2026-11-29/source-principles.json'));
const readerLabel = text => text.replace(', not isolated prompts', '')
  .replace('Maintain continuity without losing control of change', 'Continuity with controlled change');

test('Both pages expose the Charter three core foundations and seven supporting principles distinctly', () => {
  assert.equal(source.source_core.length, 3);
  assert.equal(source.source_supporting.length, 7);
  for (const file of ['index.html', 'reference.html']) {
    const html = read(`aeos/v2/${file}`);
    const section = html.match(/<section\b[^>]*\bid="principles"[^>]*>([\s\S]*?)<\/section>/)[1];
    const core = [...section.matchAll(/data-core-principle="([^"]+)"[^>]*>[\s\S]*?<h3>([^<]+)<\/h3>/g)];
    const supporting = [...section.matchAll(/data-supporting-principle="([^"]+)"[^>]*>\s*<(?:strong|dt)>([^<]+)</g)];
    assert.deepEqual(core.map(m => m[2]), source.source_core, file);
    assert.deepEqual(supporting.map(m => m[2].replace(/\.$/, '')), source.source_supporting.map(readerLabel), file);
    assert.equal(new Set(core.map(m => m[1])).size, 3);
    assert.equal(new Set(supporting.map(m => m[1])).size, 7);
    const disclosure = section.match(/<details\b[^>]*data-supporting-principles[^>]*>/)[0];
    assert.doesNotMatch(disclosure, /\sopen(?:\s|>)/);
    assert.match(section, /Seven supporting principles/);
    assert.doesNotMatch(section, /five pillars|Practical, maintainable records/);
  }
});

test('Approved shadow, reporting formats and closure remain alongside the restored hierarchy', () => {
  const landing = read('aeos/v2/index.html');
  const reference = read('aeos/v2/reference.html');
  const shadow = read('aeos/v2/styles.css').match(/\.explorer\s*\{[^}]*box-shadow:\s*([^;]+);/)[1];
  assert.ok(landing.includes(`style="box-shadow: ${shadow};"`));
  const reporting = reference.match(/<li id="support-step-6">([\s\S]*?)<\/li>/)[1];
  for (const phrase of ['HTML dashboards', 'PowerPoint (PPTX) presentations', 'all relevant test papers (TPs) and workpapers (WPs)', 'Word (DOCX)']) assert.ok(reporting.includes(phrase), phrase);
  assert.match(reference, /Weekly reporting \/ PPTX/);
  assert.match(reference, /Roadmap \/ HTML/);
  assert.doesNotMatch(reference, /in development|production.ready|generally available/i);
  assert.equal([...reference.matchAll(/data-flow-node="/g)].length, 14);
  assert.equal([...reference.matchAll(/data-edge-from="/g)].length, 20);
});

test('Full reference maps every core and supporting principle to linked workflow features', () => {
  const reference = read('aeos/v2/reference.html');
  const section = reference.match(/<section\b[^>]*\bid="principles"[^>]*>([\s\S]*?)<\/section>/)[1];
  const principles = [...section.matchAll(/data-(?:core|supporting)-principle="([^"]+)"/g)].map(m => m[1]);
  const mappings = [...section.matchAll(/<p\b[^>]*data-feature-support="([^"]+)"[^>]*>([\s\S]*?)<\/p>/g)];
  assert.equal(mappings.length, 10);
  assert.equal(new Set(mappings.map(m => m[1])).size, 10);
  assert.deepEqual(mappings.map(m => m[1]).sort(), principles.sort());
  for (const [, principle, html] of mappings) {
    const links = [...html.matchAll(/href="#([^"]+)"/g)].map(m => m[1]);
    assert.ok(links.length > 0, principle);
    for (const id of links) assert.ok(reference.includes(`id="${id}"`), `${principle}: ${id}`);
    assert.match(html, /Supporting features\./);
  }
  assert.match(section, /feature links below connect each principle to the workflow it guides/);
});
