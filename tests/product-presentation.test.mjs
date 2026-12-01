import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {resolve,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {withoutProductPresentation} from './product-presentation-helpers.mjs';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const read=p=>readFileSync(resolve(root,p),'utf8');
const baseline='9e7ad91683c1a2494a0094a458b5d1fb41e98f9e';
const before=p=>execFileSync('git',['show',baseline+':'+p],{cwd:root,encoding:'utf8'});
const pages=['aeos/v2/index.html','aeos/v2/reference.html','aeos/v2/document-map.html','airum/index.html'];
for(const p of pages) test(p+' adds exactly light default, one density layer and one portfolio backlink',()=>{
  const html=read(p),prefix=p.startsWith('aeos/')?'../../':'../';
  const links=`  <!-- PRODUCT-PRESENTATION --><link rel="stylesheet" href="${prefix}assets/site-density.css"><link rel="stylesheet" href="${prefix}assets/product-navigation.css"><!-- /PRODUCT-PRESENTATION -->\n`;
  const back=`  <a class="portfolio-return" href="${prefix}#ai-and-audit">← Back to portfolio</a>\n`;
  const old=before(p),expected=old.replace(/(<html[^>]*)(>)/,'$1 data-theme="light"$2').replace('</head>',links+'</head>').replace('  <a class="skip" href="#main">Skip to content</a>\n','  <a class="skip" href="#main">Skip to content</a>\n'+back);
  assert.equal(html,expected); assert.equal(withoutProductPresentation(html),old);
  assert.equal(html.split('site-density.css').length-1,1);
  assert.equal(html.split('class="portfolio-return"').length-1,1);
  for(const [,value] of html.matchAll(/(?:src|href)="([^"]+)"/g)){
    if(/^(?:https?:|#)/.test(value))continue;
    const [path,id]=value.split('#'),target=resolve(root,dirname(p),path);
    assert.ok(existsSync(target),p+' '+value);
    if(id) {
      if(target===root) assert.ok(existsSync(resolve(target,'index.md')) && id==='ai-and-audit');
      else assert.ok(readFileSync(target,'utf8').includes(`id="${id}"`),value);
    }
  }
});
test('Theme fallback alone changes; explicit URL selection and native controls stay intact',()=>{
  const p='aeos/v2/theme.js';
  assert.equal(read(p),before(p).replace("mode === 'dark' || (mode === null && system.matches)","mode === 'dark'"));
  assert.equal(withoutProductPresentation(read(p)),before(p));
});
test('Density reuses the established exact80% layer without a second font or layout scale',()=>{
  assert.equal(read('assets/site-density.css'),before('model-risk/assets/site-density.css'));
  assert.doesNotMatch(read('assets/product-navigation.css'),/zoom:|transform:|font-family:|background:/);
  assert.ok(read('DESIGN.md').includes('scale: 0.8'));
});
test('Document-map source still reproduces all fourteen documents and twenty relationships',()=>{
  execFileSync('python3',['scripts/build-aeos-document-map.py','--check'],{cwd:root});
  assert.equal(read('aeos/v2/document-map.json'),before('aeos/v2/document-map.json'));
  assert.equal([...read('aeos/v2/document-map.html').matchAll(/data-overview-node=/g)].length,14);
  assert.equal([...read('aeos/v2/document-map.html').matchAll(/data-overview-from=/g)].length,20);
});
