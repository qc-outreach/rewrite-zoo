'use strict';
// Run with node verify_relations.cjs. Use the same scripts, routes and
// templates as the site. These are navigation tests, not proofs of equality.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');

const nodes=new Map();
function node(key){
  if(!nodes.has(key))nodes.set(key,{
    querySelector:node,querySelectorAll:()=>[],addEventListener(){},setAttribute(){},
    insertAdjacentHTML(){},focus(){},scrollIntoView(){},clientWidth:320,
    createElement(){return {}},prepend(){},
    showModal(){this.open=true},close(){this.open=false}
  });
  return nodes.get(key);
}
node('.detaildraw svg').style={};
node('.detaildraw svg').width={baseVal:{value:140}};
const location={hash:'#home'};
const site=vm.createContext({console,URLSearchParams,location,document:node('document'),
  window:{addEventListener(){},scrollTo(){}},
  history:{replaceState(a,b,hash){location.hash=hash}}});
for(const [,file] of fs.readFileSync('index.html','utf8').matchAll(/<script defer src="(.+?)\?/g)){
  vm.runInContext(fs.readFileSync(file,'utf8'),site,{filename:file});
}
const {route,modal,el,catalogueEntries,circuitRuleEntries,catalogueLink,byPresentation,
  ruleOccurrences,normalForms,normalData,affineArt,pageURL}=vm.runInContext(
  '({route,modal,el,catalogueEntries,circuitRuleEntries,catalogueLink,byPresentation,'+
  'ruleOccurrences,normalForms,normalData,affineArt,pageURL})',site);
function open(hash){
  location.hash=hash;
  route();
  return modal.open?modal.innerHTML:el.innerHTML;
}
const hrefs=html=>Array.from(html.matchAll(/<a\b[^>]*\bhref="([^"]+)"/g),m=>m[1]);
const count=(html,token)=>html.split(token).length-1;

// Proof links must be specific to the presentation, including its scope.
// Never propagate a link just because another result shares a paper or gates.
const formURL=f=>'#normal-forms/'+f.category+'/'+f.id;
const reverse=new Map(Array.from(normalData.forms,f=>[formURL(f),[]]));
const partial={
  prime:'modulo Paulis',exactqc:'one-qubit case',realch:'one-qubit case',
  cnotcat:'domain tests',tofcat:'domain tests',bst:'reduction',bscs:'reduction',
  cvvacuum:'fixed polarisation'
};
for(const s of catalogueEntries){
  const fragment=normalForms.proofLink(s.id);
  if(!fragment)continue;
  const standalone=open(s.href);
  assert.equal(count(standalone,fragment),1,s.href);
  const paper=open('#papers/'+s.paper+'/'+s.id);
  const section=paper.split('id="result-'+s.id+'"')[1]?.split('<div class="paper-return">')[0];
  assert(section&&section.includes(fragment),s.id+' in the paper view');
  const links=hrefs(fragment);
  assert.equal(new Set(links).size,links.length,s.id);
  assert(links.some(link=>link.startsWith('#')),s.id);
  for(const link of links){
    if(link.startsWith('#')){
      assert(reverse.has(link)&&link.startsWith('#normal-forms/completeness/'),s.id+' '+link);
      reverse.get(link).push(s);
    }else{
      const page=link.match(/#page=(\d+)$/)?.[1];
      assert(page&&link===pageURL(s.paper,page),s.id+' source '+link);
    }
  }
}
function checkReverse(html,expected,where){
  const links=html.match(/<span class="nf-uses">([^]*?)<\/span>/)?.[1]||'';
  assert.deepEqual(hrefs(links).sort(),expected.map(s=>s.href).sort(),where);
  for(const s of expected){
    if(partial[s.id])assert(links.includes(partial[s.id]),where+' '+s.id);
  }
}
for(const f of normalData.forms){
  const url=formURL(f),expected=reverse.get(url);
  open(url);
  const list=node('#nf-list'),dialog=node('.nf-detail');
  checkReverse(list.innerHTML,expected,url);
  list.onclick({target:{closest:s=>s==='button[data-form]'?{dataset:{form:f.id}}:null}});
  assert(dialog.open,url);
  checkReverse(dialog.innerHTML,expected,url+' dialog');
  dialog.close();
}
assert.match(normalForms.proofLink('selinger'),/#normal-forms\/completeness\/qubit"/);
assert.match(normalForms.proofLink('acr'),/\/dihedral".*\/affine"/);
for(const [id,scope] of Object.entries(partial)){
  const fragment=normalForms.proofLink(id);
  assert(fragment.includes('In the proof')&&fragment.includes(scope),id);
}
for(const id of ['qubit','qutrit','rev','fengrefined','unknown']){
  assert.equal(normalForms.proofLink(id),'',id);
}
assert.equal(byPresentation.get('mixedtoffoli').paper,'feng');
assert.match(normalForms.proofLink('mixedtoffoli'),/completeness\/mixed"/);
for(const s of circuitRuleEntries.filter(s=>s.circuitOnly)){
  assert(!open(s.href).includes('class="proof-form"'),s.href);
}

// Build the allowed destinations from the public circuit inventory. No
// expert-only or hidden graphical equation may be a peer of a circuit rule.
const equations=new Map();
for(const s of circuitRuleEntries){
  assert(!['allzx','linearzx'].includes(s.id),s.id);
  assert(!open(s.href).includes('class="rule-occurrences"'),s.href);
  for(const row of s.rows){
    const url=catalogueLink(s,row);
    assert(!equations.has(url),'duplicate equation route '+url);
    equations.set(url,{s,row,fragment:ruleOccurrences(s.id,row[0])});
  }
}
for(const s of catalogueEntries){
  for(const row of s.rows){
    if(!equations.has(catalogueLink(s,row)))assert.equal(ruleOccurrences(s.id,row[0]),'',s.id);
  }
}
let linked=0,edges=0;
for(const [url,{s,row,fragment}] of equations){
  if(!fragment)continue;
  const peers=hrefs(fragment);
  assert.match(fragment,/Also appears in/);
  assert.doesNotMatch(fragment,/undefined|NaN|\[object Object\]/);
  assert(peers.length&&new Set(peers).size===peers.length,url);
  const html=open(url);
  assert.equal(count(html,'class="rule-occurrences"'),1,url);
  assert(html.includes(fragment),url);
  if(s.kind!=='legacy'){
    const selected=html.match(/<tr class="scheme"[^>]*data-selected="true">([^]*?)<\/tr>/)?.[1];
    assert(selected&&selected.includes(fragment)&&hrefs(selected).includes(url),url);
  }else assert(modal.open,url);
  linked++;
  for(const peer of peers){
    const target=equations.get(peer);
    const reason=url+' → '+peer;
    assert(target&&target.s.id!==s.id,reason);
    assert.deepEqual(row.slice(2,5),target.row.slice(2,5),reason);
    assert(hrefs(target.fragment).includes(url),reason+' missing reciprocal link');
    edges++;
  }
}
// CPh on S and CPh on T have the same printed name but different gates.
const cph=hrefs(ruleOccurrences('ct','CPh'));
assert(cph.includes('#rule/cnot/CPh')&&cph.includes('#presentation/acr/R12'));
assert(!cph.includes('#rule/qubit/CPh')&&!cph.includes('#rule/cs/CPh'));
assert.equal(ruleOccurrences('qubit','CPh'),'');
assert(hrefs(ruleOccurrences('qubit','H²')).includes('#presentation/selinger/C2'));
assert.equal(ruleOccurrences('affcubic','31'),'');
assert.deepEqual(hrefs(ruleOccurrences('affcubic','26')),['#presentation/affquadratic/26']);

// Check the cumulative chart against the actual rule blocks, then follow
// its links. The top block is plain text on its own presentation page.
const family='#families/results/affine';
const chart=open(family).match(/<figure class="phase-chain">([^]*?)<\/figure>/)?.[1];
assert(chart&&chart.includes(pageURL('affine',8)),family);
assert.match(chart,/prime <i>d<\/i> &gt; 3/);
const steps=Array.from(chart.matchAll(/<li>([^]*?)<\/li>/g),m=>m[1]);
const layers=Array.from(affineArt,s=>({url:byPresentation.get(s.id).href,block:s.ruleGroups[0]}));
assert.deepEqual(layers.map(l=>l.block.title),['Affine','Linear','Quadratic','Cubic']);
assert.equal(steps.length,layers.length);
const paper=open('#papers/affine');
const headings=(html,tag)=>Array.from(html.matchAll(/<tr class="law-group">.*?<(h[34])>(.*?)<\/h[34]>/g))
  .filter(m=>m[1]===tag).map(m=>m[2]);
let total=0;
for(const [i,{url,block}] of layers.entries()){
  const added=block.rules.length,step=steps[i];
  total+=added;
  assert.deepEqual(hrefs(step),[url]);
  assert(step.includes('>'+block.title+' · '+total+' rules</a>'),url);
  assert.deepEqual(Array.from(step.matchAll(/>\+(\d+)</g),m=>Number(m[1])),i?[added]:[],url);
  const page=open(url);
  assert(hrefs(page).includes(family),url);
  if(!i)continue;
  const inherited=layers.slice(0,i+1).reverse();
  const linkedTitle=l=>'<a href="'+l.url+'">'+l.block.title+'</a>';
  const expected=inherited.map(linkedTitle);
  const part=paper.split('id="result-'+affineArt[i].id+'"')[1].split('<div class="paper-return">')[0];
  assert.deepEqual(headings(part,'h4'),expected,url+' in the paper view');
  expected[0]=block.title;
  assert.deepEqual(headings(page,'h3'),expected,url);
  const claim=page.match(/<p class="result-claim">(.*?)<\/p>/)[1];
  assert(hrefs(claim).includes(layers[i-1].url),url+' predecessor');
}
console.log([...reverse.values()].flat().length+' proof links, '+linked+' selected equations, '+
  edges+' directed peer links and '+layers.length+' phase-affine layers passed.');
