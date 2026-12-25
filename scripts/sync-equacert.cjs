#!/usr/bin/env node
'use strict';
// Node 20+. Read only JSON from EquaCert. Never check out or execute a proof branch.
const fs=require('node:fs'), vm=require('node:vm'), path=require('node:path');
const root=path.join(__dirname,'..'), output=path.join(root,'verification-sync.js');
const repo='qc-outreach/EquaCert', workflow=468293310;
const sha=/^[a-f0-9]{40}$/;
const validation='Validate proof references and the typed module index';
const agda='Check proofs with safe mode enabled';
const lean='Verify the closed completeness theorem and audit its axiom dependencies';
const delorme='Check Delorme 3.33 over real angles and complex matrices';
const baseline='3d586a33830285f2c08759d55b493ec9abac7dbe'; // Shared pre-expansion pilots
const read=(file,key)=>vm.runInNewContext(fs.readFileSync(path.join(root,file),'utf8')+'\n'+key);
const families=read('family-results.js','circuitFamilies');
const manual=read('verification-data.js','proofRecords');
const empty=()=>({through:0,complete:{},minimal:{}});
const current=()=>fs.existsSync(output)?structuredClone(read('verification-sync.js','equaCertChecks')):empty();

async function json(url,token){
  const headers={Accept:'application/json'};
  if(token)headers.Authorization='Bearer '+token;
  const response=await fetch(url,{headers,redirect:'error',signal:AbortSignal.timeout(30000)});
  // A token scoped to the website may be unable to read another repo's Actions.
  if(token&&[403,404].includes(response.status))return json(url);
  if(!response.ok)throw Error('HTTP '+response.status+' for '+url);
  return response.json();
}
const api=route=>json('https://api.github.com/repos/'+repo+'/actions/'+route,process.env.GH_TOKEN);
const github={
  async runs(page){
    return (await api('runs?event=push&per_page=100&page='+page)).workflow_runs;
  },
  async proofs(run){
    return json('https://raw.githubusercontent.com/'+repo+'/'+run.head_sha+'/docs/zoo-proofs.json');
  },
  async jobs(run){
    return (await api('runs/'+run.id+'/jobs?per_page=100')).jobs;
  }
};

function isExpansion(run){
  return run.repository?.full_name===repo && run.head_repository?.full_name===repo &&
    run.workflow_id===workflow && run.path==='.github/workflows/typed.yml' && run.event==='push' &&
    /^extend\/(?:0[89]|[1-9]\d+)[a-z]*-/.test(run.head_branch) &&
    sha.test(run.head_sha) && Number.isSafeInteger(run.id) && run.id>0;
}
function checked(run,jobs,name,...steps){
  return jobs.some(job=>job.name===name && job.run_id===run.id && job.head_sha===run.head_sha &&
    job.status==='completed' && job.conclusion==='success' &&
    steps.every(step=>job.steps.some(s=>s.name===step && s.conclusion==='success')));
}

// The validated EquaCert index compares pinned files byte-for-byte to this run's
// checkout and checks the named declaration on the cited line. Its links may
// therefore use ancestor commits. Store paths relative to the successful run.
function declaration(ref,lang){
  if(typeof ref?.name!=='string'||!ref.name.trim())return;
  const prefix='https://github.com/'+repo+'/blob/';
  if(typeof ref.url!=='string'||!ref.url.startsWith(prefix))return;
  const rev=ref.url.slice(prefix.length,prefix.length+40);
  if(!sha.test(rev)||!ref.url.startsWith(prefix+rev+'/'))return;
  const file=ref.url.slice(prefix.length+41);
  const pattern=lang==='agda'?/^Agda\/Typed\/(?:[\w+-]+\/)*[\w+-]+\.agda#L[1-9]\d*$/:
    /^Lean\/QCert\/Delorme\/(?:[\w+-]+\/)*[\w+-]+\.lean#L[1-9]\d*$/;
  return pattern.test(file)?file:undefined;
}
const prose=s=>typeof s==='string' && s.trim() && s.length<=2000 && !/[\u0000-\u001f]/.test(s);
function candidate(row){
  if(!row||!prose(row.title)||!prose(row.scope)||!declaration(row.agda,'agda'))return;
  if(row.kind==='pilot'&&row.result===null&&!row.agda.url.includes('/blob/'+baseline+'/'))return 'lemma';
  if(!families.get(row.family)?.items.includes(row.result))return;
  if(['completeness','circuit-presentation'].includes(row.kind))return 'complete';
  if(row.kind==='minimality')return 'minimal';
}

