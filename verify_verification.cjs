'use strict';
// Run with Node 18+. These offline checks exercise which evidence the Zoo
// presents for each claim. They do not execute the linked Agda or Lean proofs.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const repo='https://github.com/qc-outreach/EquaCert';
const read=file=>fs.readFileSync(file,'utf8');
const links=html=>Array.from(html.matchAll(/\shref="([^"]+)"/g),m=>m[1]).sort();
const known={
  archive:'acr affcubic affine affine0 affquadratic bscs bst cnot cs ct integral li prime qubit qutrit real realch rev selinger stabilizer tofhad',
  '09':'controlledonewire','10':'rigperm','11':'cxr dyadic','12':'cnotcat','13':'makqubit makreal orderedQ orderedR'
};
// These declarations prove independence. Earlier Lean declarations in the
// same file establish completeness instead.
const independence={qubit:224,real:227,qutrit:230,ct:234,cs:237,cnot:240};
const aliases={dyadic:'cxr',dyadicx:'dyadic',affcore:'affine0',afflinear:'affine'};
const phases='affine affquadratic affcubic';

function load(base){
  const nodes=new Map(),location={hash:'#map/papers'};
  function get(key){
    if(!nodes.has(key))nodes.set(key,{querySelector:get,querySelectorAll:()=>[],
      value:'',clientWidth:320,innerHTML:'',addEventListener(){},setAttribute(){},insertAdjacentHTML(){},
      focus(){},scrollIntoView(){}});
    return nodes.get(key);
  }
  const ctx=vm.createContext({console,URL,URLSearchParams,location,document:get('document'),layoutChoice:'dawn',
    history:{replaceState(a,b,hash){location.hash=hash}},window:{addEventListener(){},scrollTo(){}}});
  const shell=read(base+'index.html');
  for(const [,file] of shell.matchAll(/<script defer src="(.+?)\?/g)){
    vm.runInContext(read(base+file),ctx,{filename:file});
  }
  return vm.runInContext('({proofStatus,proofRecords,LANDSCAPE,mapStatus,catalogueEntries,theories,esc,$,circuitFamilies,familyResultsURL,'+
    'navigate(hash){location.hash=hash;route();return el.innerHTML}})',ctx);
}

function checkRegistry({proofRecords:records,proofStatus:pv,esc}){
  const {sources,results,approvals}=records;
  const ids=Object.keys(results).sort();
  assert.equal(ids.length,30);
  assert.deepEqual(ids,Object.values(known).flatMap(group=>group.split(' ')).sort());
  assert.deepEqual(ids.filter(id=>results[id].independence),Object.keys(independence).sort());
  for(const [key,group] of Object.entries(known)){
    const pin=sources[key];
    assert.match(pin.revision,/^[0-9a-f]{40}$/);
    if(key!=='archive')assert(Number.isSafeInteger(pin.run)&&pin.run>0,key);
    for(const id of group.split(' '))assert.equal(results[id].source,key,id);
  }
  for(const id of ids){
    const p=results[id],pin=sources[p.source];
    assert(p.title&&p.scope&&p.agda,id);
    for(const kind of ['complete','minimal']){
      const evidence=pv.details(id,kind,0);
      if(kind==='minimal'&&!independence[id]){
        assert.equal(pv.state(id,kind),'none',id);
        assert.deepEqual(links(evidence),[],id);
        continue;
      }
      const claim=id+' '+kind,a=approvals[id]?.[kind];
      const approved=a?.revision===pin.revision&&a.review?.startsWith(repo+'/pull/')&&a.merge?.startsWith(repo+'/');
      assert.equal(pv.state(id,kind),approved?'human':'machine',claim);
      assert(evidence.includes(esc(kind==='minimal'?p.independence:p.scope)),claim);
      const urls=[];
      for(const path of [p.agda,p.lean].flat().filter(Boolean)){
        assert.match(path,/^(?:Agda\/[\w+./-]+\.agda|Lean\/[\w+./-]+\.lean)#L[1-9]\d*$/,claim);
        const file=kind==='minimal'&&path.startsWith('Lean/')?
          'Lean/QCert/Minimality/Theorems.lean#L'+independence[id]:path;
        urls.push(repo+'/blob/'+pin.revision+'/'+file);
      }
      if(pin.run)urls.push(repo+'/actions/runs/'+pin.run);
      if(approved)urls.push(a.review,a.merge);
      assert.deepEqual(links(evidence),urls.map(esc).sort(),claim);
    }
  }
  for(const id of ['rigcontrol','rigunitary','rigmodal','rigdiscrete','rigv','exactqc','unknown','constructor']){
    assert.equal(pv.state(id),'none',id);
    assert.deepEqual(links(pv.details(id,'complete',0)),[],id);
  }
  for(const id of ['makqubit','makreal','orderedQ','orderedR','cxr','dyadic','cnot']){
    assert.match(pv.details(id,'complete',0),/minimum number of rules is a separate claim/i);
    assert.equal(pv.state(id,'minimum'),'none',id);
    assert.deepEqual(links(pv.details(id,'minimum',0)),[],id);
  }
}

function checkReviews({proofRecords:records,esc}){
  // Test simulated approvals in a fresh sandbox. Real approvals in the
  // published registry must neither influence these cases nor be modified.
  const copy=JSON.parse(JSON.stringify(records));
  const approvals=copy.approvals={};
  const pv=vm.runInNewContext(read('verification.js')+'\nproofStatus',{proofRecords:copy,esc,URL});
  const revision=copy.sources.archive.revision;
  const review=repo+'/pull/123#pullrequestreview-456',merge=repo+'/commit/'+'b'.repeat(40);
  const approved={revision,review,merge};
  for(const trial of [{},{revision,merge},{revision,review},{review,merge},
      {...approved,revision:'a'.repeat(40)},{...approved,review:'https://example.org/review'},
      {...approved,merge:'https://example.org/merge'},{...approved,merge:review},
      {...approved,review:repo+'/pull/123'},{...approved,merge:repo+'/commit/1234'},approved]){
    approvals.qubit={complete:trial};
    const expected=trial===approved?'human':'machine';
    assert.equal(pv.state('qubit'),expected);
    const targets=links(pv.details('qubit','complete',0));
    for(const url of [review,merge])assert.equal(targets.includes(url),expected==='human');
    assert.equal(pv.state('qubit','minimal'),'machine');
    assert.equal(pv.state('real'),'machine');
  }
  approvals.ct={minimal:approved};
  assert.equal(pv.state('ct','minimal',1),'human');
  assert.equal(pv.state('ct','minimal',2),'none');
  assert.equal(pv.state('ct','complete',2),'machine');
  for(const id of ['affine','affquadratic','affcubic']){
    assert.equal(pv.state(phases),'machine');
    approvals[id]={complete:approved};
  }
  assert.equal(pv.state(phases),'human');
  copy.sources.archive.revision='c'.repeat(40);
  assert.equal(pv.state('qubit'),'machine','Changing a pin invalidates the old approval');
}

function checkMark(html,id,kind,w,state){
  const key=[id,kind,w].join('/');
  assert.equal((html.match(/data-proof-id=/g)||[]).length,1,key);
  assert(html.includes('data-proof-id="'+id+'"'),key);
  assert(html.includes('data-proof-kind="'+kind+'"'),key);
  assert(html.includes('data-proof-width="'+w+'"'),key);
  assert(html.includes('pv-'+state),key);
  assert.match(html,/aria-label="[^"]+"/,key);
  assert.doesNotMatch(html,/undefined|NaN|\[object Object\]/,key);
}

function checkWidths({proofStatus:pv,proofRecords:{results},LANDSCAPE,mapStatus}){
  for(const w of [-1,1.5,NaN])assert.equal(pv.state('qubit','complete',w),'none');
  const fixed={bst:2,bscs:3,tofhad:3,integral:3};
  const through={ct:2,cs:3,rev:4};
  for(const id of Object.keys(results))for(const w of [1,2,3,4,5,8]){
    const complete=fixed[id]?w===fixed[id]:w<=(through[id]||Infinity);
    const minimal=!!independence[id]&&w<=({ct:1,cs:2,qutrit:2}[id]||Infinity);
    for(const [kind,ok] of Object.entries({complete,minimal})){
      const message=[id,kind,w].join('/');
      assert.equal(pv.state(id,kind,w)!=='none',ok,message);
      if(!ok)assert.deepEqual(links(pv.details(id,kind,w)),[],message);
    }
    if(id==='rev'&&complete){
      const declarations=links(pv.details('rev','complete',w)).filter(url=>url.includes('/blob/'));
      assert.equal(declarations.length,2);
      for(const path of [results.rev.agda[w-1],results.rev.lean[w-1]]){
        assert(declarations.some(url=>url.endsWith('/'+path)),path);
      }
    }
  }
  for(const m of LANDSCAPE)for(const kind of ['complete','minimal'])for(const w of [1,2,3,4,5]){
    const html=pv.byWidth(m,w,kind,true);
    const id=({ch:'realch',affine:phases})[m.id]||m.id;
    if(mapStatus(m,w,kind)==='yes')checkMark(html,id,kind,w,pv.state(id,kind,w));
    else assert.equal(html,'',[id,kind,w].join('/'));
  }
  // The combined phase-affine row must include each of the three proofs.
  const aggregate=links(pv.details(phases,'complete',3));
  for(const id of phases.split(' '))assert(aggregate.some(url=>url.endsWith('/'+results[id].agda)),id);
}

function checkCatalogue({proofStatus:pv,catalogueEntries,theories}){
  const entries=[...catalogueEntries.filter(s=>s.kind!=='topic'),...theories.map(t=>({id:t.id,topic:t}))];
  const ids=new Set();
  for(const entry of entries){
    const id=aliases[entry.id]||entry.id;
    assert.equal(pv.edition(entry.id),id);
    const mark=pv.forEntry(entry.id,true);
    if(entry.id==='lafont'||(entry.topic&&entry.topic.status!=='complete')){
      assert.equal(mark,'',id);
      continue;
    }
    checkMark(mark,id,'complete',0,pv.state(id));
    if(pv.state(id)!=='none')ids.add(id);
  }
  const inFamilyOnly=['integral','orderedQ','orderedR'];
  const expected=Object.values(known).flatMap(s=>s.split(' ')).filter(id=>!inFamilyOnly.includes(id));
  assert.deepEqual([...ids].sort(),expected.sort());
  assert.match(pv.forEntry('controlledonewire'),/3\.33/);
  assert.match(pv.forEntry('cnotcat'),/C\.26/);
  const selected=[{id:'dyadic'},{id:'dyadicx'},{id:'rigperm'},{id:'rigunitary'},
    {id:'rigv',topic:{status:'partial'}}];
  const counts={};
  for(const id of ['cxr','dyadic','rigperm','rigunitary']){
    const k=pv.state(id);
    counts[k]=(counts[k]||0)+1;
  }
  const summary=pv.summary(selected);
  assert.equal((summary.match(/class="pv-count /g)||[]).length,Object.keys(counts).length);
  for(const [k,n] of Object.entries(counts))assert.match(summary,new RegExp('pv-count pv-'+k+'".*?aria-label="'+n+' '));
}

function checkRoutes({catalogueEntries,navigate,proofStatus:pv,proofRecords,$,circuitFamilies,familyResultsURL},base){
  const marks=html=>html.match(/<button\b[^>]*data-proof-id="[^"]+"[^>]*>/g)||[];
  for(const s of catalogueEntries){
    const html=navigate(s.href);
    const id=aliases[s.id]||s.id;
    if(s.id==='lafont'||(s.topic&&s.topic.status!=='complete'))assert.deepEqual(marks(html),[],s.id);
    else checkMark(html,id,'complete',0,pv.state(id));
  }
  // Papers can contain unverified siblings and results outside the gallery.
  for(const [paper,ids] of Object.entries({
    makary:'makqubit makreal orderedQ orderedR',dyadic:'cxr dyadic',equa:'rev integral',rig:'rigperm'
  })){
    const tags=marks(navigate('#papers/'+paper)).filter(tag=>!/pv-none/.test(tag));
    assert.deepEqual(tags.map(tag=>tag.match(/data-proof-id="([^"]+)"/)[1]).sort(),ids.split(' ').sort(),paper);
    for(const tag of tags)assert.match(tag,/data-proof-kind="complete"/);
  }
  // The same odd-prime result is also visible at p = 3. Count it once.
  const rows=Array.from(circuitFamilies.keys()).flatMap(id=>marks(navigate(familyResultsURL(id))));
  const checked=rows.filter(tag=>!/pv-none/.test(tag)).map(tag=>tag.match(/data-proof-id="([^"]+)"/)[1]);
  assert.deepEqual([...new Set(checked)].sort(),Object.keys(proofRecords.results).sort());
  navigate('#map/papers');
  const summary=$('.paper-list').innerHTML;
  const counts=Array.from(summary.matchAll(/class="pv-count pv-(machine|human)"[^>]+aria-label="(\d+) /g),m=>Number(m[2]));
  assert.equal(counts.reduce((sum,n)=>sum+n,0),30);
  for(const [path,line] of [['ct/2',244],['cs/3',250]]){
    navigate('#map/'+path+'?claim=minimal');
    const info=$('#mapInfo').innerHTML;
    assert.equal(marks(info).length,0);
    assert(info.includes('Theorems.lean#L'+line),path);
  }
  // Only the main site has the by-family Rules directory.
  if(!base)for(const id of Object.keys(independence)){
    const tags=marks(navigate('#rules/'+id)).filter(tag=>tag.includes('data-proof-kind="minimal"'));
    assert.equal(tags.length,1,id);
    checkMark(tags[0],id,'minimal',0,pv.state(id,'minimal'));
  }
}

for(const base of ['','preview/']){
  const site=load(base);
  checkReviews(site);
  checkWidths(site);
  checkCatalogue(site);
  checkRegistry(site);
  checkRoutes(site,base);
  console.log(base+'index.html: 30 distinct results, 6 independence claims, review pins, catalogue and width checks passed.');
}
