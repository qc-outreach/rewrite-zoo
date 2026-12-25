'use strict';
// Test the same catalogue, source links, SVG and controls as the live page.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync('index.html','utf8');
const parts=new Map(), get=key=>{
  if(!parts.has(key))parts.set(key,{querySelector:get,querySelectorAll:()=>[],focus(){},showModal(){this.open=true},close(){this.open=false}});
  return parts.get(key);
};
const ctx=vm.createContext({assert,console,URLSearchParams,lastPage:'',location:{hash:''},el:get('#page'),$:get,
  norm:s=>s.toLowerCase(),icon:()=>'',history:{replaceState(a,b,value){ctx.location.hash=value}}});
for(const [,file] of html.matchAll(/<script defer src="(.+?)\?/g)){
  if(file!=='app.js')vm.runInContext(fs.readFileSync(file,'utf8'),ctx,{filename:file});
}
vm.runInContext(`
const {forms,classes,topics}=normalData;
const sources=new Set();
assert.equal(new Set(forms.map(f=>f.id)).size,forms.length);
const list=$('#nf-list');
for(const c of Object.keys(classes)){
  const rows=forms.filter(f=>f.category===c);
  assert(rows.length>0);
  location.hash='#normal-forms/'+c;
  normalForms.render(c);
  assert.equal(list.innerHTML.split('<article ').length-1,rows.length);
  assert.doesNotMatch(list.innerHTML,/NaN|undefined|Infinity/);
  for(const t of new Set(rows.map(f=>f.topic))){
    $('#nf-family').value=t;$('#nf-family').onchange();
    assert.equal(list.innerHTML.split('<article ').length-1,rows.filter(f=>f.topic===t).length);
    assert(location.hash.includes('family='+t));
  }
  $('#nf-family').value='';
  $('#nf-search').value='unknownxyz';$('#nf-search').oninput();
  assert(list.innerHTML.includes('No matches'));
  list.onclick({target:{closest:s=>s==='[data-nf-reset]'}});
  assert.equal(list.innerHTML.split('<article ').length-1,rows.length);
}
for(const f of forms){
  assert(classes[f.category]&&topics[f.topic]&&f.family&&f.scope&&f.purpose&&f.guarantee&&f.legend&&f.word&&f.name,f.id);
  assert(f.refs.length>0);
  const svg=normalCircuit(f);
  assert(svg.includes('role="img"')&&svg.includes('aria-label=')&&svg.includes('viewBox='));
  let span=false;
  for(const col of f.word.split(' ')){
    if(col.startsWith('[')){assert(!span);span=true;continue}
    if(col===']'){assert(span);span=false;continue}
    const used=new Set();
    for(const part of col.replace(/^!/,'').split('|')){
      const [tag,ids]=part.split('@');
      assert(tag.length);
      const wires=ids?Array.from(ids,Number):Array.from({length:f.rails},(_,i)=>i+1);
      wires.forEach((v,i)=>{
        assert(!used.has(v)&&v>=1&&v<=f.rails&&(!i||v===wires[i-1]+1),f.id+' '+col);
        used.add(v);
      });
    }
  }
  assert(!span);
  const url='#normal-forms/'+f.category+'/'+f.id;
  location.hash=url;normalForms.render(f.category,f.id);
  assert.equal(list.innerHTML.split('<article ').length-1,1);
  assert(list.innerHTML.includes(svg)&&list.innerHTML.includes(esc(f.guarantee)));
  for(const ref of f.refs){
    const p=PAPERS[ref.key];
    assert(p&&p.title&&p.year&&p.authors&&p.short&&ref.where&&p.note&&p.scope);
    assert(normalForms.forPaper(ref.key).includes(url));
    assert(/^https:\\/\\//.test(pageURL(ref.key,ref.page)));
    assert(list.innerHTML.includes(esc(pageURL(ref.key,ref.page))));
    sources.add(articleURL(p));
  }
  list.onclick({target:{closest:s=>s==='button[data-form]'?{dataset:{form:f.id}}:null}});
  assert($('.nf-detail').open&&$('.nf-detail').innerHTML.includes(url));
  $('button').onclick();assert(!$('.nf-detail').open);
}
location.hash='#normal-forms/optimisation?q=Matsumoto';
normalForms.render('optimisation');
assert(list.innerHTML.includes('Matsumoto–Amano form'));
assert.equal($('#nf-live').textContent,'1 matching normal form');
assert.equal(list.innerHTML.split('<article ').length-1,1);
assert(gateTree.markup(null).includes('href="#families/all"'));
console.log(forms.length,'drawings,',sources.size,'sources,',Object.keys(PAPERS).length,'papers total.');
console.log('All categories, family filters, search, permalinks, reference links and zoom controls passed.');
`,ctx);
