'use strict';
// Build the index only on the first visit to Search. Use the same records,
// citation labels and deep links as the individual catalogues.
const siteSearch=(()=>{
  const groups={family:'Circuit families',synthesis:'Synthesis',result:'Completeness',rule:'Rewrite rules',set:'Rule sets',
    form:'Normal forms',problem:'Open problems',paper:'Papers',page:'Pages'};
  const labels={family:'Family',synthesis:'Synthesis',result:'Result',rule:'Rule',set:'Rule set',
    form:'Normal form',problem:'Open problem',paper:'Paper',page:'Page'};
  const pages=[
    ['#families/forest','Circuit families','Forest'],
    ['#families/tree','Gate sets','Circuit family tree'],
    ['#families/all','Circuit family graph','Full graph'],
    ['#map/papers','Browse by paper','Completeness and related results'],
    ['#map','Circuit presentations','Completeness by circuit width · Minimality and independence'],
    ['#map/matrix','Matrix presentations','Completeness by matrix dimension'],
    ['#rules/all','Circuit rules','Rewrite rules · Circuit diagrams','Illustrated rules'],
    ['#rules/matrix','Matrix rules','Rewrite rules · Matrix relations','m-level operators'],
    ['#rules/families','Rules by circuit family',''],
    ['#sets','Rule sets',''],['#normal-forms','Normal forms',''],['#open','Open problems','Conjectures'],
    ['#papers','Papers','Bibliography'],['#about','About the Zoo','Zookeepers and verification'],
    ['#contribute','Contribute a result or correction','Report progress']
  ];
  const clean=text=>ruleSuggestions.clean(text.replace(/controlled[ -]not/gi,'CNOT'));
  const queryText=text=>clean(text.replace(/\bcno?\b/gi,'CX'));
  const tokens=text=>clean(text).replace(/\++/g,' ').replace(/ +/g,' ').trim();
  const cite=key=>PAPERS[key].short+' · '+citationYear(PAPERS[key]);
  let records,choices,examples;
  function build(data){
    const unique=new Map();
    records=[];
    function add(kind,title,sub,href,keywords=[],label=title,aliases=''){
      if(!title)return;
      const name=tokens(title),alias=tokens(aliases),subtitle=tokens(sub);
      const text=tokens([groups[kind],...keywords].join(' '));
      records.push({kind,title,sub,href,name,alias,subtitle,hay:' '+name+' '+alias+' '+subtitle+' '+text+' '});
      if(label.length<2||!tokens(label))return;
      const key=kind+'|'+label;
      if(!unique.has(key))unique.set(key,{kind,label,text:clean(label),other:clean(aliases)});
    }
    for(const [key,g] of circuitFamilies){
      const members=[...g.items,...g.notes].flatMap(id=>{
        const d=data[id];
        return [d?.tokens,d?.short,d?.note];
      });
      add('family',g.name,familySubtitle(key),familyResultsURL(key),[g.intro,...members]);
    }
    // Guide IDs account for editions whose presentation and family IDs differ.
    // Selected optimisation rewrites belong to the rules catalogue only.
    for(const d of Object.values(data)){
      if(d.presentation?.role)continue;
      // Family overviews without a theorem are already indexed with their family.
      const theory=theoryById(d.id);
      if(!d.presentation&&!theory)continue;
      const paper=PAPERS[d.presentation?.paper||theory.paper];
      const qualifier=theory&&theory.status!=='complete'?theoryStatus[theory.status]+' · ':'';
      add('result',d.title,qualifier+d.src[0],'#explore/'+d.id,
        [d.tokens,d.short,d.scope,d.note,theory?.theorem,paper.id],d.title,d.aliases);
    }
    for(const s of circuitRuleEntries){
      const p=PAPERS[s.paper],citation=cite(s.paper);
      const fields=[s.family,s.gates,s.dim,s.coverage,s.scope,s.role,p.title,p.authors,p.id];
      add('set',s.name,citation,s.href,[...fields,s.note,s.topic?.theorem]);
      for(const row of s.rows){
        const [code,title,,left,right,note]=row;
        add('rule',title,s.name+' · '+citation,catalogueLink(s,row),
          [s.family,p.authors,p.id,code,left,right,note]);
      }
    }
    for(const {title,sub,href,words} of synthesisData.searchIndex.values()){
      add('synthesis',title,sub,href,words);
    }
    for(const f of normalData.forms){
      add('form',f.name,f.family+' · '+cite(f.refs[0].key),normalForms.permanent(f),
        [normalForms.searchText(f).full]);
    }
    for(const item of problems){
      const type=item.type==='conjecture'?'Conjecture · ':'';
      add('problem',item.title,type+item.kind+' · '+cite(item.sources[0][0]),
        '#open/'+item.id,problemKeywords(item));
    }
    for(const [key,p] of Object.entries(PAPERS)){
      const citation=p.short+' '+citationYear(p);
      add('paper',p.title,cite(key),'#papers/'+key,[p.topic,p.note,p.scope,p.venue,matrixPages.keywords(key)],
        citation,[citation,p.authors,p.id].join(' '));
      unique.set('paper|'+p.title,{kind:'paper',label:p.title,text:clean(p.title),other:''});
      for(const m of matrixLibrary.forPaper(key)){
        add('result',m.name,cite(key)+' · '+m.where,'#papers/'+key+'/'+m.id,
          [m.claim,m.group,m.range,m.gates,m.defs,p.title,p.authors,p.id]);
      }
    }
    for(const [href,title,sub,alias=''] of pages)add('page',title,sub,href,[],title,sub+' '+alias);
    // A shared name searches across categories, so offer it only once.
    choices=[...new Map([...unique.values()].map(item=>[item.label,item])).values()];
    examples=['family|Clifford+T','rule|CNOT cancellation','form|Recursive Clifford form',
      'paper|Makary 2026a','set|Reversible circuits'].map(key=>unique.get(key)).filter(Boolean);
  }
  function suggest(text){
    if(!text.trim())return examples;
    const query=text.replace(/\bclifford\s+(t|cs|ch)\b/gi,'Clifford+$1');
    const options=ruleSuggestions.suggest(choices,query);
    // A single, already-complete suggestion would cover the first result.
    if(options.length===1&&options[0].text===clean(text))return [];
    return options;
  }

  // Match whole single-letter gates. A named fragment such as Clifford+T
  // must be contiguous, even when the query includes spaces around the +.
  function find(term){
    const query=queryText(term),q=tokens(query);
    if(!q)return [];
    const words=query.split(' ').map(tokens).filter(Boolean);
    const contains=(hay,w)=>hay.includes(' '+w+(w.length===1||w.includes(' ')?' ':''));
    const matches=Object.fromEntries(Object.keys(groups).map(k=>[k,[]]));
    for(const item of records){
      const {name,alias,hay}=item;
      if(!words.every(w=>contains(hay,w)))continue;
      const score=name===q||item.kind==='paper'&&alias.endsWith(' '+q)?0:alias===q||alias.startsWith(q+' ')?1:
        name.startsWith(q)?2:(' '+name+' ').includes(' '+q+' ')?3:
        words.every(w=>contains(' '+name+' ',w))?4:
        item.subtitle.startsWith(q)?5:6;
      matches[item.kind].push({item,score});
    }
    // When the reader gives a complete rule name, match the same rows as
    // choosing that name in Circuit rules. A set's name can otherwise
    // make “Bit flip cancellation” look like “CNOT cancellation”.
    const exact=matches.rule.filter(({item})=>item.name===q);
    if(words.length>1&&exact.length)matches.rule=exact;
    const ranked=Object.entries(matches).filter(([,rows])=>rows.length);
    for(const [,rows] of ranked)rows.sort((a,b)=>a.score-b.score||a.item.title.localeCompare(b.item.title,'en'));
    return ranked.sort((a,b)=>a[1][0].score-b[1][0].score);
  }
  function address(term,kind='',page=1,path='#explore'){
    const query=new URLSearchParams({q:term});
    if(kind)query.set('category',kind);
    if(page>1)query.set('page',page);
    return path+'?'+query;
  }
  function results(term,category,page,line){
    if(!term)return '<div class="zs-starters"><h2>Try a search</h2>'+
      examples.map(x=>line(address(x.label),x.label,labels[x.kind])).join('')+
      '<div class="zg-more"><a href="#explore/topics">All topics</a><a href="#families/all">Circuit family graph</a></div></div>';
    const found=find(term);
    if(!found.length)return '<p role="status">No matches for “'+esc(term)+'”. Try a shorter keyword, a gate or an author.</p>';
    const total=found.reduce((n,[,rows])=>n+rows.length,0);
    const selected=found.some(([kind])=>kind===category)?category:'';
    const link=(kind,name,n)=>'<a href="'+esc(address(term,kind))+'"'+
      (kind===selected?' aria-current="page"':'')+'>'+name+' <span>'+n+'</span></a>';
    const tabs=found.length===1?'':'<div role="navigation" class="zs-groups" aria-label="Filter results by category">'+
      link('','All',total)+found.map(([kind,rows])=>link(kind,groups[kind],rows.length)).join('')+'</div>';
    const compact=found.length>1&&!selected,limit=compact?4:24;
    return tabs+found.map(([kind,rows])=>{
      if(selected&&kind!==selected)return '';
      const offset=limit*(page-1),start=!compact&&offset<rows.length?offset:0;
      const shown=rows.slice(start,start+limit);
      const jump=(n,label)=>'<a href="'+esc(address(term,kind,n))+'">'+label+'</a>';
      const more=compact&&rows.length>limit?jump(1,'View all '+rows.length+' →'):'';
      const pager=compact||rows.length<=limit?'':(start?jump(page-1,'← Previous'):'')+
        '<span>'+String(start+1)+'–'+(start+shown.length)+' of '+rows.length+'</span>'+
        (start+limit<rows.length?jump(page+1,'Next →'):'');
      const items=shown.map(({item:r})=>line(r.kind==='result'&&r.href.startsWith('#explore/')?
        address(term,selected,start?page:1,r.href):r.href,r.title,r.sub)).join('');
      return '<section data-category="'+kind+'"><div class="zs-heading"><h2>'+groups[kind]+
        ' <span>'+rows.length+'</span></h2>'+more+'</div>'+items+
        (pager?'<div class="zg-more">'+pager+'</div>':'')+'</section>';
    }).join('');
  }
  function view(data,params,line){
    if(!records)build(data);
    const term=(params.get('q')||'').trim();
    const page=Math.max(1,parseInt(params.get('page'),10)||1);
    const html=`<h1>Search the Zoo</h1>
      <form class="zs-form" role="search">
        <div class="zg-search">${icon('search')}
          <input type="search" id="zg-query" aria-label="Search the Zoo" placeholder="Topic, gate, rule or author…"
            role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="zs-choices"
            autocomplete="off" enterkeyhint="search" value="${esc(term)}">
          <button type="submit">Search</button>
        </div>
        <div id="zs-choices" class="rs-popup" role="listbox" aria-label="Suggested searches" hidden></div>
      </form>
      <div id="zg-hits" aria-live="polite">${results(term,params.get('category'),page,line)}</div>`;
    function bind(focus){
      const input=$('#zg-query'),hits=$('#zg-hits');
      if(input.clientWidth<240)input.placeholder='Search the Zoo…';
      function draw(){
        const q=input.value.trim();
        hits.innerHTML=results(q,'',1,line);
        saveHash('explore',q?new URLSearchParams({q}):new URLSearchParams());
      }
      const close=ruleSuggestions.combobox(input,$('#zs-choices'),draw,suggest,labels);
      input.oninput=e=>{if(!e?.isComposing)draw()};
      input.addEventListener('compositionend',draw);
      $('.zs-form').onsubmit=e=>{e.preventDefault();close();draw();input.blur()};
      if(focus)input.focus({preventScroll:true});
    }
    return {html,bind};
  }
  return {view};
})();
