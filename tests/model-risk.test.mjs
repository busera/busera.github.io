import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {resolve,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const read=p=>readFileSync(resolve(root,p),'utf8');
const hash=b=>createHash('sha256').update(b).digest('hex');
const before=p=>execFileSync('git',['show','c72978c7eb6ce128d0438cba32e625d41b10f1c3:'+p],{cwd:root,encoding:'utf8'});
const yaml=s=>JSON.parse(execFileSync('ruby',['-r','yaml','-r','json','-e','puts JSON.generate(YAML.load(STDIN.read))'],{input:s,encoding:'utf8'}));
const cfg=yaml(read('_config.yml'));
const manifest=JSON.parse(read('model-risk/provenance.json'));

test('Model Risk is one added sibling after AEOS/AIRUM; all prior profile content is preserved',()=>{
  const current=structuredClone(cfg),section=current.content.find(s=>s.title==='AI and Audit');
  assert.deepEqual(section.content.map(i=>i.title),['AEOS','AIRUM','Model Risk']);
  const added=section.content.pop();
  assert.equal(added.link,'https://busera.github.io/model-risk/');
  assert.equal(added.link_text,'Explore Model Risk');
  for(const key of ['layout','border']) assert.equal(added[key],section.content[0][key]);
  assert.equal(added.sub_title,'AI model risks, context and use');
  assert.deepEqual(current,yaml(before('_config.yml')));
  for(const file of ['index.md','profile-proposal.html','_layouts/profile-white.html','_includes/profile-white-item.html','assets/profile-white.css','previews/profile-strategic.html','previews/profile-strategic-evidence.json']) assert.equal(read(file),before(file),file);
});

test('New derived preview has current fingerprints and the Model Risk item without modifying prior previews',()=>{
  const rendered=read('previews/profile-model-risk.html');
  const evidence=JSON.parse(read('previews/profile-model-risk-evidence.json'));
  for(const [path,digest] of Object.entries(evidence.source_sha256)) assert.equal(hash(readFileSync(resolve(root,path))),digest,path);
  assert.equal(hash(rendered),evidence.preview_sha256);
  const records=cfg.content.flatMap(s=>s.content);
  assert.equal(evidence.records,records.length);
  assert.equal(evidence.records,31);
  assert.equal([...rendered.matchAll(/data-source-title=/g)].length,records.length);
  for(const item of records) assert.equal(rendered.split('data-source-title="'+item.title.replaceAll('&','&amp;').replaceAll('"','&quot;')+'"').length-1,1,item.title);
  assert.ok(evidence.local_links);
  assert.match(rendered,/<a class="item-link" href="\/model-risk\/">Explore Model Risk/);
  assert.match(rendered,/id="ai-and-audit"/);
  assert.match(rendered,/noindex,nofollow/);
  assert.doesNotMatch(rendered,/<iframe|<script/);
  assert.equal(rendered.match(/<style>([\s\S]*?)<\/style>/)[1],read('assets/profile-white.css'));
});

test('Packaged artifacts reconstruct the accepted explainer with only explicit path/backlink changes',()=>{
  assert.equal(manifest.source_commit,'6e55b6815b04125eb06f4ff997b643ed90b6c96e');
  assert.match(read('model-risk/local-art.css'),/scale: \.75; filter: saturate\(\.55\)/);
  assert.match(read('model-risk/local-art.css'),/\.local-art-page \.visual-reading-key \{ width: 100%; max-width: none; \}/);
  for(const [file,record] of Object.entries(manifest.files)){
    const bytes=readFileSync(resolve(root,'model-risk',file));
    assert.equal(hash(bytes),record.sha256,file);
    if(!manifest.html_edits[file]) assert.equal(hash(bytes),record.source_sha256,file);
    else {
      let restored=bytes.toString();
      for(const edit of [...manifest.html_edits[file]].reverse()) {
        assert.equal(restored.split(edit.new).length-1,edit.count,file);
        restored=restored.split(edit.new).join(edit.old);
      }
      assert.equal(hash(restored),record.source_sha256,file);
    }
  }
  const dependencies=JSON.parse(read('model-risk/DEPENDENCIES.json'));
  for(const [source,info] of Object.entries(dependencies.files)) assert.equal(hash(readFileSync(resolve(root,'model-risk',source.replace('three/','')))),info.sha256,source);
});

test('Preserved previous main and car keep their resources, content and links',()=>{
  for(const file of ['previous.html','car.html']){
    const html=read('model-risk/'+file);
    for(const [,value] of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
      if(/^(?:data:|https?:|#)/.test(value)) continue;
      const target=value.split('#')[0].split('?')[0];
      assert.ok(existsSync(resolve(root,'model-risk',target)),file+' '+value);
    }
    assert.match(html,/<html lang="en" data-theme="light">/);
    assert.match(html,/class="portfolio-return" href="\.\.\/#ai-and-audit"/);
    assert.equal([...html.matchAll(/<h1\b/g)].length,1);
    assert.doesNotMatch(html,/\/Users\/|127\.0\.0\.1|localhost|<iframe/);
  }
  const main=read('model-risk/previous.html');
  assert.equal(main.split('id="graph-weaknesses"').length-1,1);
  assert.ok(main.indexOf('id="inference-caption"')<main.indexOf('id="graph-weaknesses"'));
  assert.ok(main.indexOf('id="graph-weaknesses"')<main.indexOf('id="model-risk-list"'));
  assert.equal([...main.matchAll(/<details class="model-risk"/g)].length,1); // upkeep remains in context
  assert.equal([...main.matchAll(/<details class="map-risk"/g)].length,9);
  assert.equal([...main.matchAll(/<summary class="illustrated-risk-node"/g)].length,9);
  assert.doesNotMatch(main,/<a class="illustrated-risk-node"|Explore the model risks\.<\/h2>/);
  for(const key of ['build','tampering','reliability','modification','memorization','misalignment','harmful-assistance','software','adversarial']) {
    const item=main.match(new RegExp(`<details class="map-risk" data-risk="model-risk-${key}">([\\s\\S]*?)</details>`));
    assert.ok(item,key);
    assert.match(item[1].split('</summary>')[1],new RegExp(`id="model-risk-${key}"`));
    assert.equal([...item[1].matchAll(/data-model-example=/g)].length,2,key);
  }
  assert.match(main,/id="graph-evidence"/);
  assert.match(main,/id="graph-consequences"/);
  assert.equal([...main.matchAll(/<img class="[^"]*generated-art/g)].length,18);
  const imagePaths=[...main.matchAll(/src="(assets\/generated-v2\/[^\"]+\.webp)"/g)].map(m=>m[1]);
  assert.doesNotMatch(main,/src="assets\/generated-v1\//);
  assert.doesNotMatch(main,/src="Assets\//);
  assert.equal(new Set(imagePaths).size,12);
  for(const file of ['previous.html','car.html']) assert.equal(read('model-risk/'+file).split('href="assets/site-density.css"').length-1,1);
  assert.match(main,/href="visual-first.css"/);
  assert.match(main,/href="local-art.css"/);
  assert.doesNotMatch(main,/\.\.\/\.\.\/three\/|model-risk-visual\/|visual-symbols/);
  for(const kind of ['predictive','llm']) assert.equal([...main.matchAll(new RegExp(`data-model-example="${kind}"`,'g'))].length,9);
  assert.doesNotMatch(main,/model-example-controls|model-example-status|data-example-view|model-examples\.js|example-view-note/);
  assert.doesNotMatch(main,/<[^>]*data-model-example[^>]*\bhidden\b/);
  assert.match(main,/href="model-nuance.css"/);
  assert.match(main,/id="model-risk-adversarial"/);
  assert.match(main,/id="model-sourcing"/);
  assert.match(main,/LLMs are machine-learning models/);
  assert.match(main,/An ordinary classifier is not a scheming agent/);
  assert.doesNotMatch(read('model-risk/car.html'),/model-examples\.js|model-nuance\.css/);
  assert.match(main,/href="car.html#explore"/);
  assert.doesNotMatch(main,/<script[^>]+(?:app|scene)\.js/);
  assert.match(read('model-risk/car.html'),/href="index.html#model-risks"/);
});

test('Preserved V3 retains the accepted composition, embedded art and native reading',()=>{
  const html=read('model-risk/v3.html');
  assert.match(html,/<html lang="en" data-theme="light" data-motion="off">/);
  assert.match(html,/class="trace-figure"/);
  assert.match(html,/id="trace-replay"/);
  assert.match(html,/href="v3.css"/);
  assert.match(html,/src="v3-motion.js"/);
  assert.match(html,/class="portfolio-return" href="\.\.\/#ai-and-audit" data-theme-link/);
  assert.match(html,/href="previous.html"/);
  assert.match(html,/Compare the previous edition/);
  assert.match(html,/href="car.html#explore"/);
  assert.equal([...html.matchAll(/<h1\b/g)].length,1);
  assert.equal([...html.matchAll(/<details class="map-risk"/g)].length,9);
  assert.equal([...html.matchAll(/data-model-example=/g)].length,18);
  assert.equal([...html.matchAll(/data-panel-scenario=/g)].length,4);
  const images=[...html.matchAll(/<img\b[^>]*\bsrc="([^"]+)"/g)].map(m=>m[1]);
  assert.equal(images.length,16);
  assert.equal(new Set(images).size,11);
  const retainedArt=new Set(Object.entries(manifest.files).filter(([p])=>p.startsWith('assets/generated-v2/')).map(([,r])=>r.sha256));
  for(const image of images){
    assert.ok(image.startsWith('data:image/webp;base64,'));
    assert.ok(retainedArt.has(hash(Buffer.from(image.split(',')[1],'base64'))));
  }
  for(const [,value] of html.matchAll(/(?:src|href)="([^"]+)"/g)){
    if(/^(?:data:|https?:|#)/.test(value)) continue;
    assert.ok(existsSync(resolve(root,'model-risk',value.split('#')[0].split('?')[0])),value);
  }
  assert.equal(read('model-risk/previous.html'),execFileSync('git',['show','1b17a7867caf01d9b1f24247a377f96962bfdd3f:model-risk/index.html'],{cwd:root,encoding:'utf8'}));
  assert.match(read('model-risk/v3.css'),/zoom: 0.8/);
  assert.match(read('model-risk/v3-motion.js'),/animation.cancel\(\)/);
  assert.doesNotMatch(html,/loading="lazy"|Local V3 study|Under the hood · V3|\/Users\/|localhost|\.\.\/\.\.\/three\/|<iframe/);
});

test('V4 main has reviewed introduction, coherent references and no retired trace row',()=>{
  const html=read('model-risk/index.html');
  assert.match(html,/<html lang="en" data-theme="light" data-motion="off">/);
  assert.match(html,/href="v4.css"/);
  assert.match(html,/src="v4-motion.js"/);
  assert.match(html,/class="portfolio-return" href="\.\.\/#ai-and-audit" data-theme-link/);
  assert.doesNotMatch(html,/class="car-outro|Another way to see it|Put it in perspective|Compare the (?:V3|previous) edition/);
  const footer=html.slice(html.indexOf('<footer'));
  assert.equal([...footer.matchAll(/Back to portfolio/g)].length,1);
  assert.match(footer,/class="portfolio-return" href="\.\.\/#ai-and-audit" data-theme-link/);
  assert.match(footer,/href="#main">Back to top/);
  assert.match(html,/href="car.html#explore"/);
  assert.equal([...html.matchAll(/<h1\b/g)].length,1);
  assert.equal([...html.matchAll(/<details class="map-risk"/g)].length,9);
  assert.equal([...html.matchAll(/data-model-example=/g)].length,18);
  assert.equal([...html.matchAll(/data-panel-scenario=/g)].length,4);
  assert.ok(html.indexOf('id="model-risk-definition"')<html.indexOf('class="chapter-map'));
  assert.match(html,/LLMs are machine-learning models too/);
  assert.match(html,/ordinary errors or bias can occur during intended use without one/);
  assert.match(html,/Its executable and supply-chain risks are distinct from learned behaviour/);
  assert.match(html,/current model and its use with the tested configuration/);
  assert.match(html,/stale evaluations may no longer establish it/);
  assert.deepEqual([...html.matchAll(/class="risk-number"[^>]*>([^<]+)/g)].map(m=>m[1]),Array.from({length:9},(_,i)=>'A.'+(i+1)));
  assert.deepEqual([...html.matchAll(/class="graph-index"[^>]*>([^<]+)/g)].map(m=>m[1]),['B.1','B.2']);
  assert.deepEqual([...html.matchAll(/<p class="eyebrow">Example ([^<]+)/g)].map(m=>m[1]),['C.1','C.2','C.3','C.4']);
  assert.match(html,/href="#use-context"><span>C<\/span>/);
  assert.doesNotMatch(html,/Trace an answer|id="trace-replay"|id="trace-status"|class="trace-bottom"|Local V4 study|Under the hood · V4|\/Users\/|localhost|\.\.\/\.\.\/three\/|<iframe/);
  const art=new Set(Object.entries(manifest.files).filter(([p])=>p.startsWith('assets/sketch-v4/')).map(([,r])=>r.sha256));
  assert.equal(art.size,12);
  const images=[...html.matchAll(/<img\b[^>]*\bsrc="([^"]+)"/g)].map(m=>m[1]);
  assert.equal(images.length,18);
  for(const image of images){
    assert.ok(image.startsWith('data:image/svg+xml;base64,'));
    assert.ok(art.has(hash(Buffer.from(image.split(',')[1],'base64'))));
  }
  for(const [,value] of html.matchAll(/(?:src|href)="([^"]+)"/g)){
    if(/^(?:data:|https?:|#)/.test(value)) continue;
    assert.ok(existsSync(resolve(root,'model-risk',value.split('#')[0].split('?')[0])),value);
  }
  const theme=read('model-risk/v4.css').split("/* V4's authored layer.")[1];
  assert.match(theme,/--canvas: #ffffff/);
  assert.match(theme,/--canvas: #111a23/);
  assert.match(theme,/--blue: #21658c/);
  assert.match(theme,/--blue: #87c8ed/);
  assert.doesNotMatch(theme,/#f5f2ea|#242725|#315c79/);
  assert.match(html,/name="theme-color" content="#ffffff"/);
  assert.match(read('model-risk/v4.css'),/\.definition-copy \{ max-width: 76ch; \}/);
  assert.doesNotMatch(read('model-risk/v4.css'),/\.definition \{ display: grid/);
  assert.match(read('model-risk/v4.css'),/\.risk-chapter > \.section-top \{ display: block; \}/);
  assert.doesNotMatch(read('model-risk/v4-motion.js'),/trace-replay|trace-status|playTrace/);
  assert.equal(read('model-risk/v3.html'),execFileSync('git',['show','20d6d7e32b159c443cedddaca0b7658165f1f1e0:model-risk/index.html'],{cwd:root,encoding:'utf8'}));
});
