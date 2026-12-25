// Run from the repository root with Node.js. These are consistency checks,
// independent of the mathematical proofs referenced in the catalogue.
const fs=require('node:fs');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const html=fs.readFileSync('index.html','utf8');
const sandbox=vm.createContext({assert,console,URLSearchParams});
for(const [,file] of html.matchAll(/<script defer src="(.+?)\?/g)){
  if(file==='app.js')continue; // app.js mounts the interface in a browser
  vm.runInContext(fs.readFileSync(file,'utf8'),sandbox,{filename:file});
}
vm.runInContext(`
  const ids=new Set();
  let drawings=0;
  for(const t of theories){
    assert.match(t.id,/^[a-z0-9]+$/);
    assert(!ids.has(t.id),t.id);
    ids.add(t.id);
    for(const k of [t.paper,...t.related])assert(paperKey(k),t.id+' references '+k);
    assert(theoryStatus[t.status],t.id);
    for(const k of ['name','model','theorem','semantics','result','limits'])assert(t[k],t.id+' '+k);
    assert.match(pageURL(t.paper,t.page),/^https:\\/\\//);
    for(const [i,r] of t.rules.entries()){
      assert.equal(r.length,6,t.id+' #'+(i+1));
      assert([r[0],r[1],r[2],r[4]].every(s=>typeof s==='string'&&s.trim()));
      assert(typeof r[3]==='string'&&(r[3].trim()||ruleSources.has(r)),t.id+' note');
      assert(paperKey(ruleSources.get(r)||t.paper),t.id+' source');
      assert(Number.isInteger(r[5])&&r[5]>0);
      assert(schemeSummary(t,r,i).includes(theoryURL(t)+'/'+(i+1)+'"'));
      const art=schemeDrawing(t,r);
      if(art){drawings++;assert(art.includes('viewBox'));assert(!/NaN|undefined/.test(art))}
    }
  }
  for(const [id,fig] of Object.entries(figurePages)){
    assert(ids.has(id));assert(fig[0]>0 && fig[1]);
  }
  for(const [a,b] of theoryPairs)assert(ids.has(a)&&ids.has(b)&&a!==b);
  for(const [row,id] of [['minimal','exactqc'],['projective','projectiveqc']]){
    const entry=LANDSCAPE.find(m=>m.id===row);
    assert.equal(entry.paper,theoryById(id).paper);
    assert(independentSets.has(id));
    for(const width of mapChoices)assert.equal(mapStatus(entry,width,'minimal'),'yes',row);
  }
  for(const spec of illustratedSchemes.values()){
    for(const word of [spec.a,spec.b]){
      for(const col of layout(word,'theory',spec.n).cols){
        for(const gate of col.items)assert(gate.lo>=0&&gate.hi<spec.n,word);
      }
    }
  }
  for(const [id,n] of Object.entries({exactqc:10,projectiveqc:8,ccqc:5,cqc:13,polycontrol:25,hqc:27,rigcontrol:8,cvpassiveminimal:5,cvvacuum:18,cvfinitephoton:15})){
    assert.equal(theoryById(id).rules.length,n,id);
  }
  assert.equal(phaseExample('angles',250,110).phase,0);
  assert.equal(phaseExample('control',0).prob,1);
  assert(phaseExample('control',180).prob<1e-14);
  assert.equal(phaseExample('cv',120,3).phase,0);
  assert.equal(phaseExample('cv',90,2).phase,180);
  console.log(theories.length,'results,',schemeCount(theories),'equation entries,',drawings,'illustrations,',Object.keys(PAPERS).length,'references');
`,sandbox);
