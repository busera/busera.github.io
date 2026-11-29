import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {resolve, dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const read = path => readFileSync(resolve(root, path), 'utf8');
const backup = '_backups/aeos-before-positive-copy-2026-11-29';
const body = html => html.match(/<body\b[^>]*>([\s\S]*?)<\/body>/)[1].replace(/<[^>]+>/g, ' ');

// Current marketing copy only; historical source/evidence and real audit records are unchanged.
test('Both current pages describe the product affirmatively and preserve their markup exactly', () => {
  for (const name of ['index.html', 'reference.html']) {
    const current = read(`aeos/v2/${name}`);
    assert.deepEqual(current.match(/<[^>]+>/g), read(`${backup}/${name}`).match(/<[^>]+>/g), name);
    assert.doesNotMatch(body(current), /\b(?:not|never|cannot|neither|no)\b|isn't|doesn't|can't|don't/i, name);
    assert.doesNotMatch(current, /not a released Graphify view/);
    assert.match(current, /integrated release (?:is|remains) in development/);
    assert.match(current, /planned capabilities/);
  }
});

test('Affirmative copy retains actual uncertainty, auditor ownership and provider approval', () => {
  const landing = read('aeos/v2/index.html');
  const reference = read('aeos/v2/reference.html');
  assert.match(landing, /Approval timing remains unverified/);
  assert.match(landing, /Sign-off and external communication remain human-owned/);
  assert.match(landing, /Approve the provider and use case for the evidence/);
  assert.match(reference, /The auditor retains professional accountability, sign-off and communication authority/);
  assert.match(reference, /Use restricted material only within its approved processing boundary/);
  assert.match(reference, /Review applies to the exact revision examined/);
  assert.match(reference, /Background work, retention and new processing routes each require explicit approval/);
  assert.equal([...reference.matchAll(/graph-card/g)].length, 8);
});

test('Animated caption agrees with static copy and is the only script change', () => {
  const script = read('aeos/v2/script.js');
  const prior = read(`${backup}/script.js`);
  const before = 'The available Engagement Work Program provides the starting context. It does not establish the answer.';
  const after = 'The available Engagement Work Program provides the starting context. Evidence and performed work support the answer.';
  assert.equal(script, prior.replace(before, after));
  const caption = read('aeos/v2/index.html').match(/id="story-caption">([^<]+)<\/p>/)[1];
  assert.equal(caption, after);
});

test('Recovery snapshots retain their exact pre-edit identity', () => {
  const manifest = JSON.parse(read(`${backup}/manifest.json`));
  for (const [name, expected] of Object.entries(manifest.sha256)) {
    assert.equal(createHash('sha256').update(read(`${backup}/${name}`)).digest('hex'), expected, name);
  }
});
