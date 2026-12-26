'use strict';
// Run with Node.js. Check every linked destination and diagram, independently
// of the browser and of the mathematical proofs in the referenced papers.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync('index.html','utf8');
const button={querySelectorAll:()=>[]};
const sandbox=vm.createContext({assert,console,URLSearchParams,
  ext:(url,label)=>'<a href="'+url+'">'+label+'</a>',
  location:{hash:''},el:{},norm:s=>s.toLowerCase(),
  source:s=>s.paper,ruleHref:(s,r)=>'#rule/'+s.id+'/'+encodeURIComponent(r[0]),toggleRules:()=>{},$:()=>button,icon:()=>''});
for(const [,file] of html.matchAll(/<script defer src="(.+?)\?/g)){
  if(file!=='app.js')vm.runInContext(fs.readFileSync(file,'utf8'),sandbox,{filename:file});
}
vm.runInContext(`
assert.equal(Object.keys(FRAGMENTS).length,13);
assert.equal(figEdges.length,18);
for(const id of ['rev','fullreal','imaginary','gaussian','superg']){
  assert.equal(familySubtitle(id),'Bian, Li et al.',id);
}
for(const id of [...Object.keys(FRAGMENTS),...Object.keys(mapOfFamilies.subfamilies)]){
  familyDetail(id);
  assert.doesNotMatch(el.innerHTML,/Direct inclusions|<h2>Connections|Compare the two minima|Phase-affine result/,id);
  if(id==='cxt')assert(el.innerHTML.includes('Makary · Theorem 1.1'));
  if(FRAGMENTS[id]?.group)assert(el.innerHTML.includes('Matrix generators'),id);
}
assert.deepEqual(Object.keys(figPositions).sort(),Object.keys(FRAGMENTS).sort());

// The repaired three-qubit proof uses CCZ and a negatively controlled K.
assert.equal(familySubtitle('integral'),'Amy · Bian, Li et al.');
familyLanding('integral');
const integralRows=el.innerHTML.split('<tbody>')[1].split('</tbody>')[0].split('<tr>').slice(1);
assert.equal(integralRows.length,2);
assert(integralRows[0].includes('W(E₈)'));
assert(integralRows[0].includes('Theorem 4.1')&&integralRows[0].includes('2407.11152#page=7'));
assert(!integralRows[0].includes('data-proof-id="integral"')&&!integralRows[0].includes('r_K'));
assert(integralRows[1].includes('CCZ, NK')&&integralRows[1].includes('O₈(ℤ[1/2])'));
assert(integralRows[1].includes('r_K')&&integralRows[1].includes('data-proof-id="integral"'));
assert.equal(el.innerHTML.split('data-proof-id="integral"').length,2);
assert.match(integralRows[0],/Σ_D.*\\(33\\)/);
assert.match(integralRows[1],/\\(97\\).*\\(100\\).*r_K/);
assert.match(integralRows[1],/wires 1 and 2 when wire 0 is 0/);
for(const [id,expect] of Object.entries({
  rigv:/incomplete for these matrices/,cnot:/ω₈, X, T, CX/,qutrit:/corrected Euler scalar in \\(E\\) is ω₁₂/,
  cvvacuum:/19 equations/,cvzwlifting:/threshold may depend on n/,
  aqcclean:/\\(ca\\) of unbounded width/,bscs:/iK = ω₈H/,affine:/degree 3 for primes p ≥ 5/
})){
  familyLanding(id);
  assert.match(el.innerHTML,expect,id);
}
for(const id of ['fullreal','superg','imaginary','gaussian']){
  familyLanding(id);
  assert(!el.innerHTML.includes('pv-none'),id);
}
const crown=gateTree.markup('qubit');
const leaves=[...circuitFamilies.keys()];
assert.equal(crown.split('data-key="').length-1,leaves.length);
assert(crown.includes('id="fg-find"')&&crown.includes('class="ct-stage"'));
// Both responsive drawings must contain the entire tree, even on old chapter links.
const shown='affine0 rev real cnot tofhad qubit realch cs ct integral fullreal imaginary gaussian superg bscs'.split(' ').sort();
const relations=[
  'affine0-cnot','affine0-rev','affine0-real','rev-integral','real-tofhad','real-qubit','real-realch',
  'integral-tofhad','integral-imaginary','integral-gaussian','cnot-ct','imaginary-ct',
  'gaussian-bscs','gaussian-superg','tofhad-superg','tofhad-fullreal','qubit-superg',
  'realch-fullreal','superg-cs','bscs-cs','cs-ct','fullreal-ct'
].sort();
const proofs=['affine0-cnot','bscs-cs','integral-tofhad'];
for(const id of shown)assert(circuitFamilies.has(id),id);
for(const mode of ['gates','widths']){
  const tree=gateTree.markup(null,new URLSearchParams({mode}));
  assert(!/data-page=|data-plate=|Choose a tree|Real gates|Complex phases|undefined|NaN/.test(tree));
  assert(tree.includes('A selection of circuit families and their gate-set inclusions.'));
  const graphLinks=tree.matchAll(new RegExp('<a [^>]*href="#families/all"[^>]*>(.*?)</a>','gs'));
  assert([...graphLinks].some(m=>m[1].includes('Explore all families')));
  const drawings=markup=>markup.split('class="plate"').slice(1).map(view=>view.split('</svg>')[0]);
  const views=drawings(tree);
  assert.equal(views.length,2);
  for(const svg of views){
    const nodes=svg.split('data-node="').slice(1).map(s=>s.split('"')[0]);
    const edges=svg.split('data-arrow="').slice(1).map(s=>s.split('"')[0]);
    assert.deepEqual(nodes.sort(),shown);
    assert.deepEqual(edges.sort(),relations);
    const gold=[...svg.matchAll(/<g [^>]*class="edge proof"[^>]*>/g)].map(m=>m[0].split('data-arrow="')[1].split('"')[0]);
    assert.deepEqual(gold.sort(),mode==='widths'?proofs:[]);
    assert(svg.includes(mode==='widths'?'>1–2 qubits</text>':'>⟨H, T, CZ⟩</text>'));
  }
  for(const plate of ['overview','real','phase']){
    const legacy=gateTree.markup(null,new URLSearchParams({plate,mode}));
    assert.deepEqual(drawings(legacy),views,plate+' bookmark changed the tree');
  }
}
assert(gateTree.markup('gaussian').includes('data-focus="gaussian"'));
assert(gateTree.markup(null,new URLSearchParams('plate=real&branch=fullreal')).includes('data-focus="fullreal"'));
assert(gateTree.markup('qutrit').includes('<details open>'));
assert(!gateTree.markup(null,new URLSearchParams('plate=__proto__&branch=%3Cimg%3E')).includes('<img>'));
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
console.log(shown.length,'tree families,',relations.length,'visible gate extensions and',leaves.length,'family result and return links passed');
// Every graph and list exposes the same direct links, including deep links.
const diagrams=['all','fragments','finite','qudits','angles','control','cv'];
assert.deepEqual([...diagrams,'across'].sort(),Object.keys(allFamilyViews).sort());
function checkDiagramLinks(id){
  const markup=el.innerHTML;
  assert(!markup.includes('More diagrams')&&!markup.includes('fc-chapters'),location.hash);
  assert(!markup.includes('href="#theories"')&&markup.includes('href="#map"'),location.hash);
  const row=markup.split('aria-label="Family diagrams">')[1].split('</div>')[0];
  const links=[...row.matchAll(new RegExp('<a href="#families/([a-z]+)"([^>]*)>','g'))];
  assert.deepEqual(links.map(m=>m[1]),['forest',...diagrams],location.hash);
  assert.deepEqual(links.filter(m=>m[2].includes('aria-current="page"')).map(m=>m[1]),id==='across'?[]:[id],location.hash);
}
for(const id of Object.keys(allFamilyViews)){
  for(const mode of id==='fragments'?['','list','groups']:['','list']){
    location.hash=graphLink(id,mode);
    familyPage(id);
    checkDiagramLinks(id);
    if(id==='across'){
      assert(el.innerHTML.includes('<h2>'+esc(allFamilyViews.across.headline)+'</h2>'),location.hash);
      assert(el.innerHTML.includes(mode==='list'?'class="fg-list"':'class="fg-board'),location.hash);
    }
    if(id==='all'&&!mode)assert(el.innerHTML.includes('>Highlight a topic</summary>'));
  }
}
// Opening Graph, including through an old pair bookmark, skips the single-edge view.
assert(crown.includes('href="#families/all"'));
for(const [hash,topic,focus] of [
  ['#families'],['#families/all','all'],['#families/all?view=full','all'],
  ['#families/all?pair=qubit-ct','all'],['#families/all/qubit?pair=qubit-ct','all','qubit']
]){
  location.hash=hash;
  familyPage(topic,focus);
  checkDiagramLinks('all');
  const markup=el.innerHTML;
  assert(markup.includes('fm-board')&&markup.includes('href="#families/forest"'),hash);
  assert(!/fc-diagram|One connection at a time|>Connections<|Next connection|[?&]pair=/.test(markup),hash);
  assert.equal(markup.split('class="fg-node fm-node"').length-1,circuitFamilies.size);
  assert.equal(markup.split('data-edge="').length-1,mapOfFamilies.edges.length);
  assert(markup.includes('data-rel="quotient"')&&markup.includes('>Quotient</button>'));
  assert(markup.includes('href="#families?view=list"')&&markup.includes('href="#families/fragments"'));
}
location.hash='#families?view=list';
familyPage();
assert(el.innerHTML.includes('fg-list')&&!el.innerHTML.includes('fm-board'));
location.hash='#families/finite';
familyPage('finite');
assert(el.innerHTML.includes('href="#families/all"')&&!el.innerHTML.includes('>Connections<'));
assert(graphSearchResults('Selinger','all','full').includes('#families/all/qubit?view=full'));
for(const id of circuitFamilies.keys()){
  location.hash=familyResultsURL(id,'all','full');
  familyLanding(id);
  assert(el.innerHTML.includes('href="#families/all/'+id+'?view=full"'),id);
  location.hash=familyResultsURL(id,'connection')+'&pair=qubit-ct';
  familyLanding(id);
  assert(el.innerHTML.includes('href="#families/all/'+id+'">← Full graph</a>'),id);
}
location.hash='';
console.log('Full graph entry, legacy bookmarks, list, topic diagrams and return links passed');
const visited=new Set(),routes=new Set(),shared=new Map();
const pairKey=(a,b)=>[a,b].sort().join(' ');
const scopes={'cnot-ct':'k = 3','exactqc-polycontrol':'d = 2'};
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
    const pair=pairKey(e.a,e.b);
    assert(!links.has(pair),pair);
    links.add(pair);total++;
    assert(graphRelation[e.type]&&e.why);
    const signature=e.type==='comparison'?e.type:[e.a,e.type,e.b].join(' ');
    if(shared.has(pair))assert.equal(signature,shared.get(pair),chapter+' disagrees on '+pair);
    shared.set(pair,signature);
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
  for(const [i,e] of view.edges.entries()){
    const id=e.a+'-'+e.b;
    const segments=drawing.split('data-edge="'+i+'"').slice(1);
    assert.equal(segments.length,chapter==='all'?1:2,chapter+' drawing '+id);
    for(const segment of segments){
      const line=segment.split('</g>')[0];
      const marker=line.match(/marker-end="url[(]#([^)]+)[)]"/);
      assert.equal(!!marker,e.type!=='comparison',chapter+' arrowhead '+id);
      if(marker){
        assert(marker[1].startsWith('fg-tip-'+e.type),chapter+' wrong marker '+id);
        assert(drawing.includes('<marker id="'+marker[1]+'"'),chapter+' missing '+marker[1]);
      }
      // A level or dimension shown only on hover gets lost in a screenshot.
      if(scopes[id])assert(line.includes('>'+scopes[id]+'</text>'),chapter+' drawing '+id);
    }
    if(scopes[id]){
      assert.equal(e.scope,scopes[id],chapter+' '+id);
      const items=list.split('<li>').slice(1).map(s=>s.split('</li>')[0]).filter(s=>
        s.includes(esc(familyName(e.a)))&&s.includes(esc(familyName(e.b))));
      assert.equal(items.length,2,chapter+' '+id);
      for(const row of items)assert(row.includes(e.scope),chapter+' list '+id);
    }
  }
  if(links.has(pairKey('cvvacuum','cvgaussian'))){
    for(const mode of ['','list']){
      location.hash=graphLink(chapter,mode);
      familyPage(chapter);
      const note=el.innerHTML.split('<details class="source-notes"').slice(1)
        .map(s=>s.split('</details>')[0]).find(s=>s.includes(esc(opticalPhaseNote.label)));
      assert(note&&note.includes(esc(opticalPhaseNote.basis)),chapter+' '+mode+' optical phase correction');
      assert(!note.split('>')[0].includes('open'),chapter+' '+mode+' expanded correction');
      for(const [url] of opticalPhaseNote.links)assert(note.includes(url),url);
    }
    location.hash='';
  }
  for(const key of keys){
    assert(circuitFamilies.has(key),key);
    const href=familyResultsURL(key,chapter);
    assert(drawing.includes('href="'+href+'"')&&list.includes('href="'+familyResultsURL(key,chapter,'list')+'"'),key);
    assert.equal(drawing.split('href="'+href+'"').length,2,key);
  }
}
const every=mapOfFamilies,allKeys=Object.keys(every.positions);
assert.deepEqual(allKeys.sort(),[...circuitFamilies.keys()].sort());
assert.equal(allKeys.length,48);
assert.equal(every.edges.length,62);
assert.equal(shared.size,68);
assert.equal(total,147);
for(const [type,count] of Object.entries({inclusion:31,translation:9,quotient:1,comparison:21}))
  assert.equal(every.edges.filter(e=>e.type===type).length,count,type);
for(const [id,name] of Object.entries({ct:'Clifford+T',bscs:'Clifford+CS (ωH)',cs:'Clifford+CS+ω',
  cxr:'CNOT+Rₖ',tofhad:'Toffoli+H',cnotcat:'CNOT+ancillas',tofcat:'Toffoli+ancillas'}))
  assert.equal(familyName(id),name,id);

// Cross-check the 45 visible Forest branches. The overview keeps five edges
// implicit and folds three phase or photon transitions into single nodes.
const graphPairs=new Map(every.edges.map(e=>[pairKey(e.a,e.b),e]));
// These encode the complete register in a single photon, not one photon per wire.
for(const [id,modes] of [['exactqc','2ⁿ'],['polycontrol','dⁿ']]){
  const optical=graphPairs.get(pairKey(id,'cvpassiveminimal'));
  assert.deepEqual([optical.a,optical.type,optical.b],[id,'translation','cvpassiveminimal']);
  assert(optical.why.includes(modes),id+' optical mode count');
}
const gray=graphPairs.get(pairKey('polycontrol','cvpassiveminimal')).why;
assert.match(gray,/Gray/);
assert.match(gray,/Figure 10|Fig[.] 10|Appendix K/);
const omitted=new Set(['affine0-cnot','affine0-rev','affine0-real','exactqc-isometries','cvpassiveminimal-cvpaths']);
const narrow={'lafont-cnotcat':/linear|Lafont/i,'lafont-rev':/linear|Lafont/i,'affquadratic-prime':/quadratic|degree ≤ 2/i};
function checkBranch(from,to,type){
  const a=familyKey(from),b=familyKey(to),id=from+'-'+to;
  if(a===b||omitted.has(id))return;
  const e=graphPairs.get(pairKey(a,b));
  assert(e,'Missing Forest connection '+id);
  if(narrow[id]){
    // An inclusion for one presentation cannot be applied to the whole family.
    assert.equal(e.type,'comparison',id);
    assert.match(e.why,narrow[id],id);
  }else assert.deepEqual([e.a,e.type,e.b],[a,type,b],id);
}
for(const id of relations)checkBranch(...id.split('-'),'inclusion');
for(const tree of [classicalTree,anglesTree,quditTree,opticsTree]){
  for(const edge of tree.edges)checkBranch(tree.nodes[edge.from].family,tree.nodes[edge.to].family,
    {extension:'inclusion',encoding:'translation',quotient:'quotient'}[edge.type]);
}
const covered=new Set(),coveredCatalogue=new Set();
for(const [id,g] of circuitFamilies){
  familyLanding(id);
  assert(!el.innerHTML.includes('href="#contrast'),id);
  assert(!el.innerHTML.includes('href="#compare'),id);
  const claims=el.innerHTML.split('id="fr-rules"')[0];
  for(const s of catalogueEntries)if(claims.includes('href="'+s.href+'"'))coveredCatalogue.add(s.id);
  assert.doesNotMatch(el.innerHTML,/NaN|undefined|<script|Related results|<summary>Connections/,id);
  if(!g.items.length)assert(el.innerHTML.includes('<h2>Partial results</h2>'),id);
  if(id==='exactqc')assert(el.innerHTML.includes('Theorem 4.5 ↗'));
  for(const key of [...g.items,...g.notes]){
    const f=familyNodes.get(key);
    const href=f?.href||familyEntry(g,key).href;
    if(!g.items.length||g.items.includes(key))assert(el.innerHTML.includes('href="'+href+'"'),id+' missing '+key+' '+href);
    covered.add(key);
    if(f)routes.add(href);
  }
  assert.equal(new Set(g.items).size,g.items.length);
}
for(const k of familyNodes.keys())assert(covered.has(k),k);
// Contextual entries remain in the catalogue, outside the family completeness tables.
const outside=catalogueEntries.filter(s=>!s.role&&!coveredCatalogue.has(s.id)).map(s=>s.id).sort();
assert.deepEqual(outside,['channeluniversal','controlbases','cvclassical','eqcdcontrol','fengancilla','iwamaDAC',
  'lafontAffine','lafontBoolean','lafontCopy','lafontInj','lafontLinear','lafontSurj','measuredterms','mixedtransfer','qceulerlimit','qcwidth','quantumcase','rigdiscrete','signaturewidth']);
console.log(coveredCatalogue.size,'presentations linked from family results');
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
for(const {id,width} of problems)if(width)assert(allKeys.includes(id),id);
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
