'use strict';
// Run with Node. These are navigation and consistency checks, not proofs.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync('index.html','utf8');
const sandbox=vm.createContext({
  assert,console,URLSearchParams,location:{hash:''},el:{},norm:s=>s.toLowerCase(),
  source:s=>s.paper,ruleHref:(s,r)=>'#rule/'+s.id+'/'+encodeURIComponent(r[0]),toggleRules:()=>{},
  ext:(url,label)=>'<a href="'+url+'">'+label+'</a>',
  $:()=>({querySelectorAll:()=>[]}),icon:()=>''
});
for(const [,file] of html.matchAll(/<script defer src="(.+?)\?/g)){
  if(file!=='app.js')vm.runInContext(fs.readFileSync(file,'utf8'),sandbox,{filename:file});
}
// Read the VP8 and AVIF headers directly so the checks have no npm dependencies.
const artwork=vm.runInContext('forestMap.landing()',sandbox);
for(const [file,w,h] of [
  ['forest-morning-1280.webp',1280,720],
  ['forest-morning-2048.webp',2048,1152],
  ['forest-morning-3840.avif',3840,2160]
]){
  const data=fs.readFileSync(file);
  assert(data.length>50000,file);
  if(file.endsWith('.webp')){
    assert.equal(data.toString('ascii',8,16),'WEBPVP8 ');
    assert.deepEqual([data.readUInt16LE(26)&0x3fff,data.readUInt16LE(28)&0x3fff],[w,h],file);
    assert(artwork.includes(file+' '+w+'w'),file);
  }else{
    assert.equal(data.toString('ascii',4,12),'ftypavif');
    const box=data.indexOf('ispe');
    assert(box>0,file);
    assert.deepEqual([data.readUInt32BE(box+8),data.readUInt32BE(box+12)],[w,h],file);
    assert(artwork.includes('srcset="'+file+'"'),file);
  }
}
assert.match(artwork,/<img [^>]*src="forest-morning-2048.webp"[^>]*width="2048" height="1152"/);
// The main tab and the homepage lead to the forest. More leads directly to the graph.
assert.equal(html.split('href="#families/forest"').length-1,2);
assert(html.includes('href="#families/forest">Circuit families</a>'));
assert(html.includes('href="#families/forest">Explore circuit families</a>'));
vm.runInContext(String.raw`
const main='families/forest';
familyPage('forest');
const landing=el.innerHTML;
const entrances=[
  ['classical','Classical circuits','#families/forest/classical',5],
  ['qubits','Qubit circuits','#families/tree',28],
  ['qudits','Qudit circuits','#families/forest/qudits',5],
  ['optics','Optical & CV circuits','#families/forest/optics',10]
];
const anglesURL='#families/forest/angles';
const titles=[...landing.matchAll(/<a class="ff-title" href="([^"]+)">([^<]+)/g)];
assert.deepEqual(titles.map(m=>[m[1],m[2].trim()]),entrances.map(([,name,url])=>[url,esc(name)]));
assert(landing.includes('href="#families/all"')&&landing.includes('href="'+anglesURL+'"'));
assert.match(landing,/<svg [^>]*class="ff-pins"[^>]*aria-hidden="true"/);
assert(landing.includes('href="#families/tree">Clifford+T</a>'));
const discrete=gateTree.markup(null);
assert(discrete.includes('<h1 id="gt-heading">Clifford+T</h1>'));
for(const label of ['Clifford+T','Clifford+CS (ωH)','Clifford+CS+ω','Real Clifford+CH','Toffoli+H'])
  assert(discrete.includes('>'+label+'</text>'),label);


// Each bridge must open its own labelled popover with both endpoints and an example.
const connections=[
  [0,1,'Reversible embedding','|x⟩ ↦ |f(x)⟩','CNOT'],
  [1,2,'From 2 to d levels','|0⟩, |1⟩, …, |d − 1⟩','d = 2'],
  [2,3,'Single-photon encoding','|j⟩ ↦ one photon in mode j','dⁿ'],
  [1,3,'Dual-rail encoding','|0⟩ ↦ |10⟩ |1⟩ ↦ |01⟩','P(θ)']
];
const triggers=[...landing.matchAll(/<button class="ff-bridge [^>]+>/g)].map(m=>m[0]);
const panels=[...landing.matchAll(/<div class="ff-info" [\s\S]*?<\/div>/g)].map(m=>m[0]);
assert.equal(triggers.length,connections.length);
assert.equal(panels.length,connections.length);
const targetIDs=new Set();
for(const [a,b,name,formula,example] of connections){
  const [,from,left]=entrances[a],[,to,right]=entrances[b];
  const label=esc(from+' to '+to+' via '+name);
  const trigger=triggers.find(tag=>tag.includes('aria-label="'+label+'"'));
  assert(trigger&&trigger.includes('type="button"'),label);
  assert.doesNotMatch(trigger,/\bdisabled\b|tabindex="-1"|aria-hidden="true"/);
  const target=trigger.match(/popovertarget="([^"]+)"/)[1];
  assert(!targetIDs.has(target),target);
  targetIDs.add(target);
  const panel=panels.find(p=>p.includes('id="'+target+'"'));
  assert(panel&&panel.includes('role="dialog"')&&/\bpopover[ >]/.test(panel),target);
  const heading=panel.match(/aria-labelledby="([^"]+)"/)[1];
  assert(panel.includes('<h2 id="'+heading+'">'+esc(name)+'</h2>'),heading);
  assert(panel.includes('aria-label="Close" popovertarget="'+target+'" popovertargetaction="hide"'));
  for(const [url,text] of [[left,from],[right,to]])assert(panel.includes('href="'+url+'">'+esc(text)+'</a>'),url);
  const math=panel.match(/<p class="ff-math">([^<]+)<\/p>/)[1].trim().replace(/\s+/g,' ');
  assert.equal(math,esc(formula),name);
  assert(panel.includes(example),example);
}
console.log('Three image sizes, four circuit models and four labelled mathematical bridges passed.');

// Follow the rendered links, including the second qubit tab, in both directions.
function showFamily(url){
  location.hash=url;
  const [,section,id]=url.split('?')[0].split('/');
  familyPage(section,id);
  return el.innerHTML;
}
const seenFamilies=new Set(),qubitIDs=[];
function primaryModel(id){
  const topic=circuitFamilies.get(id).topic;
  if(topic==='bits')return 'classical';
  if(topic==='qudits')return 'qudits';
  if(topic==='cv'||id==='pbscontrol'||id==='colouredpbs')return 'optics';
  assert(['qubit','angles','control'].includes(topic),id);
  return 'qubits';
}
for(const [k,name,url,count] of [...entrances,['angles','Qubit circuits',anglesURL,28]]){
  const page=showFamily(url);
  const qubits=k==='qubits'||k==='angles';
  assert.equal(page.includes('class="ff-tabs"'),qubits,k);
  if(qubits){
    const tabs=page.split('class="ff-tabs"')[1].split('</div>')[0];
    assert.deepEqual([...tabs.matchAll(/href="([^"]+)"/g)].map(m=>m[1]),['#families/tree',anglesURL]);
    assert.equal(tabs.split('aria-current="page"').length-1,1);
    assert(tabs.includes('href="'+url+'" aria-current="page"'),url);
  }
  const directory=page.split('class="ff-index"')[1].split('</details>')[0];
  const links=[...directory.matchAll(/<a href="([^"]+)">([^<]+)<\/a>/g)];
  assert.equal(links.length,count,k);
  const ids=[];
  for(const [,raw,label] of links){
    const href=raw.replaceAll('&amp;','&');
    const id=href.split('?')[0].split('/')[2];
    assert(circuitFamilies.has(id),id);
    assert.equal(primaryModel(id),qubits?'qubits':k,id);
    assert.equal(href,'#families/results/'+id+'?from=forest&index='+k);
    assert.equal(esc(familyName(id)),label,id);
    ids.push(id);
    if(k!=='angles')seenFamilies.add(id);
    const result=showFamily(href),back=url+'?browse='+id;
    assert(result.includes('href="'+back+'">← '+esc(name)+'</a>'),href);
    const restored=showFamily(back).split('class="ff-section"')[1].split('</details>')[0];
    assert(restored.includes('<details open>'),back);
    assert(restored.includes('href="'+raw+'" aria-current="location"'),back);
    assert.equal(restored.split('aria-current="location"').length-1,1);
  }
  assert.equal(new Set(ids).size,count);
  if(k==='qubits')qubitIDs.push(...ids);
  if(k==='angles')assert.deepEqual(ids,qubitIDs);
}
assert.equal(seenFamilies.size,48);
assert.deepEqual([...seenFamilies].sort(),[...circuitFamilies.keys()].sort());
assert(!familyForest.returnLink('qubit',new URLSearchParams('from=forest&index=optics')));
assert(!familyForest.returnLink('prime',new URLSearchParams('from=forest&index=constructor')));
console.log('48 family directory links and all 28 alternate qubit tab links returned to the correct selection.');

for(const [k,t,N,E] of [['classical',classicalTree,5,5],['qudits',quditTree,6,6],['angles',anglesTree,7,7],['optics',opticsTree,6,5]]){
  const ids=Object.keys(t.nodes),rank=id=>t.rows.findIndex(row=>row.includes(id));
  assert.equal(ids.length,N);
  assert.equal(t.edges.length,E);
  assert.deepEqual(t.rows.flat().sort(),ids.slice().sort());
  const edgeIds=t.edges.map(e=>e.from+'-'+e.to);
  assert.equal(new Set(edgeIds).size,E);
  for(const e of t.edges){
    assert(rank(e.from)>rank(e.to)&&rank(e.to)>=0,e.from+'-'+e.to);
    assert(['extension','encoding','quotient'].includes(e.type));
    assert(e.why.length>75);
  }
  for(const item of [...Object.values(t.nodes),...t.edges]){
    assert(item.refs.length);
    for(const id of item.refs)assert((PAPERS[id]?.id||PAPERS[id]?.url)&&PAPERS[id].title,id);
  }
  for(const id of ids){
    const result=t.nodes[id].family;
    assert(circuitFamilies.get(familyKey(result))?.items.includes(result),result);
    if(rank(id)!==t.rows.length-1)assert(t.edges.some(e=>e.to===id),id);
  }
  for(const results of [false,true]){
    const url='#'+main+'/'+k;
    location.hash=url+(results?'?mode=results':'');
    familyPage('forest',k);
    const page=el.innerHTML;
    assert(page.includes('href="#families/forest"')&&page.includes('href="#families/all"'));
    assert(!/undefined|NaN|⟨undefined/.test(page));
    const diagrams=page.split('class="plate"').slice(1).map(a=>a.split('</svg>')[0]);
    assert.equal(diagrams.length,2);
    for(const svg of diagrams){
      const idsFor=attr=>[...svg.matchAll(new RegExp(attr+'="([^"]+)"','g'))].map(m=>m[1]).sort();
      assert.deepEqual(idsFor('data-node'),ids.slice().sort());
      assert.deepEqual(idsFor('data-arrow'),edgeIds.slice().sort());
      assert.equal(svg.split('stroke-dasharray="8 6"').length-1,t.edges.filter(e=>e.type==='encoding').length);
      assert.equal(svg.split('stroke-dasharray="1 6"').length-1,t.edges.filter(e=>e.type==='quotient').length);
    }
    for(const id of ids){
      const n=t.nodes[id],panel=familyForest.details(k,'node',id,results)[1];
      assert(panel.includes(esc(n.result))&&panel.includes(esc(n.info)));
      const href=panel.match(/class="gt-results" href="([^"]+)"/)[1].replaceAll('&amp;','&');
      assert(href.startsWith('#families/results/'+n.family+'?from=forest&tree='+k+'&node='+id),href);
      location.hash=href;
      familyPage('results',n.family);
      const back=url+'?node='+id+(results?'&mode=results':'');
      assert(el.innerHTML.includes('href="'+back+'"'),back);
      location.hash=back;
      assert(familyPage('forest',k));
      assert(el.innerHTML.includes('data-focus="'+id+'" data-widths="'+results+'"'));
    }
    for(const id of edgeIds){
      const page=familyForest.details(k,'edge',id,results)[1];
      for(const node of id.split('-'))assert(page.includes('data-family="'+node+'"'));
      assert(page.includes('https://arxiv.org/abs/')&&!page.includes('undefined'));
    }
  }
  console.log(t.title,N+' nodes, '+E+' upward branches. Both layouts, modes, sources and return links passed.');
}
// Follow each scoped entry through the real router. Older shared URLs still work.
for(const [tree,node,record,first,also] of [
  ['classical','linear','lafont','Theorem 6 · Figure 15','Boolean oracles'],
  ['optics','path','cvpaths','Proposition 2.4','Theorem 4.1'],
  ['optics','qpath','cvqpath','Theorem 4.1','Proposition 2.4'],
  ['qudits','quadratic','affquadratic','Quadratic ·','Cubic ·'],
  ['qudits','cubic','affcubic','Cubic ·','Linear ·']
]){
  const panel=familyForest.details(tree,'node',node,false)[1];
  if(record==='lafont')assert(panel.includes(PAPERS.lafont.url));
  const tail='?from=forest&tree='+tree+'&node='+node;
  for(const key of new Set([record,familyKey(record)])){
    const html=showFamily('#families/results/'+key+tail);
    assert(html.includes('href="#families/forest/'+tree+'?node='+node+'"'));
    const row=html.split('<tbody>')[1].split('</tr>')[0];
    assert(row.includes(first)&&html.includes(also),key+' '+node);
    assert(row.includes('data-proof-id="'+record+'"'),record);
  }
}
assert(quditTree.nodes.cubic.sub.includes('p ≥ 5'));
assert(quditTree.nodes.universal.sub.includes('d ≥ 2'));
assert(quditTree.nodes.clifford.name.includes('Odd-prime'));
const optical=familyForest.details('optics','edge','vacuum-gaussian',false)[1];
assert(optical.includes('<details class="source-notes" data-note-for="vacuum-gaussian"><summary>Correction notes</summary>'));
assert(optical.includes('2π')&&optical.includes('2403.10479#page=16')&&optical.includes('2204.11787#page=5'));
assert(!familyForest.details('optics','edge','passive-path',false)[1].includes('Correction notes'));
location.hash='#families/forest/constructor';
familyPage('forest','constructor');
assert.equal(el.innerHTML,landing);
assert(!familyForest.returnLink('qubit',new URLSearchParams('from=forest&tree=qudits&node=cubic')));
assert(!familyForest.returnLink('prime',new URLSearchParams('from=forest&tree=qudits&node=__proto__')));
`,sandbox);