function incorporate(data,run,jobs,rows){
  if(!checked(run,jobs,'agda',validation,agda))throw Error('Missing Agda checks for run '+run.id);
  const typed=rows.map(row=>({row,kind:candidate(row)})).filter(item=>item.kind);
  for(const {row,kind} of typed){
    if(kind==='lemma')continue;
    const id=row.result, curated=manual.results[id], previous=data[kind][id];
    if(curated?.source==='archive'||manual.approvals[id]?.[kind]||curated?.independence)continue;
    const oldRun=previous?.run || (kind==='complete'&&curated?manual.sources[curated.source].run:0);
    if(run.id<oldRun||run.id===previous?.run)continue;
    // Never combine narrower statements into an unrestricted badge.
    if(typed.filter(item=>item.kind===kind&&item.row.result===id).length!==1){
      console.warn('Ambiguous '+kind+' claim for '+id+' in '+run.id);
      continue;
    }
    const proof=declaration(row.agda,'agda'), leanPath=declaration(row.lean,'lean');
    const info={family:row.family,kind:row.kind,title:row.title,scope:row.scope,
      theorem:row.agda.name,agda:proof,revision:run.head_sha,run:run.id};
    if(row.lean||id==='controlledonewire'){
      if(id!=='controlledonewire'||!leanPath||!checked(run,jobs,delorme,lean)){
        console.warn('No matching Lean audit for '+id+' in '+run.id);
        continue;
      }
      info.lean=leanPath;
      info.leanTheorem=row.lean.name;
    }
    // Existing curated results include explicit wire limits. Do not replace
    // them with a different declaration or a changed mathematical scope.
    if((kind==='complete'&&curated&&proof.split('#')[0]!==curated.agda.split('#')[0])||
       (previous&&previous.agda.split('#')[0]!==proof.split('#')[0])||
       (previous&&['family','kind','scope','theorem','leanTheorem'].some(k=>previous[k]!==info[k]))){
      console.warn('Scope or theorem changed for '+id+' in '+run.id+' — keeping its verified pin');
      continue;
    }
    const lemmas=typed.filter(t=>t.kind==='lemma'&&t.row.family===row.family)
      .map(({row:r})=>({title:r.title,scope:r.scope,agda:declaration(r.agda,'agda')}));
    if(previous?.lemmas?.some(old=>!lemmas.some(item=>item.title===old.title&&item.scope===old.scope))){
      console.warn('Earlier supporting statements missing for '+id+' in '+run.id+' — keeping its verified pin');
      continue;
    }
    if(kind==='complete'&&lemmas.length)info.lemmas=lemmas;
    data[kind][id]=info;
  }
}

async function sync(before,source=github){
  const data=structuredClone(before), queue=[];
  let through=before.through;
  for(let page=1;;page++){
    const batch=await source.runs(page);
    if(!Array.isArray(batch))throw Error('Workflow runs unavailable');
    queue.push(...batch.filter(isExpansion));
    if(batch.length<100||batch.some(r=>r.id<=before.through))break;
  }
  // An older, long-running proof can finish after a newer one. Keep the
  // cursor below every unfinished run, and never roll a newer pin back.
  let pending=false;
  for(const run of queue.sort((a,b)=>a.id-b.id)){
    if(run.id<=before.through && !(run.run_attempt>1))continue;
    if(run.status!=='completed'){pending=true;continue}
    if(!pending)through=Math.max(through,run.id);
    if(run.conclusion!=='success')continue;
    const rows=await source.proofs(run);
    if(!Array.isArray(rows))throw Error('Invalid proof index for run '+run.id);
    if(!rows.some(row=>['complete','minimal'].includes(candidate(row))))continue;
    incorporate(data,run,await source.jobs(run),rows);
  }
  const changes=[];
  for(const kind of ['complete','minimal']){
    for(const [id,p] of Object.entries(data[kind])){
      if(p.run!==before[kind][id]?.run)changes.push(id+' '+kind+' → '+p.run);
    }
  }
  // No timestamp churn or bot commits for failed, pending or unrelated checks.
  if(changes.length)data.through=through;
  return {data,changes};
}
function render(data){
  return '// Generated by scripts/sync-equacert.cjs. Human reviews live in verification-data.js.\n'+
    'const equaCertChecks = '+JSON.stringify(data,null,2).replaceAll('<','\\u003c')+';\n';
}
async function main(){
  const args=process.argv.slice(2);
  if(args.length>1||args.length&&!['--write','--dry-run'].includes(args[0]))throw Error('Use --dry-run or --write');
  const before=current();
  if(process.env.RESCAN==='true')before.through=0;
  const {data,changes}=await sync(before);
  console.log(changes.join('\n')||'No new verified claims.');
  if(changes.length&&args[0]==='--write'){
    fs.writeFileSync(output+'.tmp',render(data));
    fs.renameSync(output+'.tmp',output);
  }
}
module.exports={sync,empty,current,render,manual,github};
if(require.main===module)main().catch(e=>{console.error(e.message);process.exitCode=1});
