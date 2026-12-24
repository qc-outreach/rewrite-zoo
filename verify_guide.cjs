'use strict';
// Run with Node.js. Exercise production routes, not a second copy of the data.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync('index.html','utf8');
assert(html.includes('class="dawn-view"'));
for(const asset of ['observatory.svg','observatory.webp','observatory-portrait.webp']){
  assert(html.includes('preview/'+asset)&&fs.existsSync('preview/'+asset),asset);
}
for(const k of ['sets','rules','theories','families','map','compare','lab','equacert','papers','open','about','contribute']){
  assert(html.split('</dialog>')[0].includes('href="#'+k+'"'),k);
}
function loadSite(source,base=''){
  const elements=new Map(),location={hash:''};
  const get=key=>{
    if(!elements.has(key))elements.set(key,{
      querySelector:get,querySelectorAll:()=>[],addEventListener(){},setAttribute(){},focus(){},
      showModal(){this.open=true},close(){this.open=false},scrollIntoView(){},insertAdjacentHTML(){}
    });
    return elements.get(key);
  };
  const ctx=vm.createContext({assert,console,URLSearchParams,location,document:get('document'),layoutChoice:'dawn',
    history:{replaceState(a,b,hash){location.hash=hash}},window:{addEventListener(){},scrollTo(){}}});
  for(const [,file] of source.matchAll(/<script defer src="(.+?)\?/g)){
    vm.runInContext(fs.readFileSync(base+file,'utf8'),ctx,{filename:file});
  }
  return ctx;
}
vm.runInContext(`
const navigate=hash=>{location.hash=hash;route();return el.innerHTML};
assert(el.innerHTML.includes('every circuit equality?'));
assert.equal(el.innerHTML.match(/<a /g).length,2);
assert(!$('#hero').hidden);
const featured=new Set();
for(let i=1;i<=6;i++){
  const target=$('.feature').href;
  assert.equal(target,$('.feature-equation').href);
  assert($('.feature-equation').innerHTML.includes('<svg'));
  assert.equal($('#position').textContent,i+' / 6');
  featured.add(target);
  $('#plate-next').onclick();
}
assert.equal(featured.size,6);
assert.equal($('.feature').href,'#rule/real/CZr');
$('#plate-prev').onclick();assert.equal($('#position').textContent,'6 / 6');
$('#zg-open').onclick();assert($('#zg-menu').open);
assert(navigate('#explore').includes('Reversible circuits'));
assert(!$('#zg-menu').open);assert($('#hero').hidden);
assert(navigate('#explore/topics').includes('Continuous variables'));
const data=createGuideData(), seen=new Set(), presentations=new Set(), diagrams=new Set();
for(const topic of new Set(Object.values(data).map(d=>d.topic))){
  for(let page=1;page<50;page++){
    const markup=navigate('#explore?topic='+topic+'&page='+page);
    for(const [,key] of markup.matchAll(/href="#explore\\/([a-z0-9]+)\\?/g))seen.add(key);
    if(!markup.includes('More results'))break;
  }
}
assert.deepEqual(seen,new Set(Object.keys(data)));
for(const [id,d] of Object.entries(data)){
  const markup=navigate('#explore/'+id);
  assert(!/undefined|NaN|\\[object Object\\]/.test(markup),id);
  assert(markup.includes(esc(d.short))&&markup.includes('href="'+d.href+'"'),id);
  assert(markup.includes('href="'+d.src[2]+'"'),id);
  if(d.group)assert(markup.includes('href="'+d.group+'"'),id);
  if(!d.presentation)continue;
  const s=d.presentation;
  assert(!presentations.has(s.id));presentations.add(s.id);
  for(const [i,row] of s.rows.entries()){
    const area=$('#zg-gallery'),href=catalogueLink(s,row);
    const content=i===0?markup:area.innerHTML;
    assert(content.includes('href="'+esc(href)+'"'),href);
    assert(content.includes('<svg')&&!/undefined|NaN/.test(content),href);
    diagrams.add(href);
    area.onclick({target:{closest(){return {dataset:{zgTurn:'1'}}}}});
  }
}
assert.deepEqual(presentations,new Set(catalogueEntries.map(s=>s.id)));
assert.equal(diagrams.size,catalogueRowCount);
for(const [term,id] of [['Toffoli','rev'],['Clifford+T','ct'],['Selinger','selinger'],['vacuum','cvvacuum']]){
  navigate('#explore/search');
  const field=$('#zg-query');field.value=term;field.oninput();
  assert($('#zg-hits').innerHTML.includes('#explore/'+id+'?q='),term);
  assert(navigate(location.hash).includes(esc(term)),term);
}
for(const term of ['Clifford+T','Clifford + T','Clifford T','T']){
  const markup=navigate('#explore?q='+encodeURIComponent(term));
  assert(markup.includes('#explore/ct?'),term);
  assert(!markup.includes('#explore/cs?')&&!markup.includes('#explore/bscs?'),term);
}
assert(!navigate('#explore?q=%3Cimg%3E').includes('<img>'));
for(let s=0;s<2;s++){
  assert(navigate(s?'#try/2':'#try').includes('Show the rule'));
  const choose=n=>$('.zg-options').onclick({target:{closest(){return {dataset:{zgChoice:String(n)}}}}});
  choose(1-s);assert($('#zg-feedback').textContent);choose(s);assert.equal(location.hash,'#try/'+(2+s));
}
assert(navigate('#try/3').includes('One equality proved'));
navigate('#sets');assert($('#hero').hidden);assert($('#results').innerHTML.includes('#set/rev'));
const quick=navigate('#explore/start');
assert(quick.includes('every circuit equality?')&&quick.includes('href="#try"')&&quick.includes('href="#explore"'));
assert.equal(quick.match(/<a /g).length,2);
assert($('#hero').hidden);
assert(navigate('#home').includes('every circuit equality?'));assert(!$('#hero').hidden);
console.log(seen.size,'results,',presentations.size,'presentations,',diagrams.size,'diagram links, menu, search and exercise passed.');
`,loadSite(html));
const preview=fs.readFileSync('preview/index.html','utf8');
if(preview.includes('collection.js')&&!preview.includes('guide.js')){
  vm.runInContext("assert(!hasGuide);assert(!$('#hero').hidden);assert($('#position').textContent);",loadSite(preview,'preview/'));
  console.log('The separate artwork preview keeps its own menu and interactive examples.');
}
