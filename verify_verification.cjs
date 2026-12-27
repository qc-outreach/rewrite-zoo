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
// Public EquaCert v1.0.0. Record provenance separately from the later PRs.
// Table 1 groups several Zoo entries under a single source result.
const release='3e47983c4cf53e3f85b8d48f6071206b7d050ea1';
const releaseRows={
  selinger:6,prime:7,stabilizer:8,acr:9,affine0:10,affine:10,affquadratic:10,affcubic:10,
  bst:11,bscs:12,realch:13,tofhad:14,integral:14,li:15,
  qubit:16,real:16,qutrit:16,cs:16,ct:16,cnot:16,rev:'§6'
};
const archiveURL='https://doi.org/10.5281/zenodo.24562505';
const reviewURL=id=>'https://arxiv.org/pdf/2612.27300v1#page='+(id==='rev'?18:10);


function load(base,includeSync=true){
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
    if(!includeSync&&file.endsWith('verification-sync.js'))continue;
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
      const archived=Object.hasOwn(releaseRows,id);
      const approved=a?.revision===pin.revision&&a.review?.startsWith(repo+'/pull/')&&a.merge?.startsWith(repo+'/commit/');
      assert.equal(pv.state(id,kind),archived||approved?'human':'machine',claim);
      if(archived){
        assert.match(pv.mark(id,kind),/Human reviewed/,claim);
        const locator=id==='rev'?'§6':'Table 1, row '+releaseRows[id];
        assert(evidence.includes(locator),claim+' review source');
      }
      assert(evidence.includes(esc(kind==='minimal'?p.independence:p.scope)),claim);
      const urls=[];
      for(const path of [p.agda,p.lean].flat().filter(Boolean)){
        assert.match(path,/^(?:Agda\/[\w+./-]+\.agda|Lean\/[\w+./-]+\.lean)#L[1-9]\d*$/,claim);
        const file=kind==='minimal'&&path.startsWith('Lean/')?
          'Lean/QCert/Minimality/Theorems.lean#L'+independence[id]:path;
        urls.push(repo+'/blob/'+pin.revision+'/'+file);
      }
      if(pin.run)urls.push(repo+'/actions/runs/'+pin.run);
      if(archived)urls.push(reviewURL(id),archiveURL);
      else if(approved)urls.push(a.review,a.merge);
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

function isolated(copy,esc){
  return vm.runInNewContext(read('verification.js')+'\nproofStatus',{proofRecords:copy,esc,URL});
}

function checkRelease({proofRecords:records,esc}){
  const review=records.releaseReview;
  assert.equal(records.sources.archive.revision,release);
  assert.equal(review.revision,release);
  assert.deepEqual({...review.complete},releaseRows);
  assert.deepEqual({...review.minimal},Object.fromEntries(Object.keys(independence).map(id=>[id,16])));
  // Strip any PR decisions to test historical evidence on its own.
  const baseline=JSON.parse(JSON.stringify(records));
  baseline.approvals={};
  const pv=isolated(baseline,esc);
  assert.match(pv.legend(),/Human reviewed/);
  const old=known.archive.split(' ');
  const newer=Object.keys(records.results).filter(id=>!old.includes(id));
  assert.equal(old.length,21);
  assert.equal(newer.length,9);
  for(const id of old)assert.equal(pv.state(id),'human',id);
  for(const id of Object.keys(independence))assert.equal(pv.state(id,'minimal'),'human',id);
  for(const id of newer){
    assert.equal(pv.state(id),'machine',id);
    assert.equal(pv.state(id,'minimal'),'none',id);
    assert.doesNotMatch(pv.details(id,'complete',0),/zenodo\.24562505|2612\.27300v1/,id);
  }
  // An entry in one list cannot promote the other claim. Run the tests on
  // a fresh copy so both live lookups and precomputed status maps are covered.
  function trial(change){
    const copy=JSON.parse(JSON.stringify(baseline));
    change(copy);
    return isolated(copy,esc);
  }
  function unreviewed(test,id,kind){
    assert.equal(test.state(id,kind),'machine',id+' '+kind);
    const urls=links(test.details(id,kind,0));
    assert(!urls.includes(archiveURL)&&!urls.includes(reviewURL(id)),id);
  }
  const wrongSource=trial(c=>{c.releaseReview.complete.makqubit=16});
  unreviewed(wrongSource,'makqubit','complete');
  const noIndependence=trial(c=>delete c.results.qubit.independence);
  assert.equal(noIndependence.state('qubit','minimal'),'none');
  assert.deepEqual(links(noIndependence.details('qubit','minimal',0)),[]);
  const noMinimal=trial(c=>delete c.releaseReview.minimal.qubit);
  unreviewed(noMinimal,'qubit','minimal');
  assert.equal(noMinimal.state('qubit'),'human');
  assert.equal(noMinimal.state('qutrit','minimal'),'human');
  const oneMissing=trial(c=>delete c.releaseReview.complete.affcubic);
  assert.equal(oneMissing.state(phases),'machine');
  const noComplete=trial(c=>delete c.releaseReview.complete.qubit);
  unreviewed(noComplete,'qubit','complete');
  assert.equal(noComplete.state('qubit','minimal'),'human');
  for(const test of [
    trial(c=>{c.releaseReview.revision='a'.repeat(40)}),
    trial(c=>{c.sources.archive.revision='b'.repeat(40)})
  ]){
    for(const kind of ['complete','minimal'])unreviewed(test,'qubit',kind);
    unreviewed(test,'rev','complete');
  }
}

function checkReviews({proofRecords:records,esc}){
  // Test simulated approvals in a fresh sandbox. Real approvals in the
  // published registry must neither influence these cases nor be modified.
  const copy=JSON.parse(JSON.stringify(records));
  delete copy.releaseReview;
  const approvals=copy.approvals={};
  const pv=isolated(copy,esc);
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
    const complete=!results[id].indexedOnly&&(fixed[id]?w===fixed[id]:w<=(through[id]||Infinity));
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
    if(entry.role||(entry.topic&&entry.topic.status!=='complete')){
      assert.equal(mark,'',id);
      continue;
    }
    checkMark(mark,id,'complete',0,pv.state(id));
    if(pv.state(id)!=='none')ids.add(id);
  }
  const inFamilyOnly=[];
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
  const complete=html=>marks(html).filter(tag=>tag.includes('data-proof-kind="complete"'));
  function checkSources(html,page){
    // Both inline locators and table cells are citations. Their containers
    // must stay badge-free even when a paper has several distinct proofs.
    for(const [source] of html.matchAll(/<(td|div|p) (?:class="(?:fr-source|result-source|paper-locator|zg-cite)"|data-label="Source")[^>]*>[\s\S]*?<\/\1>/g)){
      assert.equal(marks(source).length,0,page+' verification on citation');
    }
    assert(!/class="(?:rules-source|ml-ref)"[^>]*>[^<]*<\/(?:a|span)>\s*(?:<\/(?:span|a)>\s*)?<button[^>]*data-proof-id=/.test(html),page+' verification after citation');
  }
  function checkClifford(html,id){
    // The two green icons can look identical. Verify their actual targets,
    // claim boundaries and order in the same cell, independently of colour.
    const cell=Array.from(html.matchAll(/<td\b[^>]*>([\s\S]*?)<\/td>/g),m=>m[1])
      .find(td=>td.includes('data-proof-id="'+id+'"'));
    assert(cell,id+' missing claim cell');
    const tags=marks(cell);
    assert.equal(tags.length,2,id);
    checkMark(tags[0],id,'complete',0,pv.state(id));
    checkMark(tags[1],id,'minimal',0,pv.state(id,'minimal'));
    const text=cell.replace(/<button\b[^>]*data-proof-id=[\s\S]*?<\/button>/g,' | ')
      .replace(/<[^>]+>/g,'').replace(/\s+/g,' ').trim();
    assert.equal(text,'Complete at all widths. | Independent with structural swaps. |',id);
  }
  for(const s of catalogueEntries){
    const html=navigate(s.href);
    checkSources(html,s.href);
    const id=aliases[s.id]||s.id;
    if(s.role||(s.topic&&s.topic.status!=='complete'))assert.deepEqual(marks(html),[],s.id);
    else checkMark(complete(html).join(''),id,'complete',0,pv.state(id));
  }
  // Papers can contain unverified siblings and results outside the gallery.
  for(const [paper,ids] of Object.entries({
    makary:'makqubit makreal orderedQ orderedR',dyadic:'cxr dyadic',equa:'rev integral',rig:'rigperm'
  })){
    const tags=complete(navigate('#papers/'+paper)).filter(tag=>!/pv-none/.test(tag));
    const original=tags.map(tag=>tag.match(/data-proof-id="([^"]+)"/)[1])
      .filter(id=>!proofRecords.results[id].indexedOnly);
    assert.deepEqual(original.sort(),ids.split(' ').sort(),paper);
  }
  // The same odd-prime result is also visible at p = 3. Count it once.
  const rows=Array.from(circuitFamilies.keys()).flatMap(id=>{
    const html=navigate(familyResultsURL(id));
    checkSources(html,id);
    if(['qubit','real'].includes(id))checkClifford(html,id);
    return complete(html);
  });
  const checked=rows.filter(tag=>!/pv-none/.test(tag)).map(tag=>tag.match(/data-proof-id="([^"]+)"/)[1]);
  assert.deepEqual([...new Set(checked)].sort(),Object.keys(proofRecords.results).sort());
  assert(navigate('#map/papers').includes('<strong>Completeness results by verification status</strong>'));
  const summary=$('.paper-list').innerHTML;
  for(const [info] of summary.matchAll(/<span class="paper-info">[\s\S]*?<\/span>\s*<\/span>/g)){
    assert(!info.includes('class="pv-count '),'verification counts belong with results, not author names');
  }
  for(const [tag,k] of summary.matchAll(/<span class="pv-count pv-(\w+)"[^>]*>/g)){
    const [,label,n]=tag.match(/aria-label="((\d+) [^"]+)"/);
    const status={none:'unverified',machine:'machine-verified',human:'human-reviewed'}[k];
    assert.equal(label,n+' '+status+' completeness '+(n==='1'?'result':'results')+
      (k==='machine'?' awaiting human approval':''));
    assert(tag.includes('title="'+label+'"'));
  }
  const counts={human:0,machine:0};
  for(const [,state,n] of summary.matchAll(/class="pv-count pv-(machine|human)"[^>]+aria-label="(\d+) /g)){
    counts[state]+=Number(n);
  }
  // Some results are listed only by family. Compare the summary to the
  // actual badges on the associated paper pages, including future results.
  const expected={human:0,machine:0};
  for(const [,url] of summary.matchAll(/class="paper-item" href="([^"]+)"/g)){
    const html=navigate(url);
    checkSources(html,url);
    for(const tag of complete(html)){
      const state=tag.match(/pv-(human|machine)\b/)?.[1];
      if(state)expected[state]++;
    }
  }
  assert.deepEqual(counts,expected);
  assert(counts.human+counts.machine>=30);
  navigate('#map/matrix');
  const matrices=$('#ml-list').innerHTML;
  checkSources(matrices,'matrix index');
  assert(complete(matrices).length);
  navigate(base?'#rules':'#rules/all');
  checkSources($('#results').innerHTML,'rule gallery');
  if(!base)checkSources(navigate('#explore/qubit'),'search result');
  for(const [path,line] of [['ct/2',244],['cs/3',250]]){
    navigate('#map/'+path+'?claim=minimal');
    const info=$('#mapInfo').innerHTML;
    assert.equal(marks(info).length,0);
    assert(info.includes('Theorems.lean#L'+line),path);
  }
  // Only the main site has the by-family Rules directory.
  if(!base)for(const id of Object.keys(independence)){
    const html=navigate('#rules/'+id);
    checkSources(html,'#rules/'+id);
    if(['qubit','real'].includes(id))checkClifford(html,id);
    const tags=marks(html).filter(tag=>tag.includes('data-proof-kind="minimal"'));
    assert.equal(tags.length,1,id);
    checkMark(tags[0],id,'minimal',0,pv.state(id,'minimal'));
  }
}

