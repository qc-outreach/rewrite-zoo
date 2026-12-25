'use strict';
// Run with Node. These are navigation and consistency checks, not proofs.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync('index.html','utf8');
const sandbox=vm.createContext({
  assert,console,URLSearchParams,location:{hash:''},el:{},norm:s=>s.toLowerCase(),
  ext:(url,label)=>'<a href="'+url+'">'+label+'</a>',
  $:()=>({querySelectorAll:()=>[]}),copyLink(){},icon:()=>''
});
for(const [,file] of html.matchAll(/<script defer src="(.+?)\?/g)){
  if(file!=='app.js')vm.runInContext(fs.readFileSync(file,'utf8'),sandbox,{filename:file});
}
for(const orientation of ['wide','tall']){
  for(const suffix of ['-hd.avif','.webp'])assert(fs.statSync('forest-'+orientation+suffix).size>50000);
}
assert.equal(html.split('href="#families/forest"').length-1,3);
vm.runInContext(`
const main='families/forest';
familyPage('forest');
const landing=el.innerHTML;
for(const target of ['tree','forest/qudits','forest/angles','forest/optics','all'])
  assert(landing.includes('href="#families/'+target+'"'),target);
assert(!landing.includes('<svg'));
for(const [k,t,N,E] of [['qudits',quditTree,6,6],['angles',anglesTree,7,7],['optics',opticsTree,6,5]]){
  const ids=Object.keys(t.nodes),rank=id=>t.rows.findIndex(row=>row.includes(id));
  assert.equal(ids.length,N);
  assert.equal(t.edges.length,E);
  assert.deepEqual(t.rows.flat().sort(),ids.slice().sort());
  const edgeIds=t.edges.map(e=>e.from+'-'+e.to);
  assert.equal(new Set(edgeIds).size,E);
  for(const e of t.edges){
    assert(rank(e.from)>rank(e.to)&&rank(e.to)>=0,e.from+'-'+e.to);
    assert(['extension','encoding','quotient'].includes(e.type));
    assert(e.why.length>75);
  }
  for(const item of [...Object.values(t.nodes),...t.edges]){
    assert(item.refs.length);
    for(const id of item.refs)assert(PAPERS[id]?.id&&PAPERS[id].title,id);
  }
  for(const id of ids){
    assert(circuitFamilies.has(t.nodes[id].family));
    if(rank(id)!==t.rows.length-1)assert(t.edges.some(e=>e.to===id),id);
  }
  for(const results of [false,true]){
    const url='#'+main+'/'+k;
    location.hash=url+(results?'?mode=results':'');
    familyPage('forest',k);
    const page=el.innerHTML;
    assert(page.includes('href="#families/forest"')&&page.includes('href="#families/all"'));
    assert(!/undefined|NaN|⟨undefined/.test(page));
    const diagrams=page.split('class="plate"').slice(1).map(a=>a.split('</svg>')[0]);
    assert.equal(diagrams.length,2);
    for(const svg of diagrams){
      const idsFor=attr=>[...svg.matchAll(new RegExp(attr+'="([^"]+)"','g'))].map(m=>m[1]).sort();
      assert.deepEqual(idsFor('data-node'),ids.slice().sort());
      assert.deepEqual(idsFor('data-arrow'),edgeIds.slice().sort());
      assert.equal(svg.split('stroke-dasharray="8 6"').length-1,t.edges.filter(e=>e.type==='encoding').length);
      assert.equal(svg.split('stroke-dasharray="1 6"').length-1,t.edges.filter(e=>e.type==='quotient').length);
    }
    for(const id of ids){
      const n=t.nodes[id],panel=familyForest.details(k,'node',id,results)[1];
      assert(panel.includes(esc(n.result))&&panel.includes(esc(n.info)));
      const href=panel.match(/class="gt-results" href="([^"]+)"/)[1].replaceAll('&amp;','&');
      assert(href.startsWith('#families/results/'+n.family+'?from=forest&tree='+k+'&node='+id),href);
      location.hash=href;
      familyPage('results',n.family);
      const back=url+'?node='+id+(results?'&mode=results':'');
      assert(el.innerHTML.includes('href="'+back+'"'),back);
      location.hash=back;
      assert(familyPage('forest',k));
      assert(el.innerHTML.includes('data-focus="'+id+'" data-widths="'+results+'"'));
    }
    for(const id of edgeIds){
      const page=familyForest.details(k,'edge',id,results)[1];
      for(const node of id.split('-'))assert(page.includes('data-family="'+node+'"'));
      assert(page.includes('https://arxiv.org/abs/')&&!page.includes('undefined'));
    }
  }
  console.log(t.title,N+' nodes, '+E+' upward branches. Both layouts, modes, sources and return links passed.');
}
location.hash='#families/forest/constructor';
familyPage('forest','constructor');
assert.equal(el.innerHTML,landing);
assert(!familyForest.returnLink('qubit',new URLSearchParams('from=forest&tree=qudits&node=cubic')));
assert(!familyForest.returnLink('prime',new URLSearchParams('from=forest&tree=qudits&node=__proto__')));
`,sandbox);
