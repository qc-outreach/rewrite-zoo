'use strict';
// Exercise every result template, including bookmarked equations, in the same
// script order as production. These tests cover the UI and catalogue integrity.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const nodes=new Map();
const get=k=>{
  if(!nodes.has(k))nodes.set(k,{querySelector:get,querySelectorAll:()=>[],addEventListener(){},
    focus(){},scrollIntoView(){},setAttribute(){},insertAdjacentHTML(){},prepend(){},createElement(){return {}},value:'',clientWidth:320});
  return nodes.get(k);
};
const location={hash:'#home'};
const site=vm.createContext({console,assert,URLSearchParams,location,document:get('document'),
  history:{replaceState(a,b,hash){location.hash=hash}},window:{addEventListener(){},scrollTo(){}}});
for(const [,file] of fs.readFileSync('index.html','utf8').matchAll(/<script defer src="(.+?)\?/g)){
  vm.runInContext(fs.readFileSync(file,'utf8'),site,{filename:file});
}
// Exercise the archived comparisons separately from the site's public routes.
vm.runInContext(fs.readFileSync('compare.js','utf8'),site,{filename:'compare.js'});
vm.runInContext(String.raw`
const checkResult=(hash,n,claim)=>{
  location.hash=hash;route();
  const html=el.innerHTML;
  assert.doesNotMatch(html,/undefined|NaN|\[object Object\]|Related results|Related presentations|Related work/,hash);
  assert(html.includes('class="result-source"'),hash);
  const lead=html.match(/<p class="result-claim">(.*?)<[/]p>/)?.[1];
  assert.equal(lead?.replace(/<button\b[^>]*data-proof-id=[^]*?<[\/]button>/g,'').replace(/<a href="#[^"]+">([^<]+)<[/]a>/g,'$1'),esc(claim),hash);
  assert(html.indexOf('result-claim')<html.indexOf('<details'),hash);
  assert.equal((html.match(/<table class="law-table"/g)||[]).length,n?1:0,hash);
  assert.equal((html.match(/<tr class="scheme"/g)||[]).length,n,hash);
  assert.equal((html.match(/<th scope="row">/g)||[]).length,n,hash);
  assert.equal((html.match(/<td class="law-content">/g)||[]).length,n,hash);
  assert.doesNotMatch(html,/data-expand-laws|viewDiagrams|<details class="scheme"/,hash);
  if(n){
    const table=html.split('<table class="law-table"')[1].split('</table>')[0];
    assert.doesNotMatch(table,/<details| hidden[ >]/,hash);
    assert.equal((table.match(/role="img"/g)||[]).length,n,hash);
  }
  assert(!html.includes(' data-selected'),hash);
  return html;
};
const deep=(hash,selector)=>{
  location.hash=hash;route();
  const html=el.innerHTML;
  assert.equal((html.match(/ data-selected/g)||[]).length,1,hash);
  assert(html.includes('id="'+selector+'" data-selected'),hash);
};
assert.deepEqual(Object.keys(resultNotes).sort(),theories.map(t=>t.id).sort());
let total=0;
for(const t of theories){
  const [claim,...conditions]=resultNotes[t.id];
  const html=checkResult(theoryURL(t),t.rules.length,claim);
  assert(!html.includes('#equacert/scope/'),t.id);
  assert.equal(html.includes('EquaCert · proof archive'),t.id==='realch',t.id);
  for(const s of conditions)assert(html.includes(esc(s)),t.id);
  for(const [i,r] of t.rules.entries()){
    const href=theoryURL(t)+'/'+(i+1);
    assert(html.includes('href="'+href+'"'),href);
    assert(html.includes(esc(r[1]+(t.id==='cvpprs'?' rewrites to ':' = ')+r[2])),href);
    if(!['exactqc','alternativeqc','projectiveqc'].includes(t.id)||['I','E','Euler','Eᴴ','E′'].includes(r[0]))
      assert(html.replace('<a href="#theory/exactqc/9">QC rule E</a>','QC rule E').includes(esc(r[3])),href);
    deep(href,'eq-'+(i+1));total++;
  }
}
// The original numbering skips (9)–(18). Linear and Quadratic share a PDF
// page, but each must retain its own group of equations.
const phaseLayers=[['Cubic',31,42],['Quadratic',24,30],['Linear',19,23],['Affine',1,8]];
const phasePages=['affcubic','affquadratic','afflinear'];
function checkPhaseGroups(html,id,tag){
  const rows=html.replace(/<a href="#presentation[/]aff[a-z]+">([A-Za-z]+)<[/]a>/g,'$1');
  const groups=[...rows.matchAll(/<tbody><tr class="law-group"><th scope="rowgroup" colspan="2"><(h[34])>([^<]+)<[/]h[34]><[/]th><[/]tr>(.*?)<[/]tbody>/gs)];
  const expected=phaseLayers.slice(phasePages.indexOf(id));
  assert.deepEqual(groups.map(m=>m[2]),expected.map(([title])=>title),id);
  for(const [i,group] of groups.entries()){
    const [title,first,last]=expected[i];
    assert.equal(group[1],tag,id);
    const labels=[...group[3].matchAll(/<span class="law-label">(\d+)<[/]span>/g)].map(m=>Number(m[1]));
    assert.deepEqual(labels,Array.from({length:last-first+1},(_,j)=>first+j),id+' '+title);
  }
}
for(const s of catalogueEntries.filter(s=>s.kind==='edition')){
  const html=checkResult(s.href,s.rows.length,editionNotes[s.id][1]);
  if(phasePages.includes(s.id)){
    checkPhaseGroups(html,s.id,'h3');
    checkPhaseGroups(editionTable(s,-1,s.id+'-'),s.id,'h4');
  }else assert(!html.includes('scope="rowgroup"'),s.id);
  for(const [i,row] of s.rows.entries()){
    const href=catalogueLink(s,row);
    assert(html.includes('href="'+href+'"'),href);
    deep(href,'law-'+i);total++;
  }
}
for(const s of SETS){
  const html=checkResult('#set/'+s.id,RULES[s.id].length,discreteResults[s.id]);
  assert.doesNotMatch(setEvidence(s),/Related work|Compare minima|Width map/,s.id);
  const archived=Object.hasOwn(EC_CODE,s.id);
  const target='#equacert/verify/'+s.id;
  assert.equal(html.includes('href="'+target+'"'),archived,s.id);
  if(s.id==='prime')assert(html.includes('>Algebraic model</a>'));
  for(const row of RULES[s.id]){
    assert(html.includes('href="'+ruleHref(s,row)+'"'));
    const ruleTarget=target+'/'+encodeURIComponent(row[0]);
    assert.equal(ruleEvidence(s,row).includes('href="'+ruleTarget+'"'),archived,ruleTarget);
  }
}
// The author line and verification badge belong to the displayed result.
const prior={qubit:'selinger',real:'stabilizer',ct:'bst',cs:'bscs',qutrit:'li',cnot:'acr'};
for(const [id,expected] of Object.entries(prior)){
  location.hash='#set/'+id;route();
  const head=el.innerHTML.split('<details')[0];
  const title=byPresentation.get(id).name;
  assert.equal(title,presentationTitles[id],id);
  assert(head.includes('<h1>'+esc(title)+'</h1>')&&document.title.startsWith(title),id);
  assert(head.includes('href="#papers/blake"')&&head.includes('data-proof-id="'+id+'"'),id);
  const partPage={qubit:15,real:15,qutrit:15,ct:16,cs:16,cnot:16}[id];
  assert(head.includes(pageURL('blake',12))&&head.includes(pageURL('blake',partPage)),id);
  assert(head.includes('href="'+byPresentation.get(expected).href+'"'),id);
}
location.hash='#papers/blake';route();
for(const scope of ['1 qubit','up to 2 qubits','up to 2 qutrits']){
  assert(el.innerHTML.includes('Independence ('+scope+')'),scope);
}
for(const [id,sources] of Object.entries(claimSources)){
  const s=byPresentation.get(id);
  location.hash=s.href;route();
  const lead=el.innerHTML.match(/<p class="result-claim">(.*?)<[/]p>/)[1];
  for(const [label,hash] of Object.entries(sources)){
    assert(lead.includes('<a href="'+hash+'">'+esc(label)+'</a>'),id+' → '+hash);
    const [,kind,key]=hash.split(/[#/]/);
    assert(kind==='papers'?PAPERS[key]:byPresentation.get(key)?.href===hash,hash);
  }
  location.hash='#papers/'+s.paper+'/'+id;route();
  assert(el.innerHTML.includes('<p class="result-claim">'+lead+'</p>'),id);
}
for(const [id,original,n,minimum] of [['qubit','selinger',15,8],['real','stabilizer',16,10]]){
  location.hash='#families/results/'+id;route();
  assert(el.innerHTML.split('<tbody>')[1].split('</tr>')[0].includes('#presentation/'+original),id);
  location.hash='#compare/'+id+'?wires=ordered';comparePage(id);
  const rows=$('#cmp-detail').innerHTML.split('<tbody>')[1].split('</tr>');
  assert(rows[0].includes('#presentation/'+original)&&rows[0].includes('<strong>'+n+'</strong>'),id);
  assert(rows[1].includes('Makary')&&rows[1].includes('<strong>'+minimum+'</strong>'),id);
}
location.hash='#contrast/exactqc/alternativeqc';route();
assert(el.innerHTML.includes('choose-First')&&el.innerHTML.includes('choose-Second'));
assert.doesNotMatch(el.innerHTML,/Other comparisons/);
for(const k of [2,3,4]){
  location.hash='#compare/cnot?k='+k;comparePage('cnot');
  const detail=$('#cmp-detail').innerHTML;
  assert.doesNotMatch(detail,/Related presentations/);
  assert(detail.includes('Makary · Theorem 1.1'));
  assert.equal(detail.includes('Rule correspondence'),k===3);
}
location.hash='#papers/makary';route();
assert.doesNotMatch(el.innerHTML,/#equacert|<summary>Proof details/);
// The source varies by row in the two Clifford minimum presentations.
for(const id of ['makqubit','makreal']){
  const s=getSet(id);
  for(const row of RULES[id]){
    const source=discreteSource(s,row);
    const binary=row[2]===2;
    assert.equal(source.figure,binary?5:1);
    assert.equal(source.url,pageURL('makary',binary?10:4));
  }
}
// Grey spiders have the plain unary fusion and identity equations.
for(const row of theoryById('cvlagrangian').rules.slice(0,2)){
  assert(row[1].startsWith('G('));
  assert(schemeSpec(row).a.startsWith('G('));
}
assert.equal(figurePages.cvpprs[0],9);
assert(theoryById('cvpprs').rules.every(r=>r[5]===9));
assert.equal(LANDSCAPE.find(s=>s.id==='ancilla').sem,'Isometry');
assert(corrections.stabilizer===25);
for(const id of ['',...Object.keys(branches)]){
  location.hash=branchURL(id);route();
  assert.doesNotMatch(el.innerHTML,/href="#contrast|Compare theories/,id);
  const match=theories.filter(t=>!id||id===t.branch);
  for(const t of match)assert($('#theoryList').innerHTML.includes(theoryURL(t)),t.id);
}
console.log(theories.length,'theories,',Object.keys(editionNotes).length,'editions,',SETS.length,'discrete sets,',total,'individual equation destinations and all theory tabs passed.');
`,site);
