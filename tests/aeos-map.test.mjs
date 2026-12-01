import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, existsSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {resolve, dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {withoutProductPresentation} from './product-presentation-helpers.mjs';
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const read = p => withoutProductPresentation(readFileSync(resolve(root,p),'utf8'));
const baseline = '466b236ca21baee486a649595717177a76d0204d';
const before = p => execFileSync('git',['show',baseline+':'+p],{cwd:root,encoding:'utf8'});
const folder = 'aeos/v2/';
const page = read(folder+'document-map.html');
const model = JSON.parse(read(folder+'document-map.json'));
const decode = s => s.replaceAll('&amp;','&').replaceAll('&#x27;',"'").replaceAll('&quot;','"');
const key = e => `${e.source}|${e.label}|${e.target}`;
const pairs = (text,prefix) => [...text.matchAll(new RegExp(`data-${prefix}-from="([^"]+)" data-${prefix}-to="([^"]+)" data-${prefix}-label="([^"]+)"`,'g'))].map(([,source,target,label])=>({source,target,label:decode(label)}));
function checkGeometry(edges) {
  const boundary = ([x,y],n) => x>=n.x-.01 && x<=n.x+n.width+.01 && y>=n.y-.01 && y<=n.y+n.height+.01 && [Math.abs(x-n.x),Math.abs(x-n.x-n.width),Math.abs(y-n.y),Math.abs(y-n.y-n.height)].some(d=>d<.01);
  for(const e of edges) {
    assert.ok(boundary(e.points[0],model.nodes[e.source]),key(e)+' start');
    assert.ok(boundary(e.points.at(-1),model.nodes[e.target]),key(e)+' end');
    for(let i=1;i<e.points.length;i++) {
      const [a,b]=[e.points[i-1],e.points[i]];
      assert.ok(a[0]===b[0] || a[1]===b[1]);
      for(const [id,n] of Object.entries(model.nodes)) {
        const vertical=a[0]===b[0] && a[0]>n.x+.01 && a[0]<n.x+n.width-.01 && Math.min(Math.max(a[1],b[1]),n.y+n.height)-Math.max(Math.min(a[1],b[1]),n.y)>.01;
        const horizontal=a[1]===b[1] && a[1]>n.y+.01 && a[1]<n.y+n.height-.01 && Math.min(Math.max(a[0],b[0]),n.x+n.width)-Math.max(Math.min(a[0],b[0]),n.x)>.01;
        assert.ok(!vertical&&!horizontal,key(e)+': crosses '+id);
      }
    }
  }
}

test('Dedicated map and retained reference preserve the exact accepted identities and labelled relationships',()=>{
  const expected=pairs(before(folder+'reference.html'),'overview').map(key).sort();
  assert.equal(Object.keys(model.nodes).length,14);
  assert.equal(model.edges.length,20);
  assert.deepEqual(model.edges.map(key).sort(),expected);
  assert.deepEqual(pairs(page,'overview').map(key).sort(),expected);
  assert.deepEqual(pairs(read(folder+'reference.html'),'edge').map(key).sort(),expected);
  for(const [id,n] of Object.entries(model.nodes)) {
    assert.ok(page.includes(`data-overview-node="${id}" href="${n.href}"`));
    assert.ok(read(folder+'reference.html').includes(`id="overview-${id}" href="document-map.html#overview-${id}"`));
  }
});

test('Every actual connector meets source/target boundaries and avoids every card interior',()=>{
  const routes=[...page.matchAll(/<div class="overview-edge[^"]*" data-overview-from="([^"]+)" data-overview-to="([^"]+)"[^>]*>([\s\S]*?)<\/div>/g)];
  assert.equal(routes.length,20);
  for(const [,source,target,body] of routes) {
    const e=model.edges.find(e=>e.source===source&&e.target===target);
    const parts=[...body.matchAll(/--x:([\d.-]+)px;--y:([\d.-]+)px;--length:([\d.-]+)px;--angle:([\d.-]+)deg/g)];
    assert.equal(parts.length,e.points.length-1);
    parts.forEach((s,i)=>{
      const [x,y,length,angle]=s.slice(1).map(Number), rad=angle*Math.PI/180;
      assert.ok(Math.abs(x-e.points[i][0])<.01&&Math.abs(y-e.points[i][1])<.01);
      assert.ok(Math.abs(x+length*Math.cos(rad)-e.points[i+1][0])<.01&&Math.abs(y+length*Math.sin(rad)-e.points[i+1][1])<.01);
    });
  }
  checkGeometry(model.edges);
});

test('Geometry check rejects the observed 17px endpoint-inside-card failure',()=>{
  const broken=structuredClone(model.edges);
  broken.find(e=>e.source==='ewp'&&e.target==='wp').points.at(-1)[1]+=17;
  assert.throws(()=>checkGeometry(broken),/end/);
});

test('Overview has a final primary reference CTA and compact four-part illustrative flow',()=>{
  const index=read(folder+'index.html');
  const section=index.match(/    <!-- Prominent reference entry:[\s\S]*?<\/section>/)[0];
  assert.match(section,/id="full-reference"/);
  assert.match(section,/class="button primary" href="reference.html">Read the full reference/);
  assert.match(section,/href="document-map.html"/);
  assert.equal([...section.matchAll(/<li>/g)].length,4);
  assert.match(read(folder+'reference-navigation.css'),/\.reference-journey \{ display: block; text-align: left; \}/);
  assert.ok(index.indexOf(section)>index.indexOf('id="details"'));
  const old=before(folder+'index.html');
  const restore=index.replace('  <link rel="stylesheet" href="reference-navigation.css">\n','').replace(section,old.match(/    <section class="closing wrap">.*?<\/section>/)[0]);
  assert.equal(restore,old);
});

test('Reference only replaces its large map; all original record bodies/startup/other diagrams stay byte-identical',()=>{
  const ref=read(folder+'reference.html'),old=before(folder+'reference.html');
  const previous=old.match(/        <section class="doc-overview"[\s\S]*?        <\/section>/)[0];
  const restore=ref.replace('  <link rel="stylesheet" href="reference-navigation.css">\n','').replace(/        <!-- Full picture moved[\s\S]*?        <\/section>/,previous);
  assert.equal(restore,old);
  assert.doesNotMatch(ref,/class="overview-canvas"/);
  assert.match(ref,/id="document-overview"/);
});

test('Three-page navigation has valid local resources/fragments, unique IDs and one H1 per page',()=>{
  for(const name of ['index.html','reference.html','document-map.html']) {
    const html=read(folder+name),ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
    assert.equal(ids.length,new Set(ids).size,name);
    assert.equal([...html.matchAll(/<h1\b/g)].length,1,name);
    for(const [,value] of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
      if(/^https?:/.test(value))continue;
      const [path,id]=value.split('#'),target=resolve(root,folder,path||name);
      assert.ok(existsSync(target),value);
      if(id)assert.ok(readFileSync(target,'utf8').includes(`id="${id}"`),value);
    }
  }
  assert.equal(read(folder+'theme.js').replace("'reference.html', 'document-map.html'","'reference.html'"),before(folder+'theme.js'));
  assert.match(read(folder+'theme.js'),/document-map\.html/);
  assert.doesNotMatch(page,/<iframe|<img|fetch\(|localStorage|https?:\/\//);
  assert.match(page,/<details class="map-relationships"/);
});

test('Generated output is reproducible and palette/type/existing application controllers are frozen',()=>{
  execFileSync('python3',['scripts/build-aeos-document-map.py','--check'],{cwd:root});
  for(const p of ['styles.css','theme.css','typography.css','script.js','reference-script.js','document-flow.js','document-overview.css','document-flow.css','document-trees.css','startup-flow.css'])assert.equal(read(folder+p),before(folder+p),p);
});
