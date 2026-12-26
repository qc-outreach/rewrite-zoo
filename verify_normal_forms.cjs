'use strict';
// Test the same catalogue, source links, SVG and controls as the live page.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync('index.html','utf8');
const parts=new Map(), get=key=>{
  if(!parts.has(key))parts.set(key,{querySelector:get,querySelectorAll:()=>[],focus(){},showModal(){this.open=true},close(){this.open=false}});
  return parts.get(key);
};
const ctx=vm.createContext({assert,console,URLSearchParams,lastPage:'',location:{hash:''},el:get('#page'),$:get,
  ext:(url,label)=>'<a href="'+url+'">'+label+'</a>',
  norm:s=>s.toLowerCase(),icon:()=>'',history:{replaceState(a,b,value){ctx.location.hash=value}}});
for(const [,file] of html.matchAll(/<script defer src="(.+?)\?/g)){
  if(file!=='app.js')vm.runInContext(fs.readFileSync(file,'utf8'),ctx,{filename:file});
}
vm.runInContext(`
const {forms,classes,topics}=normalData;
const sources=new Set();
const formById=id=>forms.find(f=>f.id===id);
const depth=formById('t-depth');
const paperById=id=>PAPERS[depth.refs.find(r=>PAPERS[r.key].id===id).key];
assert.match(paperById('1308.4134').scope,/T-count/);
assert.doesNotMatch(paperById('1308.4134').scope,/T-depth/);
assert.match(paperById('1903.12456').scope,/clean ancillas/);
assert.match(formById('dyadic').guarantee,/min[(]n, k[)]/);
assert.equal(formById('dyadic').word,'D₁ D₂ [k≥3 D₃ ] A Xᵃ@1|Xᵇ@2|Xᶜ@3 #ζᵐ');
assert(formById('genpzx').word.endsWith(' #ω₈ᵏ'));
assert.equal(formById('cs-two').word,'C R₁ R₂ … Rₖ');
function checkCorrection(f,html){
  const count=({photon:3,matchgate:1})[f.id]||0;
  const start='<details class="source-notes" data-note-for="nf-'+f.id+'"><summary>Correction notes</summary>';
  assert.equal(html.split(start).length,count?2:1,f.id);
  if(!count)return;
  const block=html.split(start)[1].split('</details>')[0];
  const notes=normalData.corrections[f.id].entries;
  assert.equal(notes.length,count);
  for(const entry of notes){
    assert(entry.links.length>=2);
    for(const text of [entry.label,entry.issue,entry.basis])assert(block.includes(esc(text)));
    for(const [url] of entry.links)assert(block.includes(url)&&url.startsWith('https://'));
  }
}

assert.equal(new Set(forms.map(f=>f.id)).size,forms.length);
const list=$('#nf-list');
const ids=()=>Array.from(list.innerHTML.matchAll(/data-form="([^"]+)"/g),m=>m[1]);
const show=(hash='#normal-forms')=>{
  location.hash=hash;
  normalForms.render(...hash.split('?')[0].split('/').slice(1));
  assert.doesNotMatch(list.innerHTML,/NaN|undefined|Infinity/);
};
const expected=rows=>assert.deepEqual(ids().sort(),rows.map(f=>f.id).sort());
const choose=value=>{$('#nf-family').value=value;$('#nf-family').onchange()};
const query=value=>{$('#nf-search').value=value;$('#nf-search').oninput()};
const purpose=(value,checked=true)=>$('#nf-purposes').onchange({target:{value,checked}});
show();
expected(forms);
assert(el.innerHTML.includes('The same circuit family can admit several normal forms, each suited to a different purpose.'));
assert.doesNotMatch(el.innerHTML,/nf-tabs|Read blocks from left|Search this category/);
assert.deepEqual(ids().slice(0,3),['qubit','bruhat','sample']);
const grouped=new Map();
for(const f of forms){
  if(!grouped.has(f.family))grouped.set(f.family,[]);
  grouped.get(f.family).push(f);
}
const groups=list.innerHTML.split('<section class="nf-group">').slice(1);
assert.equal(groups.length,grouped.size);
const all=list.innerHTML;
for(const [family,rows] of grouped){
  const sections=groups.filter(g=>g.startsWith('<h2>'+esc(family)+'</h2>'));
  assert.equal(sections.length,1,family);
  assert.equal(sections[0].split('<article ').length-1,rows.length);
  for(const f of rows){
    assert(sections[0].includes('data-form="'+f.id+'"'));
    assert(sections[0].includes(esc(f.scope))&&sections[0].includes(normalCircuit(f)));
  }
  const option=Array.from(el.innerHTML.matchAll(/<option value="([^"]+)">([^<]+)<[/]option>/g)).find(m=>m[2]===esc(family));
  assert(option,family);
  choose(option[1]);expected(rows);
  assert(location.hash.includes('family='+option[1]));
  show(location.hash);expected(rows);
}
show();
const purposes=Array.from(el.innerHTML.matchAll(/name="purpose" value="([^"]+)"/g),m=>m[1]);
const allPurposes=$('#nf-all-purposes'),picker=$('#nf-purposes');
const boxes=purposes.map(value=>({value,checked:false}));
picker.querySelectorAll=selector=>selector==='input[name="purpose"]'?boxes:[];
const checkedPurposes=()=>boxes.filter(box=>box.checked).map(box=>box.value);
const selectAll=()=>{
  allPurposes.checked=!allPurposes.checked;
  picker.onchange({target:allPurposes});
  assert(allPurposes.checked);
  assert.deepEqual(checkedPurposes(),[]);
  assert.equal($('#nf-choice').textContent,'All purposes');
  assert(!location.hash.includes('purpose='));
};
assert(el.innerHTML.indexOf('id="nf-all-purposes"')<el.innerHTML.indexOf('name="purpose"'));
assert(el.innerHTML.includes('id="nf-all-purposes"')&&allPurposes.checked);
selectAll();expected(forms);
show('#normal-forms/others');assert(!allPurposes.checked);
selectAll();expected(forms);
show();choose('qubit-clifford');query('Selinger');
const familySearch=location.hash;
purpose('sampling');assert.equal(ids().length,0);
purpose('completeness');show(location.hash);
assert(!allPurposes.checked);
assert.deepEqual(checkedPurposes(),['completeness','sampling']);
selectAll();assert.equal(location.hash,familySearch);assert.deepEqual(ids(),['qubit']);
purpose('sampling');purpose('sampling',false);
assert(allPurposes.checked);assert.equal(location.hash,familySearch);
assert.deepEqual(ids(),['qubit']);
const readingOpen='<details class="nf-reading" open>';
function checkRelated(f,markup){
  const refs=f.related||[];
  const inline='<div class="nf-related">';
  assert.equal(markup.split(inline).length-1,Number(refs.length===1),f.id);
  assert.equal(markup.includes('<details class="nf-reading"'),refs.length>1,f.id);
  if(refs.length===1){
    const block=markup.split('<div class="nf-refs">')[1].split('</div>')[0];
    const [main,note]=block.split(inline);
    for(const ref of f.refs)assert(main.includes(esc(pageURL(ref.key,ref.page))),f.id);
    assert(note.includes(esc(pageURL(refs[0].key,refs[0].page))),f.id);
    assert(note.includes(esc(refs[0].note)),f.id);
  }
}
for(const row of all.split('<article ').slice(1)){
  checkRelated(formById(row.match(/data-form="([^"]+)"/)[1]),row.split('</article>')[0]);
}
assert(!all.includes(readingOpen));
show();query('2210.16195');assert.deepEqual(ids(),['pzx']);
checkRelated(formById('pzx'),list.innerHTML);
show();query('Mazumder');assert.deepEqual(ids(),['t-count']);
assert(list.innerHTML.includes(readingOpen));
show(location.hash);assert(list.innerHTML.includes(readingOpen));
query('');assert.equal(list.innerHTML,all);
purpose('verification');assert(ids().includes('instrument'));
for(const [category,added] of Object.entries({
  completeness:['real-one','clausal','pauli-standard'],
  optimisation:['global-four','cx-classes','parity-network','parity-layers'],
  others:['instrument']
})){
  for(const id of added)assert.equal(formById(id).category,category,id);
}
const variants=formById('cx-classes').variants;
assert.deepEqual(variants.map(v=>v.word.split('⊕').length-1),[0,1,2,3]);
assert.equal(normalCircuit(formById('instrument')).split('class="nf-classical"').length-1,2);
const covered=new Set();
for(const key of purposes){
  show();purpose(key);
  assert(ids().length,key);
  ids().forEach(id=>covered.add(id));
  const visible=ids();show(location.hash);assert.deepEqual(ids(),visible);
  assert(el.innerHTML.includes('value="'+key+'" checked'));
}
assert.equal(covered.size,forms.length);
show();choose('qubit-clifford');
expected(forms.filter(f=>f.family==='Qubit Clifford'));
purpose('completeness');assert.deepEqual(ids(),['qubit']);
purpose('sampling');assert.deepEqual(ids(),['qubit','sample']);
assert.equal($('#nf-choice').textContent,'2 purposes');
const share=location.hash;show(share);assert.deepEqual(ids(),['qubit','sample']);
query('Selinger');assert.deepEqual(ids(),['qubit']);
query('');purpose('completeness',false);assert.deepEqual(ids(),['sample']);
$('#nf-clear').onclick();
assert(allPurposes.checked);assert.deepEqual(checkedPurposes(),[]);
assert.equal(location.hash,'#normal-forms');
assert.equal(list.innerHTML,all);
choose('clifford-plus-t');assert.deepEqual(ids().sort(),['alternating','ma','pauli-standard','t-depth']);
assert(list.innerHTML.includes('<h2>Clifford+T</h2>'));
for(const {family} of forms)assert.doesNotMatch(family,/ [+]|[+] /);

choose('');purpose('synthesis');purpose('optimisation');
assert.equal(ids().filter(id=>id==='cs-two').length,1);
assert(ids().includes('ma')&&ids().includes('shannon'));
query('unknownxyz');assert(list.innerHTML.includes('No matches'));
list.onclick({target:{closest:s=>s==='[data-nf-reset]'}});
assert.equal(list.innerHTML,all);
assert($('#nf-clear').hidden);
for(const c of Object.keys(classes)){
  const rows=forms.filter(f=>f.category===c);
  show('#normal-forms/'+c);expected(rows);
  show(location.hash);expected(rows);
  for(const t of new Set(rows.map(f=>f.topic))){
    show('#normal-forms/'+c+'?family='+t);
    expected(rows.filter(f=>f.topic===t));
  }
}
show('#normal-forms?family=not-a-family&purpose=unknown');expected(forms);
assert.equal(location.hash,'#normal-forms');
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
  const views=f.variants?.map(v=>({...f,...v}))||[f];
  for(const view of views)assert(list.innerHTML.includes(normalCircuit(view)));
  assert(list.innerHTML.includes(esc(f.guarantee)));
  assert(!list.innerHTML.includes(readingOpen));
  checkRelated(f,list.innerHTML);
  for(const ref of f.refs.concat(f.related||[])){
    const p=PAPERS[ref.key];
    assert(p&&p.title&&p.year&&p.authors&&p.short&&ref.where&&p.note&&p.scope);
    assert(normalForms.forPaper(ref.key).includes(url));
    assert(/^https:\\/\\//.test(pageURL(ref.key,ref.page)));
    assert(list.innerHTML.includes(esc(pageURL(ref.key,ref.page))));
    if(ref.note){
      assert(list.innerHTML.includes(esc(ref.note)));
      const deepLink=url+'?paper='+encodeURIComponent(ref.key);
      assert(normalForms.forPaper(ref.key).includes(deepLink));
      show(deepLink);
      checkRelated(f,list.innerHTML);
      assert.equal(list.innerHTML.includes(readingOpen),f.related.length>1,f.id);
      show(url);
    }
    sources.add(articleURL(p));
  }
  list.onclick({target:{closest:s=>s==='button[data-form]'?{dataset:{form:f.id}}:null}});
  assert($('.nf-detail').open&&$('.nf-detail').innerHTML.includes(url));
  checkRelated(f,$('.nf-detail').innerHTML);
  assert($('.nf-detail').innerHTML.includes(esc(f.legend))&&$('.nf-detail').innerHTML.includes(esc(f.purpose)));
  for(const view of views)assert($('.nf-detail').innerHTML.includes(normalCircuit(view,true)));
  checkCorrection(f,list.innerHTML);
  checkCorrection(f,$('.nf-detail').innerHTML);
  $('button').onclick();assert(!$('.nf-detail').open);
}
location.hash='#normal-forms/optimisation?q=Matsumoto';
normalForms.render('optimisation');
assert(list.innerHTML.includes('Matsumoto–Amano form'));
assert.equal($('#nf-live').textContent,'1 matching normal form');
assert.equal(list.innerHTML.split('<article ').length-1,1);
assert(gateTree.markup(null).includes('href="#families/all"'));
console.log(forms.length,'drawings,',sources.size,'sources,',Object.keys(PAPERS).length,'papers total.');
console.log(grouped.size,'families,',purposes.length,'purposes, combined filters, old URLs, search, references and zoom passed.');
`,ctx);
