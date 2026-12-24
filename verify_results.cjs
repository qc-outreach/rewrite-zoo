'use strict';
// Exercise every result template, including bookmarked equations, in the same
// script order as production. These tests cover the UI and catalogue integrity.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const nodes=new Map();
const get=k=>{
  if(!nodes.has(k))nodes.set(k,{querySelector:get,querySelectorAll:()=>[],addEventListener(){},
    focus(){},scrollIntoView(){},setAttribute(){},insertAdjacentHTML(){},value:'',clientWidth:320});
  return nodes.get(k);
};
const location={hash:'#home'};
const site=vm.createContext({console,assert,URLSearchParams,location,document:get('document'),
  history:{replaceState(a,b,hash){location.hash=hash}},window:{addEventListener(){},scrollTo(){}}});
for(const [,file] of fs.readFileSync('index.html','utf8').matchAll(/<script defer src="(.+?)\?/g)){
  vm.runInContext(fs.readFileSync(file,'utf8'),site,{filename:file});
}
vm.runInContext(String.raw`
const checkResult=(hash,n,claim)=>{
  location.hash=hash;route();
  const html=el.innerHTML;
  assert.doesNotMatch(html,/undefined|NaN|\[object Object\]/,hash);
  assert(html.includes('class="result-source"'),hash);
  assert(html.includes('<p class="result-claim">'+esc(claim)+'</p>'),hash);
  assert(html.indexOf('result-claim')<html.indexOf('<details'),hash);
  assert.equal((html.match(/<details class="scheme"/g)||[]).length,n,hash);
  assert(!html.includes(' open data-selected'),hash);
  return html;
};
const deep=(hash,selector)=>{
  location.hash=hash;route();
  const html=el.innerHTML;
  assert.equal((html.match(/ open data-selected/g)||[]).length,1,hash);
  assert(html.includes('id="'+selector+'" open data-selected'),hash);
};
assert.deepEqual(Object.keys(resultNotes).sort(),theories.map(t=>t.id).sort());
let total=0;
for(const t of theories){
  const [claim,...conditions]=resultNotes[t.id];
  const html=checkResult(theoryURL(t),t.rules.length,claim);
  for(const s of conditions)assert(html.includes(esc(s)),t.id);
  for(const [i,r] of t.rules.entries()){
    const href=theoryURL(t)+'/'+(i+1);
    assert(html.includes('href="'+href+'"')&&html.includes(esc(r[3])),href);
    deep(href,'eq-'+(i+1));total++;
  }
}
for(const s of catalogueEntries.filter(s=>s.kind==='edition')){
  const html=checkResult(s.href,s.rows.length,editionNotes[s.id][1]);
  for(const [i,row] of s.rows.entries()){
    const href=catalogueLink(s,row);
    assert(html.includes('href="'+href+'"'),href);
    deep(href,'law-'+i);total++;
  }
}
for(const s of SETS){
  const html=checkResult('#set/'+s.id,0,discreteResults[s.id]);
  for(const row of RULES[s.id])assert(html.includes('href="'+ruleHref(s,row)+'"'));
}
for(const id of ['',...Object.keys(branches)]){
  location.hash=branchURL(id);route();
  const match=theories.filter(t=>!id||id===t.branch);
  for(const t of match)assert($('#theoryList').innerHTML.includes(theoryURL(t)),t.id);
}
console.log(theories.length,'theories,',Object.keys(editionNotes).length,'editions,',SETS.length,'discrete sets,',total,'individual equation destinations and all theory tabs passed.');
`,site);
