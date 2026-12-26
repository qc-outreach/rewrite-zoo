'use strict';
// Load the published script order and exercise the real catalogue and event handlers.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const elements=new Map(),location={hash:'#rules/all'};
function get(name){
  if(!elements.has(name))elements.set(name,{
    querySelector:get,querySelectorAll:()=>[],clientWidth:400,focus(){},scrollIntoView(){},
    value:'',addEventListener(key,fn){this['listen_'+key]=fn},
    setAttribute(key,value){this[key]=value},removeAttribute(key){delete this[key]}
  });
  return elements.get(name);
}
const ctx=vm.createContext({console,assert,URLSearchParams,location,document:get('document'),layoutChoice:'dawn',
  history:{replaceState(a,b,hash){location.hash=hash}},window:{addEventListener(){},scrollTo(){}}});
for(const [,file] of fs.readFileSync('index.html','utf8').matchAll(/<script defer src="(.+?)\?/g)){
  vm.runInContext(fs.readFileSync(file,'utf8'),ctx,{filename:file});
}
vm.runInContext(`
const rs=ruleSuggestions, items=rs.choices(circuitRuleEntries);
for(const item of items){
  assert(circuitRuleEntries.some(s=>s.rows.some(row=>rs.labelFor[item.kind](s,row)===item.label)),item.label);
}
const excluded=catalogueEntries.filter(s=>['linearzx','allzx'].includes(s.id));
assert(excluded.every(s=>!items.some(x=>x.kind==='set'&&x.label===s.name)));
assert(items.some(x=>x.kind==='set'&&x.label==='One-mode Gaussian gates'));
const names=q=>rs.suggest(items,q).map(x=>x.label);
const input=$('input[type=search]'),list=$('#rule-choices'),count=$('#total');
assert(el.innerHTML.includes('role="combobox"'));
assert.equal(names('').length,5);
assert(names('').includes('Three CNOTs implement a swap'));
assert.deepEqual(names('cn'),names('CX'));
assert.deepEqual(names('CNO'),names('CNOT'));
assert.equal(names('CX ca')[0],'CNOT cancellation');
assert(names('swap CNOT').includes('Three CNOTs implement a swap'));
assert(names('T')[0].includes('T gates'));
assert(names('H')[0].includes('Hadamard'));
assert(names('clem').some(label=>label.includes('Clément')));
assert.deepEqual(names('Mak').slice(0,2),['Makary 2026a','Makary 2026b']);
assert(!names('__no_such_rule_zzz').length);
const select=i=>list.onclick({target:{closest:()=>({dataset:{option:i}})}});
const type=value=>{
  input.value=value;
  input.oninput({target:input});
  input.listen_input({target:input});
};
input.onfocus();
assert.equal(input['aria-expanded'],'true');
assert(list.innerHTML.includes('Try a search'));
assert(!/rs-size|[0-9]+ (rules?|matches?)[< ]/.test(list.innerHTML));
assert(list.innerHTML.includes('rs-type')&&list.innerHTML.includes('rs-label'));
assert(!items.some(x=>Object.hasOwn(x,'count')));
assert.equal(location.hash,'#rules/all');
const hiddenSet=excluded[0];
assert(hiddenSet);
input.value=hiddenSet.name; input.onfocus();
assert(!list.innerHTML.includes('>'+esc(hiddenSet.name)+'<'));
type('Mak');
assert(list.innerHTML.includes('CNOT-dihedral')&&list.innerHTML.includes('Clifford'));
assert(list.innerHTML.includes('Makary (2026a)')&&list.innerHTML.includes('Makary (2026b)'));
assert(!/rs-size|[0-9]+ (rules?|matches?)[< ]/.test(list.innerHTML));
select(0);
assert.equal(count.textContent,'14 matches');
assert(location.hash.includes('by=paper'));
assert(list.hidden);
route();
assert.equal(count.textContent,'14 matches');
type('CNOT cancellation');
assert(!location.hash.includes('by='));
assert(parseInt(count.textContent)>2);
list.children=Array.from({length:6},(_,i)=>({id:'rs-'+(i-1),setAttribute(){},scrollIntoView(){}}));
const key=key=>input.onkeydown({key,preventDefault(){}});
key('ArrowDown');assert.equal(input['aria-activedescendant'],'rs-0');
key('Enter');
assert.equal(count.textContent,'2 matches');
assert(list.hidden&&!input['aria-activedescendant']);
assert(location.hash.includes('by=rule'));
route();assert.equal(count.textContent,'2 matches');
type('CNOT ca');key('Escape');
assert(list.hidden&&input.value==='CNOT ca');
type('');
const chooseFamily=checked=>$('aside').onchange({target:{dataset:{key:'family'},value:values.family.indexOf('CNOT-dihedral'),checked}});
chooseFamily(true);
type('Mak');select(0);
assert.equal(count.textContent,'14 matches');
assert(location.hash.includes('family=CNOT-dihedral'));
input.onfocus();
assert(!list.innerHTML.includes('2026b'));
chooseFamily(false);
type('Mak');select(1);
assert.equal(count.textContent,'32 matches');
type('zzzz-unmatched');assert(list.hidden);
location.hash='#rules/all?q=CNOT&by=__proto__';route();
assert.equal(searchBy,'');
assert.equal(location.hash,'#rules/all?q=CNOT');
console.log('Rules search suggestions, exact counts, keyboard, filters, saved URLs and free text passed.');
`,ctx);
