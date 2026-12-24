'use strict';
// Run with Node.js. Check every linked destination and diagram, independently
// of the browser and of the mathematical proofs in the referenced papers.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync('index.html','utf8');
const button={};
const sandbox=vm.createContext({assert,console,URLSearchParams,location:{hash:''},el:{},norm:s=>s.toLowerCase(),$:()=>button,copyLink(){},icon:()=>''});
for(const [,file] of html.matchAll(/<script defer src="(.+?)\?/g)){
  if(file!=='app.js')vm.runInContext(fs.readFileSync(file,'utf8'),sandbox,{filename:file});
}
vm.runInContext(`
assert.equal(Object.keys(FRAGMENTS).length,13);
assert.equal(figEdges.length,18);
assert.deepEqual(Object.keys(figPositions).sort(),Object.keys(FRAGMENTS).sort());
const crown=treeMarkup('qubit');
const leaves=familyBoughs.flatMap(b=>b.keys);
assert.deepEqual(leaves.slice().sort(),[...circuitFamilies.keys()].sort());
assert.equal(crown.split('class="ct-leaf"').length-1,circuitFamilies.size);
for(const id of leaves){
  const url=familyResultsURL(id,'tree');
  assert(crown.includes('href="'+url+'"'),id);
  location.hash=url;
  familyLanding(id);
  assert(el.innerHTML.includes('href="#families/tree/'+id+'"'),id);
  assert(el.innerHTML.includes('← Family tree'));
}
assert(graphSearchResults('Selinger','tree').includes('href="#families/tree/qubit"'));
assert(graphSearchResults('qutrit','tree').includes('href="'+familyResultsURL('qutrit','tree')+'"'));
location.hash='';
console.log(leaves.length,'unique families on',familyBoughs.length,'branches with working result links and return paths');
// Each default scene shows one documented relation, with return links from
// both result tables. Verify both scoped and unscoped browsing.
const paths=new Set(Object.values(allFamilyViews).flatMap(v=>v.edges.map(e=>e.a+'-'+e.b)));
assert.deepEqual(new Set(familyConnections.map(e=>e.id)),paths);
assert.equal(paths.size,familyConnections.length);
assert.equal(familyConnections[0].id,'qubit-ct');
for(const focus of [undefined,...circuitFamilies.keys()]){
  const choices=connectionSet(focus);
  assert(choices.length);
  for(const edge of choices){
    location.hash=connectionURL(focus,edge);
    const markup=connectionDrawing(edge,focus);
    assert.equal(markup.split('class="fc-family"').length-1,2);
    assert(!/NaN|undefined|<script/.test(markup));
    for(const id of [edge.a,edge.b]){
      const url=familyResultsURL(id,'connection')+'&pair='+edge.id+(focus?'&focus='+focus:'');
      assert(markup.includes('href="'+url+'"'),url);
      location.hash=url;
      familyLanding(id);
      assert(el.innerHTML.includes('href="'+connectionURL(focus,edge)+'"'),url);
    }
  }
}
location.hash='#families/all';
familyPage('all');
assert(el.innerHTML.includes('fc-diagram')&&!el.innerHTML.includes('fm-board'));
assert(el.innerHTML.includes('#families/all?view=full'));
assert(graphSearchResults('Selinger','all','full').includes('#families/all/qubit?view=full'));
for(const id of circuitFamilies.keys()){
  location.hash=familyResultsURL(id,'all','full');
  familyLanding(id);
  assert(el.innerHTML.includes('href="#families/all/'+id+'?view=full"'),id);
}
location.hash='';
console.log(paths.size,'distinct family connections with two-way navigation checked');
const visited=new Set(),routes=new Set();
let total=0;
for(const [chapter,view] of Object.entries(allFamilyViews)){
  const keys=Object.keys(view.positions),[rx,ry]=view.box||[108,40];
  const links=new Set();
  const linked=new Set([keys[0]]);
  for(const [key,[x,y]] of Object.entries(view.positions)){
    assert(familyNodes.has(key),key);
    assert(x>rx&&x<(view.width||1120)-rx&&y>ry&&y<view.height-ry,key);
    visited.add(key);
    for(const [other,[x2,y2]] of Object.entries(view.positions))
      if(key!==other)assert(Math.abs(x2-x)>=2*rx||Math.abs(y2-y)>=2*ry,key+' overlaps '+other);
  }
  for(const e of view.edges){
    assert(keys.includes(e.a)&&keys.includes(e.b)&&e.a!==e.b,chapter+': '+e.a+' / '+e.b);
    const pair=[e.a,e.b].sort().join(' ');
    assert(!links.has(pair),pair);
    links.add(pair);total++;
    assert(graphRelation[e.type]&&e.why);
    const pts=graphPorts(view,e);
    for(let i=1;i<pts.length;i++){
      const [x,y]=pts[i-1],[u,v]=pts[i];
      for(const [k,[a,b]] of Object.entries(view.positions)){
        if(k===e.a||k===e.b)continue;
        for(let t=0;t<=100;t++){
          assert(Math.abs(x+(u-x)*t/100-a)>rx+1||Math.abs(y+(v-y)*t/100-b)>ry+1,chapter+' '+pair+' crosses '+k);
        }
      }
    }
  }
  for(let i=0;i<keys.length;i++)for(const {a,b} of view.edges){
    if(linked.has(a))linked.add(b);
    if(linked.has(b))linked.add(a);
  }
  assert.equal(linked.size,keys.length,chapter+' disconnected '+keys.filter(k=>!linked.has(k)));
  const drawing=chapter==="all"?mapDrawing(view):graphDrawing(view,''),list=graphList(view,chapter);
  assert(!/NaN|undefined|<script/.test(drawing+list));
  for(const key of keys){
    assert(circuitFamilies.has(key),key);
    const href=familyResultsURL(key,chapter);
    assert(drawing.includes('href="'+href+'"')&&list.includes('href="'+familyResultsURL(key,chapter,'list')+'"'),key);
    assert.equal(drawing.split('href="'+href+'"').length,2,key);
  }
}
const every=mapOfFamilies,allKeys=Object.keys(every.positions);
assert.deepEqual(allKeys.sort(),[...circuitFamilies.keys()].sort());
const covered=new Set(),coveredCatalogue=new Set();
for(const [id,g] of circuitFamilies){
  familyLanding(id);
  for(const s of catalogueEntries)if(el.innerHTML.includes('href="'+s.href+'"'))coveredCatalogue.add(s.id);
  assert(!/NaN|undefined|<script/.test(el.innerHTML),id);
  for(const key of [...g.items,...g.notes]){
    const f=familyNodes.get(key);
    const href=f?.href||familyEntry(g,key).href;
    assert(el.innerHTML.includes('href="'+href+'"'),id+' missing '+key+' '+href);
    covered.add(key);
    if(f)routes.add(href);
  }
  assert.equal(new Set(g.items).size,g.items.length);
}
for(const k of familyNodes.keys())assert(covered.has(k),k);
for(const s of catalogueEntries)assert(coveredCatalogue.has(s.id),'Missing presentation '+s.id);
console.log(coveredCatalogue.size,'catalogue presentations have family pages');
for(const id of ['qubit','qutrit','real','ct','cnot','cqc','exactqc','cvgaussian','cvpassiveminimal','ancillak','channelk'])
  assert(circuitFamilies.get(id).items.length>1,id);
assert.notEqual(familyKey('cs'),familyKey('bscs'));
assert.notEqual(familyKey('gaussian'),familyKey('cvgaussian'));
assert.notEqual(familyKey('exactqc'),familyKey('projectiveqc'));
assert.equal(new Set(allKeys.map(k=>familyResultsURL(k))).size,allKeys.length);
// Each endpoint on the full map must remain distinguishable from its neighbours.
const ports=[];
for(const e of every.edges){
  const pts=graphPorts(every,e);
  for(const [x,y] of [pts[0],pts.at(-1)]){
    for(const [a,b,id] of ports)assert(Math.hypot(a-x,b-y)>=8,'Crowded endpoints: '+id+' / '+e.a+'-'+e.b);
    ports.push([x,y,e.a+'-'+e.b]);
  }
}
const aliases={ch:'realch',feng:'mixedtoffoli',minimal:'exactqc',projective:'projectiveqc',ancilla:'ancillak',iso:'isometries',discard:'channelk',control:'cqc',poly:'polycontrol'};
for(const m of LANDSCAPE)assert(allKeys.includes(familyKey(aliases[m.id]||m.id)),m.id);
for(const [id] of problems)assert(allKeys.includes(id==='independence'?'rev':id),id);
for(const chapter of Object.values(familyViews)){
  for(const e of chapter.edges)assert(every.records.some(r=>r.type===e.type&&
    ((e.a===r.a&&e.b===r.b)||(e.type==='comparison'&&e.a===r.b&&e.b===r.a))),e.a+' / '+e.b);
}
console.log('Full map:',allKeys.length,'nodes,',every.edges.length,'distinct connections');
assert.deepEqual([...circuitFamilies.keys()].filter(k=>!visited.has(k)),[]);
for(const t of theories)assert(routes.has(theoryURL(t)),t.id);
for(const s of SETS)assert(routes.has('#set/'+s.id),s.id);
for(const href of routes){
  const [page,id,w]=href.slice(1).split('/');
  assert(({set:SETS.some(s=>s.id===id),theory:theoryById(id),fragment:Object.hasOwn(FRAGMENTS,id)||Object.hasOwn(mapOfFamilies.subfamilies,id),
    map:LANDSCAPE.some(m=>m.id===id)&&mapChoices.includes(+w),papers:paperKey(id)})[page],href);
}
console.log(visited.size,'families,',routes.size,'result destinations,',total,'connections across',Object.keys(allFamilyViews).length,'views');
`,sandbox);
