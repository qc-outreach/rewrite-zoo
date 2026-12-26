'use strict';
// Exercise the real site entrypoint with a minimal DOM. This checks data,
// templates, links, search and filter logic. Browser layout is a separate check.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync('index.html','utf8');
const nodes=new Map();
const node=k=>{
  if(!nodes.has(k))nodes.set(k,{setAttribute(){},addEventListener(){},insertAdjacentHTML(){},
    querySelector:node,querySelectorAll:()=>[],focus(){},scrollIntoView(){},clientWidth:320});
  return nodes.get(k);
};
const location={hash:'#sets'};
const sandbox=vm.createContext({console,assert,URLSearchParams,location,
  document:node('document'),window:{addEventListener(){},scrollTo(){}},
  history:{replaceState(a,b,hash){location.hash=hash}}});
for(const [,file] of html.matchAll(/<script defer src="(.+?)\?/g)){
  vm.runInContext(fs.readFileSync(file,'utf8'),sandbox,{filename:file});
}
vm.runInContext(String.raw`
const valid=(html,id)=>assert(!/undefined|NaN|\[object Object\]/.test(html),id);
assert.equal(catalogueEntries.length,byPresentation.size);
const publicationLabels=new Set();
for(const [key,p] of Object.entries(PAPERS)){
  assert(Number.isInteger(p.year),key);
  const label=p.short+' '+citationYear(p);
  assert(!publicationLabels.has(label),label);
  publicationLabels.add(label);
  assert(paperCard(key).includes('('+citationYear(p)+')'),label);
}
for(const [key,year] of Object.entries({poly:'2026a',affine:'2026b',blake:'2026c',dyadic:'2026a',makary:'2026b',
  prop:'2026a',control:'2026b',cvlofi:'2025a',cvheurtel:'2025b',bst:'2023a',bscs:'2023b'})){
  const p=PAPERS[key];
  assert.equal(citationYear(p),year,key);
  location.hash='#rules/all?q='+encodeURIComponent(p.short+' '+year);route();
  const found=$('#results').innerHTML;
  assert(found.includes('href="#papers/'+key+'"'),key);
  for(const [k,q] of Object.entries(PAPERS))if(k!==key&&q.short===p.short&&q.year===p.year)
    assert(!found.includes('href="#papers/'+k+'"'),key+' and '+k);
}
for(const s of catalogueEntries.filter(s=>s.role)){
  assert(!proofStatus.forEntry(s.id),s.id);
  assert(s.rules.every(r=>Number.isInteger(r[6]||s.page)),s.id);
}
for(const t of theories)if(t.rules.length)assert.equal(byPresentation.get(t.id).rows.length,t.rules.length,t.id);
for(const [id,n] of Object.entries({orderedQ:8,orderedR:10,comfort:16,dyadic:5,dyadicx:9,allzx:13,iwama:0,
  iwamaDAC:6,integral:66,integralBase:46,fengrefined:5,fengancilla:12,cvzwlifting:20,
  'cvheurtel-cvpassiveminimal':5,'cvheurtel-cvvacuum':19,'cvheurtel-cvfinitephoton':16}))
  assert.equal(byPresentation.get(id).rows.length,n,id);
location.hash='#rules/all?q=Greylyn';route();
assert($('#theorySuggestion').innerHTML.includes('href="#papers/greylyn"'));
location.hash='#rules/all?q=Iwama';route();
assert($('#results').innerHTML.includes('href="#papers/iwamaDAC"'));
assert($('#theorySuggestion').innerHTML.includes('href="#papers/iwama"'));
location.hash='#sets';route();
// The inventory includes inherited axioms and, where stated, derived examples.
assert.equal(ruleInventories.size,32);
for(const [id,entry] of ruleInventories){
  const set=byPresentation.get(id);
  assert(entry.source&&Number.isInteger(entry.expected),id);
  assert.equal(set.rows.length,entry.expected,id);
  assert.equal(set.coverage,'Fully illustrated',id);
}
const repaired=byPresentation.get('tofhad');
assert.equal(repaired.rows.length,73);
assert.equal(repaired.coverage,'Fully illustrated');
const links=new Set();
for(const s of catalogueEntries){
  assert(paperKey(s.paper),s.id);
  assert(coverageLabels.includes(s.coverage));
  assert.equal(!s.rows.length,s.coverage==='Indexed');
  assert.equal(new Set(s.rows.map(r=>r[0])).size,s.rows.length,s.id);
  assert(catalogueCard(s).includes('href="'+s.href+'"'));
  assert(paperCard(s.paper).includes('href="'+s.href+'"'),s.id);
  valid(catalogueCard(s),s.id);
  if(s.kind==='edition') {
    presentationPage(s);
    valid(el.innerHTML,s.id);
    assert.equal((el.innerHTML.match(/class="scheme"/g)||[]).length,s.rows.length);
  }
  for(const r of s.rows){
    const href=catalogueLink(s,r);
    assert(!links.has(href),href);
    links.add(href);
    if(s.kind==='edition')assert(el.innerHTML.includes('href="'+href+'"'),href);
    if(s.kind==='topic')assert.equal(s.topic.rules[Number(r[0])-1][0],r[1]);
    const svg=equation(s.name,r);
    valid(svg,href);
    assert(svg.includes('viewBox=')&&svg.includes('<title>'));
    // Downloads and inline diagrams share the same single-ink SVG.
    for(const [,paint] of svg.matchAll(/(?:stroke|fill)="([^"]+)"/g)){
      assert(paint==='none'||paint==='#163f40',href);
    }
    // Wire segments must not cross a hollow gate, even with no background.
    // Term trees have an independent local coordinate system on each side.
    const panels=[...svg.matchAll(/<g transform="translate\([^"]+\)">(.*?)<\/g>/g)];
    for(const panel of panels.length?panels.map(m=>m[1]):[svg]){
      const lines=Array.from(panel.matchAll(/<path d="M([\d.]+) ([\d.]+) L([\d.]+) ([\d.]+)"/g),m=>m.slice(1).map(Number));
      for(const rect of panel.matchAll(/<rect x="([\d.]+)" y="([\d.]+)" width="([\d.]+)" height="([\d.]+)"[^>]*>/g)){
        assert(rect[0].includes('fill="none"'),href);
        const [x,y,w,h]=rect.slice(1).map(Number);
        for(const [a,b,c,d] of lines){
          if(a===c&&a>x&&a<x+w)assert(Math.max(b,d)<=y||Math.min(b,d)>=y+h,href);
          if(b===d&&b>y&&b<y+h)assert(Math.max(a,c)<=x||Math.min(a,c)>=x+w,href);
        }
      }
    }
    // The first and last operation on a lane determine whether that lane
    // meets the external boundary. A merge can precede a split on one lane.
    function ports(word){
      const shape=layout(word,s.id,r[2]);
      let inputs=0,outputs=0;
      for(let lane=0;lane<r[2];lane++){
        if(shape.hidden.has(lane)||shape.loops.has(lane))continue;
        const ops=shape.cols.flatMap(col=>col.items.filter(g=>g.wires.includes(lane)));
        const first=ops[0],last=ops.at(-1);
        if(first?.type!=='state'&&!(first?.type==='divide'&&first.wires[0]!==lane))inputs++;
        if(last?.type!=='effect'&&!(last?.type==='merge'&&last.wires[0]!==lane))outputs++;
      }
      return [inputs,outputs];
    }
    if(ruleInventories.has(s.id))assert.deepEqual(ports(r[3]),ports(r[4]),href);
    for(const word of [r[3],r[4]]){
      const shape=layout(word,s.id,r[2]);
      for(const i of [...shape.hidden,...shape.loops])assert(i>=0&&i<r[2],href);
      for(const col of shape.cols)for(const g of col.items){
        assert(g.lo>=0&&g.hi<r[2]&&g.wires.every(i=>!shape.hidden.has(i)),href);
      }
    }
  }
}
assert.equal(links.size,catalogueRowCount);
// Keep the full source inventory above. Only the Rules views select circuit equations.
const visibleLinks=new Set();
const circuitById=new Map(circuitRuleEntries.map(s=>[s.id,s]));
for(const original of catalogueEntries){
  const s=circuitById.get(original.id);
  if(['linearzx','allzx'].includes(original.id)){
    assert(!s);
    location.hash=original.href+'/1';route();
    assert(el.innerHTML.includes('id="eq-1" data-selected="true"'));
    continue;
  }
  const expected=original.rows.filter(([code])=>{
    if(original.id==='cvonemode')return ![8,9,14,15,18].includes(+code);
    if(original.id==='cvzxgaussian')return [2,3,4,25].includes(+code);
    if(original.id==='cvfockapplications')return code==='3';
    return true;
  });
  assert.deepEqual(s.rows,expected,original.id);
  if(expected.length===original.rows.length)assert.equal(s,original);
  else{
    assert(!s.full&&s.role&&s.coverage==='Partially illustrated',s.id);
    location.hash=s.href;route();
    assert(el.innerHTML.includes('Selected circuit equations'));
    assert(el.innerHTML.includes('<h1>'+s.name+'</h1>')&&document.title.startsWith(s.name));
    assert(!el.innerHTML.includes('data-proof-id='));
    assert.equal(el.innerHTML.split('class="scheme"').length-1,s.rows.length);
    for(const row of original.rows)
      assert.equal(el.innerHTML.includes('id="eq-'+row[0]+'"'),expected.includes(row),s.id+' '+row[0]);
    location.hash=catalogueLink(s,s.rows.at(-1));route();
    assert(el.innerHTML.includes('id="eq-'+s.rows.at(-1)[0]+'" data-selected="true"'));
  }
  for(const row of expected)visibleLinks.add(catalogueLink(s,row));
}
assert.equal(visibleLinks.size,circuitRowCount);
for(const hash of ['#sets','#rules/all','#sets?view=table']){
  location.hash=hash;route();
  assert.doesNotMatch($('#results').innerHTML,/#theory[/](allzx|linearzx)/);
  assert($('#results').innerHTML.includes('#presentation/comfort'));
  assert($('#results').innerHTML.includes('#presentation/moves190203178'));
}
for(const query of ['Conditional+phase+relation','Copy+an+unlabelled+X+state','Fuse+position+weights']){
  location.hash='#rules/all?q='+query;route();
  assert.equal($('#total').textContent,'0 matches');
}
location.hash='#rules/all?q=Odd-count+event';route();
assert($('#results').innerHTML.includes('#theory/cvfockapplications/3?view=circuit'));
assert.equal($('#total').textContent,'1 match');
for(const label of coverageLabels){
  location.hash='#sets?coverage='+encodeURIComponent(label);
  route();
  const got=$('#results').innerHTML;
  for(const s of circuitRuleEntries)assert.equal(got.includes('href="'+s.href+'"'),s.coverage===label,s.id);
}
location.hash='#sets?view=table';route();
valid($('#results').innerHTML,'table');
assert.equal($('#results').innerHTML.split('<tr>').length-2,circuitRuleEntries.length);
for(const [term,href] of [['Toffoli-Hadamard','#presentation/tofhad'],['Real Clifford+CH','#theory/realch'],
  ['Selinger','#presentation/selinger'],['vacuum','#theory/cvvacuum'],['CNOT','#presentation/cnotcat']]){
  location.hash='#sets?q='+encodeURIComponent(term);route();
  assert($('#results').innerHTML.includes(href),term);
}
location.hash='#rules/families';route();
const directory=$('#rf-index-list').innerHTML;
assert(!directory.includes('#rules/allzx')&&!ruleFamilies.byId.has('allzx'));
valid(directory,'families');
const grouped=new Set();
let diagramTotal=0;
assert.equal(directory.split('class="rf-card"').length-1,ruleFamilies.byId.size);
assert.deepEqual([...ruleFamilies.byId.values()].filter(g=>g.key==='clifford').map(g=>g.id),['qubit','real','qutrit','prime','comfort','pauli','graphs']);
for(const g of ruleFamilies.byId.values()){
  assert(g.name&&g.sets.length,g.id);
  location.hash='#rules/'+g.id;
  assert.equal(directory.split('href="'+location.hash+'"').length,2,g.id);
  route();
  const shared=ruleFamilies.sharedGroup(g.id);
  const page=el.innerHTML, primary=(page.split(shared?'id="fr-results"':'class="rf-complete"')[1]||'').split('</table>')[0];
  valid(page,g.id);
  assert.doesNotMatch(page,/rf-related|Related results/,g.id);
  assert(page.includes('<h1>'+esc(shared?circuitFamilies.get(g.id).name:g.name)+'</h1>')&&page.includes('href="#rules/all"'),g.id);
  if(g.sets.some(s=>!s.role&&(!s.topic||s.topic.status==='complete')))assert(primary.includes('<h2>Completeness</h2>')&&primary.includes(shared?'class="fr-source"':'class="rf-view"'),g.id);
  assert(!primary.includes('<h3>Minimality</h3>')||!page.includes('<table'),g.id);
  if(page.includes('<h3>Minimality</h3>'))assert(page.indexOf('<h3>Minimality</h3>')>page.indexOf('</table>'),g.id);
  const previews=new Set(),counts=new Map();
  for(const match of page.matchAll(/<a class="card small ([^"]+)" data-sample [^>]+><div class="drawing">(.*?)<\/div>/gs)){
    const id=match[1],drawing=match[2].split('</title>').at(-1);
    counts.set(id,(counts.get(id)||0)+1);
    if(previews.has(drawing))assert(byPresentation.get(id).rows.every(row=>previews.has(catalogueDrawing(byPresentation.get(id),row).split('</title>').at(-1))),id+' duplicate example');
    previews.add(drawing);
  }
  for(const s of g.sets.filter(s=>s.rows.length))assert(counts.get(s.id)>0&&counts.get(s.id)<=3,s.id);
  for(const s of g.sets){
    assert(!grouped.has(s.id)&&ruleScopes[s.id],s.id);
    grouped.add(s.id);
    const target='href="'+s.href+'"';
    assert(page.includes(target),s.id);
    if(s.rows.length>3)assert(page.includes('aria-expanded="false" aria-controls="rules-'+s.id+'"'),s.id);
    if(s.role||['partial','context','obstruction'].includes(s.topic?.status)){
      assert(!primary.includes(target)&&page.includes(esc(ruleScopes[s.id])),s.id);
    }else{
      assert(primary.includes(target)&&primary.includes('href="#papers/'+s.paper+'/'+s.id+'"'),s.id);
    }
    for(const row of s.rows)assert(page.includes('href="'+catalogueLink(s,row)+'"'),s.id+' '+row[0]);
  }
  assert.doesNotMatch(page,/catalogue-guide|How are diagrams counted|Fully illustrated/,g.id);
  if(g.diagrams)assert(page.includes('Illustrated rules <span>'+g.diagrams+' diagrams</span>'),g.id);
  assert.equal(page.split('class="card small ').length-1,g.diagrams,g.id);
  if(shared){
    location.hash='#families/results/'+g.id;
    familyLanding(g.id);
    const graph=el.innerHTML;
    const sections=html=>html.split(/<div id="fr-(?:rules|results)" tabindex="-1">|<a class="fr-gallery"/).slice(1,3).map(s=>s.trim());
    assert(page.includes('aria-controls="fr-results"')&&graph.includes('aria-controls="fr-rules"'),g.id);
    assert.equal(sections(page).length,2,g.id);
    assert.deepEqual(sections(graph),sections(page).reverse(),g.id+' family sections differ');
    const observed=['qubit','real'].includes(g.id);
    assert.equal(graph.includes('class="fr-observation"'),observed,g.id);
    if(observed)for(const ref of ['2602.09874#page=15','2612.04550#page=12'])assert(graph.includes(ref),g.id+' '+ref);
  }
  diagramTotal+=g.diagrams;
}
// All editions, including the seven Lafont presentations, have a family.
assert.deepEqual(grouped,new Set(circuitById.keys()));
assert.equal(diagramTotal,circuitRowCount);
for(const [id,ids] of Object.entries({qubit:'selinger qubit makqubit orderedQ',real:'stabilizer real makreal orderedR',
  qutrit:'li qutrit',prime:'prime',cxr:'dyadic',cnot:'acr cnot dyadicx'})){
  assert.deepEqual(ruleFamilies.byId.get(id).sets.filter(s=>!s.role).map(s=>s.id),ids.split(' '));
}
location.hash='#rules/qutrit';route();
assert(el.innerHTML.includes('Complete at all widths')&&el.innerHTML.includes('one and two qutrits'));
location.hash='#rules/qubit';route();
assert(el.innerHTML.includes('Independent with structural swaps')&&el.innerHTML.includes('Minimum size with structural swaps'));
assert(el.innerHTML.includes('Adjacent CZ')&&el.innerHTML.includes('Structural swaps'));
console.log(ruleFamilies.byId.size,'families, one home per presentation, scoped results and',diagramTotal,'diagrams passed.');
location.hash='#rules/all';route();
const gallery=$('#results').innerHTML;
valid(gallery,'gallery');
for(const href of new Set([...links,...visibleLinks]))
  assert.equal(gallery.includes('href="'+href+'"'),visibleLinks.has(href),href);
for(const id of ['tofhad','bst','cnotcat','affcubic']){
  const s=byPresentation.get(id);
  location.hash=catalogueLink(s,s.rows.at(-1));route();
  assert(document.title.startsWith(s.name));
}
console.log(catalogueEntries.length,'catalogue entries,',links.size,'diagram links,',new Set(catalogueEntries.map(s=>s.paper)).size,'sources');
for(const c of coverageLabels)console.log(c,catalogueEntries.filter(s=>s.coverage===c).length);
// Exercise the deferred path separately from the no-observer fallback above.
// Full and filtered galleries must hydrate to exactly the original HTML.
{
  const root=$('#results'),listeners=new Map();
  let active,groups;
  const collect=markup=>markup.split('<section class="group">').slice(1).map(section=>{
    const boxes=Array.from(section.matchAll(/<div class="drawing">(.*?)<\/div>/gs),
      ([,svg])=>({innerHTML:svg,firstChild:!!svg}));
    return {boxes,style:{},querySelectorAll(selector){assert.equal(selector,'.drawing');return boxes}};
  });
  const hydrated=()=>{
    const boxes=groups.flatMap(g=>g.boxes);
    let i=0;
    return root.innerHTML.replace(/<div class="drawing">.*?<\/div>/gs,
      ()=>'<div class="drawing">'+boxes[i++].innerHTML+'</div>');
  };
  root.querySelectorAll=selector=>{
    assert.equal(selector,'.group');
    groups=collect(root.innerHTML);
    return groups;
  };
  root.addEventListener=window.addEventListener=(name,fn)=>{
    assert(!listeners.has(name),name);
    listeners.set(name,fn);
  };
  root.removeEventListener=window.removeEventListener=(name,fn)=>{
    assert.equal(listeners.get(name),fn);
    listeners.delete(name);
  };
  class Observer{
    constructor(notify){this.notify=notify;this.targets=new Set();active=this}
    observe(group){this.targets.add(group)}
    unobserve(group){this.targets.delete(group)}
    disconnect(){this.targets.clear()}
  }
  location.hash='#rules/all?q=CNOT';route();
  const cnot=root.innerHTML;
  globalThis.IntersectionObserver=Observer;
  location.hash='#rules/all';route();
  const first=groups.flatMap(g=>g.boxes).filter(b=>b.innerHTML).length;
  assert(first>0&&first<=18,'Keep first-draw work bounded');
  assert.equal(groups.flatMap(g=>g.boxes).length,circuitRowCount);
  for(const href of visibleLinks)assert(root.innerHTML.includes('href="'+href+'"'),href);
  const keydown=listeners.get('keydown');
  keydown({key:'End',target:{closest:()=>true}});
  assert(groups.every(g=>!g.style.contentVisibility));
  keydown({key:'End',target:{closest:()=>null}});
  assert(groups.every(g=>g.style.contentVisibility==='visible'));
  assert.equal(groups.flatMap(g=>g.boxes).filter(b=>b.innerHTML).length,first);
  const end=groups.at(-1),middle=groups.at(-2);
  active.notify([{isIntersecting:true,target:end},{isIntersecting:false,target:middle}]);
  assert(end.boxes.every(b=>b.innerHTML)&&middle.boxes.every(b=>!b.innerHTML));
  listeners.get('focusin')({target:{closest:()=>middle}});
  assert(middle.boxes.every(b=>b.innerHTML));
  listeners.get('beforeprint')();
  assert.equal(active.targets.size,0);
  assert.equal(hydrated(),gallery);
  const search=value=>$('input[type=search]').oninput({target:{value}});
  search('CNOT');
  const stale=active,old=groups.at(-1);
  search('C11');
  assert.equal(stale.targets.size,0);
  assert.equal(listeners.size,0);
  stale.notify([{target:old,isIntersecting:true}]);
  assert(old.boxes.every(b=>!b.innerHTML));
  assert(root.innerHTML.includes('#rule/prime/C11')&&!root.innerHTML.includes('<div class="drawing"></div>'));
  search('CNOT');
  for(const target of groups.slice().reverse())active.notify([{target,isIntersecting:true}]);
  assert.equal(hydrated(),cnot);
  search('');
  listeners.get('keydown')({key:'ArrowDown',metaKey:true,target:{closest:()=>null}});
  assert(groups.every(g=>g.style.contentVisibility==='visible'));
  listeners.get('keydown')({key:'f',metaKey:true});
  assert.equal(hydrated(),gallery);
  window.scrollY=52000;
  location.hash='#presentation/tofhad';route();
  let restored;
  window.scrollTo=(x,y)=>{restored=y};
  location.hash='#rules/all';route();
  assert.equal(restored,52000);
  assert(groups.every(g=>g.style.contentVisibility==='visible'));
  // Restore collapsed groups and mobile filter visibility before measuring
  // the gallery. The two directories must not share the detail scroll slot.
  const queryAll=el.querySelectorAll;
  for(const directory of ['#rules/families','#sets']){
    search('CNOT');
    let expanded='false';
    const toggle={getAttribute:()=> 'rules-qubit',setAttribute:(key,value)=>{expanded=value}};
    el.querySelectorAll=selector=>selector.startsWith('.rules-toggle')?[toggle]:[];
    $('aside').classList={contains:()=>true};
    window.scrollY=12780;
    location.hash=directory;route();
    assert(el.innerHTML.includes('href="#rules/all?q=CNOT">← Circuit rules</a>'));
    expanded='true';
    location.hash='#rules/all?q=CNOT';route();
    assert.equal(restored,12780);
    assert.equal(expanded,'false');
    assert(el.innerHTML.includes('aria-expanded="true" aria-controls="catalogue-filters"'));
    assert(groups.every(g=>g.style.contentVisibility==='visible'));
    assert(groups.some(g=>g.boxes.some(b=>!b.innerHTML)));
  }
  el.querySelectorAll=queryAll;
  search('CNOT');
  location.hash='#home';route();
  assert.equal(active.targets.size,0);
  assert.equal(listeners.size,0);
  console.log('Progressive diagrams, focus, print, search replacement and route cleanup passed.');
}
`,sandbox);
if(process.argv.includes('--finite')){
  const data=vm.runInContext(`JSON.stringify([...moreSets,{id:'realch',rules:byPresentation.get('realch').rows,expansions:{'−I@01234':'CCCZ0123'}}])`,sandbox);
  // Cross-check qubit instances against the existing independent simulator.
  const source=`
import sys,json,re,verify_rules
checked=0
for s in json.load(sys.stdin):
    for code,name,n,lhs,rhs,*notes in s['rules']:
        def expand(word):
            word = ' '.join(s.get('expansions', {}).get(t,t) for t in word.split())
            return re.sub(r'K([01])',r'w7 H\\1',word.replace('#i³','w6').replace('#i⁴','w8'))
        instances=[(expand(lhs),expand(rhs))]
        if s['id']=='bst' and code=='C1':
            instances=[('w '+a,a+' w') for a in ('H0','H1','S0','S1','T0','T1','CZ01')]
        if s['id']=='bst' and code=='C2':
            instances=[(a+'0 '+b+'1',b+'1 '+a+'0') for a in 'HST' for b in 'HST']
        for left,right in instances:
            verify_rules.check([code,name,n,left,right],2)
            checked+=1
print(checked,'discrete instances checked on all basis inputs, retaining phase.')
`;
  require('node:child_process').execFileSync('python3',['-c',source],{input:data,stdio:['pipe','inherit','inherit']});
}
