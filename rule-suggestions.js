'use strict';
// Choices are made from the same rows the gallery can actually show. Typing
// a query without choosing a suggestion keeps the existing full-text search.
const ruleSuggestions=(()=>{
  const types={rule:'Rule',set:'Rule set',family:'Family',paper:'Paper'};
  const examples=['Cancel two Hadamards','Three CNOTs implement a swap','CNOT-dihedral','Qudit Clifford','Makary 2026a'];
  const paperName=s=>PAPERS[s.paper].short+' '+citationYear(PAPERS[s.paper]);
  const labelFor={rule:(s,r)=>r[1],set:s=>s.name,family:s=>s.family,paper:paperName};
  const clean=s=>norm(s).replace(/[^\p{L}\p{N}+]+/gu,' ').trim();
  function choices(entries){
    const choices=new Map();
    function add(kind,label,context='',aliases=''){
      if(!label||label.length<2)return;
      const key=kind+'|'+label;
      if(!choices.has(key))choices.set(key,{kind,label,context,
        text:clean(label),other:clean(aliases)});
      const item=choices.get(key);
      if(context!==item.context)item.context='';
    }
    for(const s of entries){
      if(!s.rows.length)continue;
      for(const family of s.families||[s.family])add('family',family);
      add('set',s.name);
      add('paper',paperName(s),s.family,PAPERS[s.paper].authors);
      for(const row of s.rows)add('rule',row[1]);
    }
    return [...choices.values()].filter(item=>item.text);
  }
  function suggest(items,text){
    const q=clean(text.replace(/controlled[ -]not/gi,'CNOT').replace(/\bcno?\b/gi,'CX'));
    if(!q){
      if(text.trim())return [];
      const preferred=examples.map(name=>items.find(x=>x.label===name)).filter(Boolean);
      // A filtered gallery may have none of the usual prompts.
      const current=[...preferred];
      for(const kind of ['rule','set','paper','rule','rule','set','paper','rule']){
        if(current.length===5)break;
        const next=items.find(x=>x.kind===kind&&!current.includes(x)&&
          (kind!=='rule'||x.label.length>=8)&&x.label.length<=55);
        if(next)current.push(next);
      }
      return current;
    }
    const parts=q.split(' ');
    const ranked=[];
    for(const item of items){
      const tokens=(item.text+' '+item.other).split(' ');
      if(!parts.every(part=>tokens.some(t=>t.startsWith(part))))continue;
      // Prefer readable titles over short equation codes. A bare gate like
      // T should bring up “Two T gates” before words such as “Triforce”.
      let score=item.text===q?0:item.text.startsWith(q)?1:
        item.text.includes(' '+q)?2:parts.every(w=>item.text.includes(w))?3:4;
      if(item.kind==='rule'&&item.label.length<4)score+=7;
      if(item.kind==='paper'&&q.length>1&&tokens.includes(q))score=Math.min(score,1);
      if(q.length===1&&item.text.split(' ').includes(q))score-=3;
      if(q==='h'&&item.text.includes('hadamard'))score-=3;
      ranked.push({item,score});
    }
    ranked.sort((a,b)=>a.score-b.score||a.item.label.length-b.item.label.length||
      a.item.label.localeCompare(b.item.label,'en'));
    return ranked.slice(0,5).map(x=>x.item);
  }
  function bind(input,list,pick,getEntries){
    let items;
    const reset=combobox(input,list,pick,text=>{
      items??=choices(getEntries());
      return suggest(items,text);
    },types);
    return ()=>{items=null;reset()};
  }
  // Both searches share the keyboard, pointer, IME and focus behaviour.
  function combobox(input,list,pick,options,labels){
    let visible=[],index=-1;
    function close(){
      if(index>=0)input.removeAttribute('aria-activedescendant');
      index=-1;
      list.hidden=true;
      input.setAttribute('aria-expanded','false');
    }
    function open(){
      visible=options(input.value);
      if(!visible.length){close();return}
      if(index>=0)input.removeAttribute('aria-activedescendant');
      index=-1;
      list.innerHTML='<div role="presentation" class="rs-heading">'+(input.value.trim()?'Suggestions':'Try a search')+'</div>'+
        visible.map(({kind,label,context},i)=>
          '<div id="rs-'+i+'" role="option" aria-selected="false" data-option="'+i+'">'+
          '<span class="rs-type">'+labels[kind]+'</span><span class="rs-label">'+
          esc(kind==='paper'?label.replace(/ (\d{4}[a-z]?)$/,' ($1)'):label)+
          (context?' <span class="rs-context">· '+esc(context)+'</span>':'')+'</span></div>').join('');
      list.hidden=false;
      list.scrollTop=0;
      input.setAttribute('aria-expanded','true');
    }
    function choose(i){
      const item=visible[i];
      if(!item)return;
      input.value=item.label;
      close();
      pick(item);
    }
    input.onfocus=open;
    input.onclick=()=>{if(list.hidden)open()};
    input.onblur=close;
    input.addEventListener('input',e=>{if(!e.isComposing)open()});
    input.oncompositionstart=close;
    input.oncompositionend=open;
    input.onkeydown=e=>{
      if(e.isComposing||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return;
      if(e.key==='Escape'&&!list.hidden){
        e.preventDefault();close();return;
      }
      if(e.key==='Enter'&&!list.hidden){
        e.preventDefault();
        if(index<0)close();else choose(index);
        return;
      }
      if(!['ArrowDown','ArrowUp'].includes(e.key))return;
      if(list.hidden)open();
      if(list.hidden)return;
      e.preventDefault();
      const last=list.children[index+1];
      if(index>=0)last.setAttribute('aria-selected','false');
      index=e.key==='ArrowDown'?(index+1)%visible.length:(index<=0?visible.length-1:index-1);
      const option=list.children[index+1];
      option.setAttribute('aria-selected','true');
      input.setAttribute('aria-activedescendant',option.id);
      option.scrollIntoView({block:'nearest'});
    };
    list.onmousedown=e=>e.preventDefault();
    list.onclick=e=>{
      const option=e.target.closest('[data-option]');
      if(option)choose(+option.dataset.option);
    };
    return close;
  }
  return {types,labelFor,choices,suggest,bind,combobox,clean};
})();