function checkSync({proofRecords:live,proofStatus:pv,circuitFamilies},baseline){
  const feed=require('./scripts/sync-equacert.cjs').current();
  const original=baseline.proofRecords;
  assert.deepEqual(JSON.parse(JSON.stringify(live.releaseReview)),JSON.parse(JSON.stringify(original.releaseReview)));
  for(const id of Object.keys(original.results)){
    for(const kind of ['complete','minimal']){
      if(baseline.proofStatus.state(id,kind)==='human'){
        assert.equal(pv.state(id,kind),'human',id);
        assert.deepEqual(links(pv.details(id,kind,0)),links(baseline.proofStatus.details(id,kind,0)),id);
      }
    }
  }
  for(const kind of ['complete','minimal'])for(const [id,p] of Object.entries(feed[kind])){
    assert(circuitFamilies.get(p.family).items.includes(id),id);
    assert.match(p.revision,/^[a-f0-9]{40}$/);
    assert(Number.isSafeInteger(p.run)&&p.run>0);
    if(live.approvals[id]?.[kind]&&live.approvals[id][kind].revision!==p.revision)continue;
    const record=kind==='complete'?live.results[id]:live.indexedMinimal[id];
    assert.equal(live.sources[record.source].revision,p.revision,id);
    assert.equal(live.sources[record.source].run,p.run,id);
    const evidence=pv.details(id,kind,0),urls=links(evidence);
    assert(urls.includes(repo+'/actions/runs/'+p.run),id);
    for(const file of [p.agda,p.lean,...(p.lemmas||[]).map(l=>l.agda)].filter(Boolean)){
      assert(urls.includes(repo+'/blob/'+p.revision+'/'+file),file);
    }
    if(p.lemmas)assert.match(evidence,/<details><summary>Other machine-checked statements/);
    if(!live.approvals[id]?.[kind])assert.equal(pv.state(id,kind),'machine',id);
    if(record.indexedOnly)assert.equal(pv.state(id,kind,1),'none',id);
  }
  for(const group of Object.values(known)){
    for(const id of group.split(' '))if(original.results[id].source!=='archive'&&!live.approvals[id]?.complete)
      assert(feed.complete[id],id+' missing from EquaCert');
  }
}
for(const base of ['','preview/']){
  // Test all historical claims separately, including when the feed fails to load.
  const baseline=load(base,false);
  checkRelease(baseline);
  checkReviews(baseline);
  checkWidths(baseline);
  checkCatalogue(baseline);
  checkRegistry(baseline);
  checkRoutes(baseline,base);
  const live=load(base);
  checkSync(live,baseline);
  checkReviews(live);
  checkWidths(live);
  checkRoutes(live,base);
  console.log(base+'index.html: review pins, fallback, live evidence, catalogue and width checks passed.');
}
