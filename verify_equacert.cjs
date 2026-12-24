// Run from the repository root with Node 18+. Checks do not certify new theorems.
'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync('index.html','utf8');
const env=vm.createContext({assert,console,URLSearchParams,Blob,TextEncoder});
for(const [,file] of html.matchAll(/<script defer src="(.+?)\?/g)){
  if(file==='app.js')continue;
  const src=fs.readFileSync(file,'utf8');
  vm.runInContext(file==='equacert.js'?src.replace('return {page,bridge};','return {home,inspect,scope,cases,reproduce,starter,tutorial,derivation,truth,independence};'):src,env,{filename:file});
}
vm.runInContext(`
  const getSet=id=>SETS.find(s=>s.id===id),getRule=(s,k)=>RULES[s.id].find(r=>r[0]===k);
  const ruleHref=(s,row)=>'#rule/'+s.id+'/'+encodeURIComponent(row[0]),source=s=>PAPERS[s.paper].short;
  const ext=(url,l)=>'<a href="'+esc(url)+'">'+l+'</a>';
  const safe=html=>{assert(!/undefined|NaN|\\[object Object\\]/.test(html));return html};
  const ec=equaCert;
  assert.equal(EC_EVIDENCE.cases.length,4);
  const home=safe(ec.home()), repo='https://github.com/SarahMMMLi/EquaCert';
  const download=home.split('</a>').find(a=>a.includes('Download EquaCert'));
  assert(download?.includes('href="'+repo+'#run-your-first-example"'));
  assert(home.includes('#equacert/learn')&&home.includes('#equacert/verify/rev/R2'));
  for(const id of ['demo','rev','all']){
    const guide=safe(ec.reproduce(id));
    assert(guide.includes(repo+'/blob/main/docs/SETUP.md'));
    assert(guide.includes('zenodo.org/')&&!guide.includes('onestruggler/acir'));
    if(id==='demo'){
      assert(guide.includes('./check demo\\n./check bitflip'));
      for(const file of ['FirstRewrite','BitFlip'])assert(guide.includes(repo+'/blob/main/Agda/Examples/'+file+'.agda'));
    }
  }
  assert(ec.inspect('rev','R2').includes('onestruggler/acir/blob/955eaa2'));
  safe(ec.starter());safe(ec.reproduce());
  for(const c of EC_EVIDENCE.cases)safe(ec.cases(c.id));
  assert(ec.cases('qutrit').includes('href="#equacert/verify/qutrit/E"'));
  let declarations=0,images=0;
  for(const s of SETS){
    const src=EC_CODE[s.id];
    assert.equal(!src, EC_EVIDENCE.byId[s.id].kind==='paper');
    if(src) assert.deepEqual(Object.keys(src.rows),RULES[s.id].map(r=>r[0]));
    safe(ec.starter(s.id));safe(ec.reproduce(s.id));
    const module=EC_EVIDENCE.module(s.id);
    for(const r of RULES[s.id]){
      const html=safe(ec.inspect(s.id,r[0]));
      assert(html.includes('<svg')&&html.includes(esc(r[1])));
      assert(module.includes(EC_EVIDENCE.encode(s.id,r).split('\\n')[0]));
      if(src){assert(html.includes(esc(src.rows[r[0]][1])));declarations++}
      images++;
    }
  }
  for(const t of theories){safe(ec.scope(t));safe(ec.starter(t.id))}
  const nodes={};
  const $=sel=>nodes[sel]??={dataset:{},querySelectorAll:s=>s==='[data-move]'?['insert','D','R2','cancel'].map(x=>moves[x]):options};
  const moves=Object.fromEntries(['insert','D','R2','cancel'].map(move=>[move,{dataset:{move}}]));
  let options=[{dataset:{ecOption:'X1 X0'},setAttribute(){}}];
  for(const k of ['check','derive','replace','remove'])safe(ec.tutorial(k));
  ec.truth();options[0].onclick();assert($('#ec-table').innerHTML.includes('4 of 4'));
  for(const backwards of [false,true]){
    ec.derivation(backwards);
    moves[backwards?'R2':'D'].onclick();
    assert.match($('#ec-verdict').textContent,/circular|assuming/);
    const [first,second]=backwards?['D','cancel']:['insert','R2'];
    moves[first].onclick();moves[second].onclick();
    assert($('#ec-verdict').dataset.ok);
    $('#ec-undo').onclick();assert(!$('#ec-verdict').dataset.ok);
  }
  options[0].dataset.ecOption='H';ec.independence();options[0].onclick();
  assert($('#ec-parity').dataset.ok);
  assert.throws(()=>EC_STARTER.files({relations:''}));
  const zip=EC_STARTER.zip({},EC_PROOF);
  assert(zip.size>10000);
  assert.equal(Object.keys(EC_STARTER.files({},EC_PROOF)).length,6);
  console.log(images,'diagram views,',declarations,'archive declarations,',theories.length,'theory review pages, four exercises and project ZIP passed.');
`,env);
if(process.argv[2])vm.runInContext('zip.arrayBuffer()',env).then(a=>fs.writeFileSync(process.argv[2],Buffer.from(a)));
