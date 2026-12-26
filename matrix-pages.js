'use strict';
// A single result is reused by the dimension index and its original paper.
const matrixPages=(()=>{
  const {all,rows,forPaper}=matrixLibrary;
  const href=s=>'#papers/'+s.paper+'/'+s.id;
  const link=s=>'<a href="'+href(s)+'">'+esc(s.name)+'</a>';
  const links=key=>forPaper(key).map(link).join('');
  const mode=id=>all.some(s=>s.existing&&s.id===id)?
    '<p class="ml-mode">Mode matrices · Uₙ(ℂ) for n ≥ 1. On the single-photon space, parallel composition is direct sum. P acts on one coordinate and B on two adjacent coordinates.</p>':'';
  const family=id=>{
    const ids={ct:['mlgrey'],integral:['mlorth'],tofhad:['mlscaled'],fullreal:['mlpi','mlclem'],gaussian:['mlgauss']}[id];
    return ids?'<div class="refs">'+rows.filter(s=>ids.includes(s.id)).map(s=>'<a href="'+href(s)+'">'+
      esc(PAPERS[s.paper].short)+' · '+esc(s.table)+' →</a>').join('')+'</div>':'';
  };
  function filters(n,q){
    const params=new URLSearchParams();
    if(valid(n))params.set('n',n);
    if(q)params.set('q',q);
    return params;
  }
  const suffix=p=>p.toString()?'?'+esc(p.toString()):'';
  const valid=n=>/^[1-9][0-9]*$/.test(n)&&Number.isSafeInteger(Number(n));
  const back=key=>{
    const p=hashParams();
    return all.some(s=>s.paper===key)?'<a href="#map/matrix'+suffix(filters(p.get('n'),p.get('q')))+'">By matrix dimension</a>':'';
  };
  // Never infer a circuit width or verification status from a matrix dimension.
  function matches(s,n){
    return !n||(s.only?n===s.only:n>=(s.min||1)&&(!s.max||n<=s.max)&&(!s.even||n%2===0));
  }
  function indexed(s){
    const p=PAPERS[s.paper];
    return [s.group,s.group.replace('ₙ','(n)'),s.name,s.gates,s.where,s.range,p.title,p.short,p.authors,citationYear(p),p.id,s.category,
      'm-level multi-level operators matrix matrices',s.existing?'single photon optics':''].join(' ');
  }
  const keywords=key=>all.filter(s=>s.paper===key).map(indexed).join(' ');
  function index(){
    const params=hashParams();
    el.innerHTML=`<article class="sub research paper-index ml-index">
      <h1>Completeness</h1>
      <div class="paper-tools">${paperPages.views('matrix')}
        <div class="paper-filters"><label class="ml-input">Dimension n
          <input type="text" inputmode="numeric" id="ml-n" maxlength="16" placeholder="All" autocomplete="off"></label>
          <label class="search">${icon('search')}<input type="search" id="ml-q" aria-label="Search groups, generators and authors" placeholder="Group or author"></label>
        </div>
      </div>
      <p class="ml-intro">An <i>m</i>-level operator acts on <i>m</i> of the <i>n</i> basis vectors and fixes the rest. Completeness here concerns exact matrix products. A circuit presentation requires a separate proof.</p>
      ${proofStatus.legend('Matrix completeness')}
      <div class="paper-count"><span id="ml-count" role="status"></span><button class="textbtn" id="ml-clear">Clear filters</button></div>
      <div id="ml-list"></div></article>`;
    const field=$('#ml-n'),query=$('#ml-q'),reset=$('#ml-clear');
    field.value=params.get('n')||'';
    query.value=params.get('q')||'';
    function draw(){
      const n=field.value.trim(),q=query.value.trim(),bad=n&&!valid(n);
      const words=norm(q).split(/\s+/);
      const hits=bad?[]:all.filter(s=>matches(s,Number(n))&&words.every(w=>norm(indexed(s)).includes(w)));
      const params=filters(n,q),search=suffix(params);
      reset.hidden=!n&&!q;
      field.setAttribute('aria-invalid',bad?'true':'false');
      $('#ml-count').textContent=bad?'Enter a positive integer for n.':(reset.hidden?'':hits.length+' of ')+all.length+' presentations';
      const category=s=>s.category||'Dyadic and cyclotomic matrices';
      $('#ml-list').innerHTML=hits.length?[...new Set(hits.map(category))].map(group=>{
        const list=hits.filter(s=>category(s)===group);
        return `<section class="ml-group"><h2>${esc(group)}</h2>
          <div class="ml-grid ml-head" aria-hidden="true"><span>Matrix group</span><span>Dimension</span><span>Generators</span><span>Source</span><span>Proof</span></div>
          ${list.map(s=>{
            const p=PAPERS[s.paper],ref=p.short+' ('+citationYear(p)+')';
            return `<div class="ml-line">
              <a class="ml-grid" href="${href(s)+search}">
                <span class="ml-group-name"><strong>${esc(s.group)}</strong><small>${esc(s.name)}</small></span>
                <span class="ml-range">${esc(s.range)}${s.restriction?'<small>'+esc(s.restriction)+'</small>':''}</span>
                <span class="ml-letters">${esc(s.gates)}</span><span class="ml-ref">${esc(ref)} ↗</span>
              </a>${proofStatus.mark(s.id,'complete',0,true)}</div>`;
          }).join('')}</section>`;
      }).join(''):bad?'':'<p>No matching presentation. Try a different dimension or author.</p>';
      saveHash('map/matrix',params);
    }
    field.oninput=query.oninput=draw;
    reset.onclick=()=>{field.value=query.value='';draw();field.focus()};
    draw();
  }

  // Local blocks act in the indicated basis order. The untouched coordinates
  // are omitted. Each block exposes its rows to assistive technology.
  const blocks={
    X:['X','0 1','1 0'],
    H:['H = 1/√2 ×','1 1','1 −1'],
    G:['K = 1/(1+i) ×','1 1','1 −1'],
    T:['K = ½ ×','1 1 1 1','1 −1 1 −1','1 1 −1 −1','1 −1 −1 1'],
    P:['t[i]','0 ζ⁻ⁱ','ζⁱ 0'],
    R:['R(θ)','cos θ −sin θ','sin θ cos θ']
  };
  function block(k){
    const [label,...lines]=blocks[k];
    return '<span class="ml-block" role="img" aria-label="'+esc(label+' matrix, rows '+lines.join(', '))+'"><span>'+esc(label)+'</span>'+
      '<span class="ml-bracket" aria-hidden="true">'+lines.map(line=>'<span>'+line.split(' ').map(x=>'<span>'+esc(x)+'</span>').join('')+'</span>').join('')+'</span></span>';
  }
  const math=text=>esc(text).replace(/([a-zA-ZωΣ]′?)\[([^\]]+)\]/gu,'<span class="ml-op">$1<sub>[$2]</sub></span>');
  function section(s,many){
    const {id,paper,group,name,where,page,claim,gates,range,table,rules,defs}=s;
    const source=s.url||pageURL(paper,s.at);
    const locator=s.where==='Agda development'?ext(source,where+' ↗'):refLink(paper,page,where+' ↗');
    const [summary,label,issue,basis,refs]=s.note||[];
    const notes=s.note?sourceDisclosure(id,{summary,entries:[{label,issue,basis,links:refs}]}):'';
    const base=rows.find(x=>x.id===s.inherit);
    return `<section class="paper-result ml-result" id="result-${id}" tabindex="-1" aria-labelledby="ml-title-${id}">
      <h2 id="ml-title-${id}">${esc(group)} · ${esc(name)}</h2>
      <div class="paper-locator">${esc(range)} · ${locator} ${proofStatus.mark(id)}</div>
      <p class="result-claim">${esc(claim)}</p>
      <p class="ml-generators"><strong>Generators</strong> ${math(gates)}</p>
      <div class="ml-blocks">${[...s.blocks].map(block).join('')}</div>
      <div class="ml-defs">${defs.map(x=>'<p>'+esc(x)+'</p>').join('')}</div>
      ${notes}
      <div class="law-list"><h3>Relations <span>${ext(source,esc(table)+' ↗')}</span></h3>
      ${base?'<p>Include every relation in <a href="'+href(base)+'">Table 1</a> above, together with the following.</p>':''}
      <p class="ml-order">Matrix products act rightmost first. I is the identity.</p>
      <table class="ml-table" aria-label="${esc(name)} relations"><tbody>
        ${rules.map(([tag,formula,condition])=>'<tr><th scope="row">'+esc(tag)+'</th><td><span class="ml-equation">'+math(formula)+'</span>'+
          (condition?'<small>'+esc(condition)+'</small>':'')+'</td></tr>').join('')}
      </tbody></table>
      </div>
      ${s.links?'<div class="refs ml-links">'+s.links.map(([u,t])=>ext(u,esc(t)+' ↗')).join('')+'</div>':''}
      <div class="paper-return">${back(paper)}${many?'<a href="#papers/'+paper+'">Back to results ↑</a>':''}</div>
    </section>`;
  }
  return {index,section,links,back,family,mode,keywords,matches};
})();
