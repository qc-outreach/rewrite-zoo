'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const {sync,empty,render,manual}=require('./sync-equacert.cjs');
const repository={full_name:'qc-outreach/EquaCert'};
const run=(id,change={})=>({id,repository,head_repository:repository,head_sha:'a'.repeat(40),
  head_branch:'extend/14-test',event:'push',workflow_id:468293310,path:'.github/workflows/typed.yml',
  status:'completed',conclusion:'success',...change});
const job=r=>({name:'agda',head_sha:r.head_sha,run_id:r.id,status:'completed',conclusion:'success',
  steps:['Validate proof references and the typed module index','Check proofs with safe mode enabled']
    .map(name=>({name,conclusion:'success'}))});
const agda={name:'complete',url:'https://github.com/qc-outreach/EquaCert/blob/'+'b'.repeat(40)+'/Agda/Typed/Test.agda#L10'};
const entry={family:'iwama',result:'iwama',kind:'completeness',title:'Example',scope:'Test scope',agda};
const pilot={...entry,kind:'pilot',result:null,title:'A related lemma'};
const source=(runs,claims=[entry])=>({runs:async()=>runs,proofs:async()=>claims,jobs:async r=>[job(r)]});
const first=async(rows=[entry])=>(await sync(empty(),source([run(5)],rows))).data;
function site(data){
  return vm.runInNewContext(render(data)+'\n'+fs.readFileSync('verification-data.js','utf8')+'\n'+
    fs.readFileSync('verification.js','utf8')+'\nproofStatus',{esc:s=>s});
}
test('uses the checked revision, links the evidence and never infers widths',async()=>{
  const data=await first([entry,pilot]),view=site(data);
  assert.equal(view.state('iwama'),'machine');
  assert.equal(view.state('iwama','complete',2),'none');
  assert.equal(view.state('iwama','minimal'),'none');
  const html=view.details('iwama','complete',0);
  assert(html.includes('blob/'+'a'.repeat(40)+'/Agda/Typed/Test.agda#L10'));
  assert(html.includes('/actions/runs/5'));
  assert(html.includes('<details><summary>Other machine-checked statements in this family (1)'));
  assert.equal(view.state('qubit'),'human');
  assert.equal(view.state('prime'),'human');
  assert.equal(view.state('qubit','minimal'),'human');
  assert.equal(view.state('ct','complete',3),'none');
});
test('a minimality proof alone is independent from completeness and minimum size',async()=>{
  const view=site(await first([{...entry,kind:'minimality'}]));
  assert.equal(view.state('iwama','minimal'),'machine');
  assert.equal(view.state('iwama'),'none');
  assert.equal(view.state('iwama','minimum'),'none');
  assert.match(view.details('iwama','minimal',0),/Test scope/);
  assert.equal(view.state('iwama','minimal',1),'none');
});
test('skips foreign runs, pending or failed runs, mismatches and invalid declarations',async()=>{
  for(const change of [{event:'pull_request'},{status:'queued'},{conclusion:'failure'},{conclusion:'cancelled'},
      {head_repository:{full_name:'other/EquaCert'}},{head_branch:'main'},{head_sha:'short'},
      {path:'unchecked.yml'},{workflow_id:1}]){
    const src=source([run(5,change)]);
    src.proofs=()=>assert.fail('untrusted run');
    assert.deepEqual((await sync(empty(),src)).data,empty());
  }
  for(const fields of [pilot,{kind:'soundness'},{kind:'group-order'},{kind:'matrix-presentation'},
      {result:null},{family:'qubit'},{result:'unknown'},{result:'constructor'},{scope:''},
      {agda:{...agda,url:agda.url.replace('github.com','example.org')}},
      {agda:{...agda,url:agda.url.replace('/Test','/../Test')}},
      {agda:{...agda,url:agda.url.replace('/Typed/','/Examples/')}}]){
    assert.deepEqual(await first([{...entry,...fields}]),empty());
  }
  assert.deepEqual(await first([entry,{...entry,scope:'Different width'}]),empty());
});
test('does not publish unverified Lean or interrupted Agda checks',async()=>{
  assert.deepEqual(await first([{...entry,lean:agda}]),empty());
  const r=run(5),src=source([r]);
  for(const patch of [{head_sha:'c'.repeat(40)},{run_id:3},{steps:[]},{conclusion:'skipped'}]){
    await assert.rejects(sync(empty(),{...src,jobs:async()=>[{...job(r),...patch}]}),/Missing Agda/);
  }
  await assert.rejects(sync(empty(),{...src,proofs:async()=>{throw Error('offline')}}),/offline/);
});
test('human decisions and the archive stay pinned',async()=>{
  assert.deepEqual(await first([{...entry,family:'qubit',result:'qubit'}]),empty());
  const before=await first();
  manual.approvals.iwama={complete:{revision:before.complete.iwama.revision}};
  try{assert.deepEqual((await sync(before,source([run(8)]))).data,before)}
  finally{delete manual.approvals.iwama}
});
test('idempotence, no loss of supporting declarations or broadening of scope',async()=>{
  const before=await first([entry,pilot]);
  for(const src of [source([run(5)]),source([run(9)]),source([run(9)],[{...entry,scope:'Broader'},pilot]),
      source([run(4,{run_attempt:2})],[entry,pilot])]){
    assert.deepEqual((await sync(before,src)).data,before);
  }
  const after=(await sync(before,source([run(9)],[entry,pilot]))).data;
  assert.equal(after.complete.iwama.run,9);
  assert.equal(before.complete.iwama.run,5);
});
test('does not lose an earlier run that finishes late',async()=>{
  const before=(await sync(empty(),source([run(6),run(5,{status:'in_progress',conclusion:null})]))).data;
  assert(before.through<5);
  const src=source([run(6),run(5)]);
  src.proofs=async r=>r.id===5?[{...entry,family:'tofcat',result:'tofcat'}]:[entry];
  const after=(await sync(before,src)).data;
  assert.equal(after.complete.iwama.run,6);
  assert.equal(after.complete.tofcat.run,5);
});
