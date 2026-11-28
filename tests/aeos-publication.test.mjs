import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, existsSync} from 'node:fs';
import {resolve, dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
const root=resolve(dirname(fileURLToPath(import.meta.url)), '..');
const read=p=>readFileSync(resolve(root,p),'utf8');
const published=read('aeos/index.html');
const white=read('aeos/studio/white.html');
const text=s=>s.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();

test('Selected main and white companion preserve v2 content parity except for comparison chrome',()=>{
  const withoutComparison = white.replace(/<div class="studio-edition">[\s\S]*?<\/div>/, '');
  assert.equal(text(published),text(withoutComparison));
  assert.match(published,/data-theme="studio-white"/);
  assert.match(published,/href="styles.css"/);
  assert.match(published,/href="studio\/studio.css"/);
  assert.match(published,/href="studio\/white.css"/);
  assert.doesNotMatch(published,/<script\b|<iframe\b/);
  assert.doesNotMatch(published,/studio-edition|STUDIO EDITION · WHITE|View original version|href="original.html#main"/);
  assert.match(white,/class="studio-edition"/); // Comparison edition stays intact.
  assert.doesNotMatch(published,/theme-toggle.js|localStorage/);
});

test('Published and all retained versions have valid local resources and fragments',()=>{
  for(const relative of ['aeos/index.html','aeos/original.html','aeos/studio/initial.html','aeos/studio/index.html','aeos/studio/white.html']) {
    const html=read(relative);
    const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
    assert.equal(new Set(ids).size,ids.length,relative);
    for(const [,ref] of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
      if(/^https?:/.test(ref)) continue;
      const [file,fragment]=ref.split('#');
      if(!file) assert.ok(ids.includes(fragment),relative+' '+ref);
      else {
        const target=file.startsWith('/')?resolve(root,file.slice(1)):resolve(root,dirname(relative),file);
        assert.ok(existsSync(target),relative+' '+ref);
        if(fragment && file.endsWith('.html')) assert.ok(readFileSync(target,'utf8').includes(`id="${fragment}"`),relative+' '+ref);
      }
    }
  }
});

test('V2 starts with principles and explains planned capabilities, methods and tools',()=>{
  const section=id=>published.match(new RegExp(`<section[^>]+id="${id}"[^>]*>([\\s\\S]*?)</section>`))[1];
  const pillars=[...section('principles').matchAll(/<h3>(.*?)<\/h3>/g)].map(m=>m[1]);
  assert.deepEqual(pillars,['Auditor-led assistance','Evidence-grounded work','Explainable results','A connected engagement workflow','Practical, maintainable records']);
  assert.ok(published.indexOf('id="principles"') < published.indexOf('id="support"'));
  assert.equal([...section('support').matchAll(/id="support-step-/g)].length,6);
  for(const id of ['what-it-is','methods','setup','roadmap']) assert.ok(section(id).length>100);
  for(const term of ['What this means','Testing Scope Matrix','AnyDoc','Mermaid','GitHub Copilot','Graphify','MemPalace']) assert.ok(text(published).includes(term),term);
  assert.match(published,/planned first release/i);
  assert.match(published,/integrated v2 release is in development/);
  assert.match(published,/name="robots" content="noindex, nofollow"/);
  assert.doesNotMatch(published,/<img\b|data-dialog=|<script\b|<iframe\b|1\.127|production-ready|hallucination-free/);
});
