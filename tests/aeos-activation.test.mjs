import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {resolve,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import vm from 'node:vm';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const read=p=>readFileSync(resolve(root,p),'utf8');
const baseline='f97e66600846e4402aa7a7e9013d6c2cc2713045';
const before=p=>execFileSync('git',['show',baseline+':'+p],{cwd:root,encoding:'utf8'});
const addition='\n  <!-- Shared DESIGN.md typography; product content and theme stay unchanged. -->\n  <link rel="stylesheet" href="typography.css">';
const retired=['aeos/index.html','aeos/original.html','aeos/studio/index.html','aeos/studio/initial.html','aeos/studio/white.html'];

const atActivation=p=>execFileSync('git',['show','0d50dca5fd794ef1906c9b8b72185059fb259f17:'+p],{cwd:root,encoding:'utf8'});
test('Historical DESIGN adoption reconstructs exact prior content before the later map-navigation wave',()=>{
  for(const name of ['index.html','reference.html']) {
    const path='aeos/v2/'+name,html=atActivation(path);
    assert.equal(html.split(addition).length-1,1);
    assert.equal(html.replace(addition,''),before(path));
    assert.ok(html.indexOf('href="typography.css"')>html.indexOf('href="theme.css"'));
    for(const [,value] of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
      if(/^(?:https?:|#)/.test(value))continue;
      assert.ok(existsSync(resolve(root,'aeos/v2',value.split('#')[0])),value);
    }
  }
});

test('Typography defines effective Model Risk roles and the approved small-text/navigation floors',()=>{
  const css=read('aeos/v2/typography.css');
  for(const rule of ['body { font-size: 18px; }','font-size: 19px; line-height: 1.7;','font-size: 18px;','font-size: 14px;','font-size: 12px;','font-size: 21px;','font-size: calc(clamp(38px, 4vw, 60px) + 2px);']) assert.ok(css.includes(rule),rule);
  assert.doesNotMatch(css,/@import|url\(|font-family:|background:|color:/);
  assert.match(css,/\.explorer-controls \{ display: grid; grid-template-columns: repeat\(2, minmax\(0, 1fr\)\); \}/);
  assert.match(css,/\.overview-node \{ height: 110px; transform: translateY\(-17px\); \}/);
  assert.match(css,/\.doc-horizontal > \.doc-connector \{ font-size: 0; \}/);
});

test('Historical activation preserved shared palette, scripts, authored geometry and unrelated websites',()=>{
  for(const name of ['styles.css','theme.css','theme.js','script.js','reference-script.js','document-flow.js','document-flow.css','document-trees.css','document-overview.css','startup-flow.css']) assert.equal(atActivation('aeos/v2/'+name),before('aeos/v2/'+name),name);
  for(const name of ['_config.yml','index.md','assets/profile-white.css','model-risk/index.html','model-risk/car.html','model-risk/model-risk-expansion.css']) assert.equal(atActivation(name),before(name),name);
});

test('All compatibility entry points open V3 without exposing any online archive',()=>{
  for(const file of retired) {
    const html=read(file);
    assert.match(html,/<link rel="canonical" href="https:\/\/busera.github.io\/aeos\/v3\/">/);
    assert.match(html,/<meta http-equiv="refresh" content="0;url=\/aeos\/v3\/">/);
    assert.match(html,/<script src="\/aeos\/activate-v3.js"><\/script>/);
    assert.doesNotMatch(html,/<img|diagram-dialog|studio-edition|href="[^"]*archive/i);
  }
  assert.ok(read('.gitignore').includes('/_archive/aeos-legacy-2026-12-01/'));
  assert.equal(execFileSync('git',['ls-files','_archive/aeos-legacy-2026-12-01/'],{cwd:root,encoding:'utf8'}),'');
});

function redirect(path,search='',hash='') {
  let result;
  const location={href:'https://busera.github.io'+path+search+hash,search,hash,replace:value=>{result=new URL(value);}};
  vm.runInNewContext(read('aeos/activate-v3.js'),{location,URL,Set,Object});
  return result;
}
test('Activation keeps the current origin and carries theme/search without an open redirect',()=>{
  for(const path of ['/aeos/',...retired.map(p=>'/'+p)]) {
    const result=redirect(path,'?theme=dark&next=https%3A%2F%2Fexample.invalid','#main');
    assert.equal(result.origin,'https://busera.github.io');
    assert.equal(result.pathname,'/aeos/v3/');
    assert.equal(result.searchParams.get('theme'),'dark');
    assert.equal(result.hash,'#main');
  }
});
test('Legacy deep links open the corresponding current reference section',()=>{
  for(const [old,target] of [['setup','setup'],['support-step-2','support-step-2'],['overview-title','what-it-is'],['diagram-dialog-guardrails','controls'],['relationship-summary','evidence-graph']]) {
    const result=redirect('/aeos/','?theme=dark','#'+old);
    assert.equal(result.pathname,'/aeos/v3/reference.html');
    assert.equal(result.hash,'#'+target);
    assert.ok(read('aeos/v3/reference.html').includes('id="'+target+'"'));
  }
  assert.equal(redirect('/aeos/','','#%').hash,'#%');
});
