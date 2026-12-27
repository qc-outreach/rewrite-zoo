'use strict';
// Exercise the shipped routes in both entry points. Build expectations from the
// source catalogues so dropping a paper or a result from the index fails here.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');

function load(base){
  const nodes=new Map(),location={hash:'#map/papers'};
  function get(key){
    if(!nodes.has(key))nodes.set(key,{querySelector:get,querySelectorAll:()=>[],
      value:'',innerHTML:'',addEventListener(){},setAttribute(){},insertAdjacentHTML(){},
      focus(){},scrollIntoView(){this.scrolled=true}});
    return nodes.get(key);
  }
  const ctx=vm.createContext({console,URLSearchParams,location,document:get('document'),layoutChoice:'dawn',
    history:{replaceState(a,b,hash){location.hash=hash}},window:{addEventListener(){},scrollTo(){}}});
  const shell=fs.readFileSync(base+'index.html','utf8');
  for(const [,file] of shell.matchAll(/<script defer src="(.+?)\?/g)){
    vm.runInContext(fs.readFileSync(base+file,'utf8'),ctx,{filename:file});
  }
  return vm.runInContext('({matrixLibrary,proofStatus,sourceNotes,PAPERS,citationYear,problems,LANDSCAPE,FRAGMENTS,scopedFamilySource,catalogueEntries,theories,discreteResults,editionNotes,resultNotes,'+
    'catalogueLink,discreteSource,sourceForLaw,pageURL,esc,$,location,navigate(hash){location.hash=hash;route();return el.innerHTML}})',ctx);
}

const visible=html=>html.replace(/<details\b[^>]*>[\s\S]*?<\/details>/g,'');
const links=html=>new Set(Array.from(html.matchAll(/\shref="([^"]+)"/g),m=>m[1]));
const citations=html=>Array.from(html.matchAll(/<a href="([^"]+)"[^>]*>([^<]+)<\/a>/g),m=>[m[1],m[2]]);
for(const base of ['','preview/']){
  const {matrixLibrary,proofStatus,sourceNotes,PAPERS,citationYear,problems,LANDSCAPE,FRAGMENTS,scopedFamilySource,catalogueEntries,theories,discreteResults,editionNotes,resultNotes,
    catalogueLink,discreteSource,sourceForLaw,pageURL,esc,$,location,navigate}=load(base);

  assert.equal(PAPERS.equa.short,'Bian, Li et al.');
  // Theory entries also present in the rule catalogue are a single result.
  const entries=[...catalogueEntries.filter(s=>s.kind!=='topic'),...theories];
  const index=links(visible(navigate('#map/papers')+$('.paper-list').innerHTML));
  assert($('.paper-list').innerHTML.includes('Bian, Li et al.'),'EquaCert credit in the paper list');
  assert(index.has('#map'),'Width matrix unavailable from Completeness');
  for(const key of new Set(['cvheurtel',...entries.filter(s=>!s.role).map(s=>s.paper)])){
    assert(index.has('#papers/'+key),'Missing paper '+key);
  }
  for(const s of entries.filter(s=>s.role==='Selected rewrites')){
    assert(!index.has('#papers/'+s.paper),'Selection labelled as completeness '+s.paper);
  }
  navigate('#map/papers?q=Makary&topic='+encodeURIComponent(PAPERS.makary.topic));
  const filtered=links($('.paper-list').innerHTML);
  assert(filtered.has('#papers/makary')&&!filtered.has('#papers/minimal'));
  $('#paper-clear').onclick();
  assert(links($('.paper-list').innerHTML).has('#papers/minimal'));
  for(const path of ['#map','#map/ct/2']){
    $('#matrix').innerHTML='';
    const page=navigate(path);
    assert(links(visible(page)).has('#map/papers'),'Missing link back to By paper');
    assert.doesNotMatch(page,/Related topics/);
    const matrix=$('#matrix').innerHTML;
    assert.match(matrix,/class="width-map"/);
    for(const m of LANDSCAPE)assert(matrix.includes('data-row="'+m.id+'"'),m.id);
    assert.match($('#mapInfo').innerHTML,/Clifford\+T/);
  }

  for(const m of LANDSCAPE){
    navigate('#map/'+m.id+'/2');
    const info=$('#mapInfo').innerHTML;
    assert(links(visible(info)).has('#papers/'+m.paper),'Missing direct paper link for '+m.id);
    assert.doesNotMatch(info,/href="#(?:theory|presentation)\//,m.id);
    if(['tofhad','bscs'].includes(m.id))assert(info.includes('Bian, Li et al. · Figure 6'),m.id);
  }

  // A resolved question should lead to its theorem from old bookmarks as well.
  assert(index.has('#papers/fengrefined'));
  const refined=navigate('#open/mixed-replacement');
  assert(refined.includes(esc(PAPERS.fengrefined.title)));
  assert(links(refined).has(pageURL('fengrefined',5))&&links(refined).has('#papers/feng'));
  assert(links(navigate('#papers/feng')).has('#papers/fengrefined'));
  navigate('#map/feng/3');
  assert(links($('#mapInfo').innerHTML).has('#papers/fengrefined'));
  assert(links(navigate('#families/results/mixedtoffoli')).has('#papers/fengrefined'));

  // The list is curated independently of the source's mathematical status.
  const openIndex=navigate('#open');
  assert(links(openIndex).has('#contribute/update'));
  assert.match(openIndex,/Literature last reviewed on/);
  // Match each rendered question to the closest topic, paper and locator.
  function checkGroups(entries){
    const markup=$('.records').innerHTML;
    const ordered=[...entries.filter(x=>x.type!=='direction'),...entries.filter(x=>x.type==='direction')];
    const headings=[],papers=[];
    const blocks=[...markup.matchAll(/<div class="problem-paper">([\s\S]*?)<\/div>/g)];
    for(const [i,item] of ordered.entries()){
      const prev=ordered[i-1],directions=item.type==='direction';
      const topic=!prev||item.kind!==prev.kind||directions!==(prev.type==='direction');
      if(topic)headings.push(esc(item.kind));
      if(topic||item.sources[0][0]!==prev.sources[0][0])papers.push([]);
      papers.at(-1).push(item);
    }
    assert.deepEqual([...markup.matchAll(/class="topic-heading">([^<]+)</g)].map(m=>m[1]),headings);
    assert.equal(markup.includes('class="direction-heading"'),ordered.some(x=>x.type==='direction'));
    assert.doesNotMatch(markup,/\bResearch direction\b/);
    assert.equal(blocks.length,papers.length);
    for(const [index,[,block]] of blocks.entries()){
      const group=papers[index],paper=PAPERS[group[0].sources[0][0]];
      const heading=block.match(/<p class="problem-source">(.*?)<\/p>/)[1];
      assert(heading.includes(esc(paper.short+' ('+citationYear(paper)+')')),group[0].id);
      const rows=[...block.matchAll(/<li>(.*?)<\/li>/g)];
      assert.equal(rows.length,group.length);
      for(const [j,{id,type,sources}] of group.entries()){
        const row=rows[j][1], [key,page,where,url]=sources[0];
        assert.equal(row.match(/href="#open\/([^"?]+)/)[1],id);
        assert.equal(row.includes('class="problem-conjecture">Conjecture</span>'),type==='conjecture',id);
        assert(links(heading+row).has(esc(url||pageURL(key,page))),id);
        for(const part of where.split(' · ')){
          const shared=group.every(p=>p.sources[0][2].split(' · ').includes(part));
          assert((shared?heading:row).includes(esc(part)),id+' '+part);
        }
      }
    }
  }
  checkGroups(problems);
  const listed=links($('.records').innerHTML);
  assert(!listed.has('#open/mixed-replacement'));
  for(const [id,path] of [['ct','ct/3'],['cs','cs/4'],['bscs','bscs/4'],
    ['tofhad','tofhad/4'],['rev','rev/5'],['independence','rev/4?claim=minimal']]){
    const target='#open/'+id,kept=['ct','cs','bscs'].includes(id);
    assert.equal(listed.has(target),kept,target);
    const page=navigate(target);
    assert.equal(page.includes('href="#contribute/update/'+id+'"'),kept,target);
    if(!kept)assert.deepEqual(links($('.records').innerHTML),listed);
    navigate('#map/'+path);
    const panel=$('#mapInfo').innerHTML;
    assert.match(panel,/Open in source/,path);
    assert.deepEqual([...links(panel)].filter(h=>h.startsWith('#open/')),kept?[target]:[],path);
  }

  // Check all citations, detail routes and contribution contexts, including
  // questions that concern matrix dimensions or algorithmic cost, not widths.
  assert.equal(new Set(problems.map(p=>p.id)).size,problems.length);
  assert.equal(new Set(problems.map(p=>p.title)).size,problems.length);
  const papersWithQuestions=new Set();
  for(const entry of problems){
    const {id,title,detail,kind,sources,type}=entry;
    assert.match(id,/^[a-z0-9-]+$/);
    assert(listed.has('#open/'+id)&&kind&&sources.length,id);
    assert([undefined,'conjecture','direction'].includes(type),id);
    assert.doesNotMatch(title+' '+detail,/Toffoli(?:\+|–|-)H|seven (?:reversible |Boolean )?rules|Clifford\s+\+/i,id);
    const page=navigate('#open/'+id);
    assert(page.includes(esc(title))&&page.includes(esc(detail)),id);
    if(entry.followUp)assert(links(page).has(entry.followUp[1]),id);
    assert(links(page).has('#contribute/update/'+id),id);
    assert.doesNotMatch(page,/undefined|NaN|\[object Object\]/,id);
    for(const [key,num,where,url] of sources){
      assert(Object.hasOwn(PAPERS,key)&&where&&Number.isInteger(num)&&num>=0,id);
      const target=url||pageURL(key,num);
      assert.match(target,/^https:\/\//);
      if(num)assert(target.endsWith('#page='+num),id);
      assert(links(page).has(esc(target))&&links(page).has('#papers/'+key),id);
      papersWithQuestions.add(key);
    }
  }
  for(const key of papersWithQuestions){
    navigate('#open?paper='+key);
    checkGroups(problems.filter(x=>x.sources.some(([k])=>k===key)));
    const shown=links($('.records').innerHTML);
    for(const {id,sources} of problems){
      assert.equal(shown.has('#open/'+id+'?paper='+key),sources.some(([k])=>k===key),id);
    }
  }
  assert(links(navigate('#open/ct?paper=equa')).has('#open?paper=equa'));
  navigate('#open');
  const search=$('input');
  search.value='Blake Clifford + T';
  search.oninput();
  assert.match($('.records').innerHTML,/#open\/ct-independence\?/);
  search.value='__unmatched__';
  search.oninput();
  assert.match($('.records').innerHTML,/No matches/);
  $('[data-clear]').onclick();
  assert.deepEqual(links($('.records').innerHTML),listed);
  console.log(base+'index.html:',problems.length,'questions and directions across',papersWithQuestions.size,'sources passed.');

  let total=0,drawings=0;
  for(const [key,paper] of Object.entries(PAPERS)){
    const path='#papers/'+key,html=navigate(path),shown=visible(html);
    assert.equal(links(html).has('#open?paper='+key),papersWithQuestions.has(key),path);
    assert.doesNotMatch(html,/paper-extras|Related presentation|<details\b[^>]*\bml-set\b/,path);
    assert.doesNotMatch(html,/undefined|NaN|\[object Object\]/,path);
    assert(shown.includes(esc(paper.title)),path);
    assert(shown.includes('href="#contribute/correction/'+key+'">Suggest a correction</a>'),path);
    assert.doesNotMatch(html,/Copy link<\/button>/i,path);
    const ids=Array.from(html.matchAll(/\sid="([^"]+)"/g),m=>m[1]);
    assert.equal(new Set(ids).size,ids.length,'Duplicate HTML IDs in '+path);
    for(const [,id] of html.matchAll(/<table [^>]*aria-labelledby="([^"]+)"/g)){
      assert(ids.includes(id),'Missing table heading '+id+' in '+path);
    }
    if(key==='cvheurtel'){
      for(const name of ['cvpassiveminimal','cvvacuum','cvfinitephoton']){
        assert(shown.replace(/<button\b[^>]*data-proof-id=[^]*?<\/button>/g,'').includes(esc(scopedFamilySource[name][1])),name);
      }
    }
    if(key==='equa'){
      for(const f of Object.values(FRAGMENTS))assert(shown.includes(esc(f.circuit)),f.name);
    }
    const expected=[...entries.filter(s=>s.paper===key),...matrixLibrary.forPaper(key)];
    const starts=Array.from(shown.matchAll(/<section\b[^>]*\sid="result-([^"]+)"[^>]*>/g));
    assert.deepEqual(starts.map(m=>m[1]).sort(),expected.map(s=>s.id).sort(),path);
    for(const [i,start] of starts.entries()){
      const id=start[1],s=expected.find(r=>r.id===id),target=path+'/'+id;
      const body=shown.slice(start.index,starts[i+1]?.index);
      const claim=s.group&&s.claim?s.claim:s.kind==='legacy'?discreteResults[id]:s.kind==='edition'?editionNotes[id][1]:resultNotes[id][0];
      const expectedClaim=esc(claim).replace('(√2)^(q)','(√2)<sup>q</sup>');
      assert(body.replace(/<button\b[^>]*data-proof-id=[^]*?<\/button>/g,'').replace(/<a href="#[^"]+">([^<]+)<[/]a>/g,'$1').includes(expectedClaim),'Missing claim at '+target);
      if(expected.length>1)assert(shown.includes('href="'+target+'"'),'Missing jump to '+target);
      if(matrixLibrary.rows.includes(s)){
        assert.equal((body.match(/<th scope="row">/g)||[]).length,s.rules.length,target);
        assert(body.includes(esc(s.range))&&body.includes('href="#map/matrix"'),target);
        assert(links(body).has(esc(s.url||pageURL(key,s.at))),target);
        assert(body.includes('data-proof-id="'+id+'"'),target);
        continue;
      }
      const rows=s.kind?s.rows:s.rules;
      assert.equal((body.match(/<table class="law-table"/g)||[]).length,Number(rows.length>0),target);
      const rendered=Array.from(body.matchAll(/<tr class="scheme"[^>]*>[\s\S]*?<\/tr>/g),m=>m[0]);
      assert.equal(rendered.length,rows.length,target);
      // Check the precise figure or equation, even for citations on the same PDF page.
      const sources=Array.from(rows,row=>{
        if(s.kind==='legacy'){
          const {url,figure}=discreteSource(s,row);
          return [esc(url),'Fig. '+esc(figure)+' ↗'];
        }
        if(s.kind==='edition'){
          const page=row[6]||s.page;
          return [esc(pageURL(s.rulePaper||key,page)),'p. '+page+' ↗'];
        }
        const paper=sourceForLaw(s,row);
        const label=(paper===key?'':PAPERS[paper].short+' · ')+row[4];
        return [esc(pageURL(paper,row[5]||s.page)),esc(label)+' ↗'];
      });
      const shared=sources.length>1 && sources.every(([url,label])=>url===sources[0][0] && label===sources[0][1]);
      if(rows.length){
        const heading=body.match(/<h3 id="[^"]+-laws-title">([\s\S]*?)<\/h3>/);
        assert(heading,target);
        assert.deepEqual(citations(heading[1]),shared?[sources[0]]:[],target);
      }
      for(const [j,row] of rows.entries()){
        const href=s.kind?catalogueLink(s,row):'#theory/'+id+'/'+(j+1);
        assert(links(rendered[j]).has(esc(href)),'Missing link to '+href);
        const refs=rendered[j].match(/<div class="refs">([\s\S]*?)<\/div>/);
        assert(refs,'Missing SVG download container for '+href);
        assert.deepEqual(citations(refs[1]),shared?[]:[sources[j]],href);
        assert.match(rendered[j],/<svg\b[^>]*role="img"/,href);
      }
      drawings+=rendered.length;
      total++;
    }
  }
  // Rewrite rules exposes the relations themselves, including the two optical
  // tables. Compare by position because some source numbers occur twice.
  const rulesPage=navigate('#rules/matrix');
  const notation=html=>html.match(/<details class="mn-guide">[\s\S]*?<\/details>/g)||[];
  const guide=notation(rulesPage);
  assert.equal(guide.length,1);
  assert(guide[0].includes('How to read matrix notation'));
  assert(guide[0].includes('0 0 1 0, 0 1 0 0, 1 0 0 0, 0 0 0 1'));
  const terms=html=>Array.from(html.matchAll(/<button type="button" class="mn-term" aria-description="([^"]+)">([\s\S]+?)<\/button>/g),
    ([,description,label])=>[label.replace(/<[^>]+>/g,''),description]);
  assert.match(rulesPage,/<a [^>]*href="#rules\/matrix"[^>]*aria-current="page"/);
  assert.doesNotMatch(rulesPage,/By circuit family|By rule set|href="#map[^"]*" aria-current/);
  const ruleTables=()=>$('#ml-list').innerHTML;
  const tables=ruleTables();
  assert.doesNotMatch(tables,/\bundefined\b|\(null\)/);
  const sections=Array.from(tables.matchAll(/<details\b(?=[^>]*\bclass="[^"]*\bml-set\b)[^>]*\sid="result-([^"]+)"[^>]*>/g));
  const ids=Array.from(tables.matchAll(/\sid="([^"]+)"/g),m=>m[1]);
  assert.equal(new Set(ids).size,ids.length,'Duplicate HTML IDs in matrix rules');
  assert.deepEqual(sections.map(m=>m[1]).sort(),Array.from(matrixLibrary.all,s=>s.id).sort());
  for(const [i,start] of sections.entries()){
    const id=start[1],s=matrixLibrary.all.find(entry=>entry.id===id);
    // Closed by default, with no exclusive group. Leave correction notes collapsed.
    assert.doesNotMatch(start[0],/\s(?:open|name)\b/,id);
    const panel=visible(tables.slice(start.index+start[0].length,sections[i+1]?.index));
    const summary=panel.match(/^\s*<summary\b[^>]*>([\s\S]*?)<\/summary>/);
    assert(summary&&panel.includes('</details>'),id);
    assert.doesNotMatch(summary[1],/<(?:a|button|input|select)\b/,id);
    const body=panel.slice(summary[0].length).split('</details>')[0];
    const paper=PAPERS[s.paper],year=citationYear(paper);
    const buttons=terms(body);
    assert.deepEqual(buttons.map(([label])=>label),s.gates.split(', ').map(g=>g.split(' if ')[0]),id);
    if(id==='mlorth')assert.match(buttons[0][1],/sign of coordinate a/);
    if(id==='mlwreath')assert.match(buttons[0][1],/exp\(2πi\/r\)/);
    if(s.blocks?.includes('G'))assert.match(buttons.find(([g])=>g.startsWith('K['))[1],/exp\(−iπ\/4\)/);
    if(s.blocks?.includes('T'))assert.match(buttons.find(([g])=>g.startsWith('K['))[1],/H ⊗ H/);
    assert.match(year,/^[0-9]{4}[a-z]?$/,id);
    for(const text of [s.group,s.name,s.range,paper.short+' ('+year+')']){
      assert(summary[1].replace(/<[^>]+>/g,'').includes(esc(text)),id+' '+text);
    }
    assert(links(body).has('#papers/'+s.paper+'/'+id),id);
    if(s.existing){
      const t=theories.find(entry=>entry.id===id);
      assert.equal((body.match(/<tr class="scheme"/g)||[]).length,t.rules.length,id);
      if(id==='cvpprs')assert.equal((body.match(/aria-label="[^"]* rewrites to /g)||[]).length,t.rules.length,id);
      for(const row of t.rules)assert(links(body).has(esc(pageURL(sourceForLaw(t,row),row[5]||t.page))),id);
      continue;
    }
    assert(links(body).has(esc(s.url||pageURL(s.paper,s.at))),id);
    const rows=Array.from(body.matchAll(/<tr[^>]*>\s*<th scope="row">([^<]+)<\/th>\s*<td>([\s\S]*?)<\/td>/g),
      ([,tag,law])=>[tag,law.replace(/<[^>]+>/g,'').trim()]);
    assert.deepEqual(rows,Array.from(s.rules,([tag,law,condition=''])=>[esc(tag),esc(law+condition)]),id);
  }
  navigate('#rules/matrix?n=4&q=scaled+integral');
  assert(ruleTables().includes('id="result-mlscaled"')&&!ruleTables().includes('id="result-mlorth"'));
  assert(links(ruleTables()).has('#papers/dyadicorthogonal/mlorth'),'Missing inherited relations');
  $('#ml-q').value='Greylyn';
  $('#ml-q').oninput();
  assert.equal(location.hash,'#rules/matrix?n=4&q=Greylyn');
  assert(ruleTables().includes('id="result-mlgrey"'));
  $('#ml-n').value='5';
  $('#ml-n').oninput();
  assert(!ruleTables().includes('id="result-mlgrey"'));
  $('#ml-clear').onclick();
  assert.equal(location.hash,'#rules/matrix');
  assert.deepEqual(Array.from(ruleTables().matchAll(/\sid="result-([^"]+)"/g),m=>m[1]),sections.map(m=>m[1]));
  // Independent disclosure, filtering, and Back from a paper preserve the chosen sets.
  const toggleSet=(id,open)=>{
    const panel=$('#result-'+id);
    panel.isConnected=true;
    panel.open=open;
    panel.ontoggle();
  };
  toggleSet('mlgrey',true);
  toggleSet('cvpprs',true);
  assert.equal(location.hash,'#rules/matrix?open=mlgrey&open=cvpprs');
  $('#ml-q').value='Greylyn';$('#ml-q').oninput();
  assert(ruleTables().includes('id="result-mlgrey" open'));
  assert(!ruleTables().includes('id="result-cvpprs"'));
  $('#ml-clear').onclick();
  const shared=location.hash;
  navigate('#papers/greylyn/mlgrey');
  navigate(shared);
  assert(ruleTables().includes('id="result-mlgrey" open'));
  assert(ruleTables().includes('id="result-cvpprs" open'));
  toggleSet('mlgrey',false);
  assert.equal(location.hash,'#rules/matrix?open=cvpprs');
  toggleSet('cvpprs',false);
  assert.equal(location.hash,'#rules/matrix');
  navigate('#rules/matrix?open=unknown');
  assert.equal(location.hash,'#rules/matrix');
  assert.equal(ruleTables(),tables);

  // The dimension index links to paper sections, never to wire counts.
  const verified=new Set(['mlgrey','mlgauss','mlorth','mlscaled','mlpi','mlclem']);
  assert(index.has('#map/matrix'));
  assert(links(navigate('#map')).has('#map/matrix'));
  const all=navigate('#map/matrix');
  assert.deepEqual(notation(all),guide);
  const presentationList=$('#ml-list').innerHTML;
  assert.deepEqual(terms(presentationList),terms(tables));
  for(const [a] of presentationList.matchAll(/<a\b[^>]*>[\s\S]*?<\/a>/g))assert.doesNotMatch(a,/mn-term/);
  assert.match(all,/href="#map\/matrix" aria-current="page"/);
  assert.doesNotMatch(all+$('#ml-list').innerHTML,/<details\b[^>]*\bml-set\b/);
  const items=links($('#ml-list').innerHTML);
  assert.equal(items.size,matrixLibrary.all.length);
  for(const s of matrixLibrary.all){
    const href='#papers/'+s.paper+'/'+s.id;
    assert(index.has('#papers/'+s.paper)&&items.has(href),href);
    const html=navigate(href);
    assert($('#result-'+s.id).scrolled,href);
    if(s.existing)continue;
    assert.equal(proofStatus.state(s.id)==='human',verified.has(s.id),href);
    assert.equal(proofStatus.state(s.id,'complete',2),'none',href+' counted as two wires');
    if(s.note){
      assert(html.includes('data-note-for="'+s.id+'"><summary>'+s.note[0]+'</summary>'));
      assert(!visible(html).includes(esc(s.note[2]))&&html.includes(esc(s.note[2])));
      for(const [url] of s.note[4])assert(links(html).has(esc(url)),url);
    }
  }
  for(const n of [1,2,3,4,5,8,9,16]){
    navigate('#map/matrix?n='+n);
    const list=$('#ml-list').innerHTML;
    for(const [id,show] of Object.entries({mlgrey:n<=4,mlscaled:n%2===0,mlorth:true,mlthree:n===3,
      mlfour:n===4,mleight:n===8,mlpairs:n>=8,mlreduced:n>=4,mlcomplex:n>=2,mlrot:n>=3})){
      assert.equal(list.includes('/'+id+'?n='+n+'"'),show,id+' at dimension '+n);
    }
  }
  navigate('#map/matrix?n=0');
  assert.equal($('#ml-list').innerHTML,'');
  $('#ml-clear').onclick();
  assert.equal(links($('#ml-list').innerHTML).size,items.size);
  navigate('#map/matrix?q=Greylyn');
  assert($('#ml-list').innerHTML.includes('/mlgrey'));
  assert(navigate('#papers/dyadicorthogonal/mlscaled?n=4').includes('href="#map/matrix?n=4"'));
  navigate('#map/matrix?n=4&q=Selinger');
  const filteredResult='#papers/dyadicorthogonal/mlscaled?n=4&q=Selinger';
  assert($('#ml-list').innerHTML.includes(esc(filteredResult)));
  assert(navigate(filteredResult).includes(esc('#map/matrix?n=4&q=Selinger')));
  navigate('#map/papers?q=m-level');
  assert($('.paper-list').innerHTML.includes('href="#papers/greylyn"'));
  // Correction history is opt-in. The usable rule and its premises remain visible.
  for(const [id,record] of Object.entries(sourceNotes)){
    const s=entries.find(x=>x.id===id);
    const key=s?.paper||({integral:'equa',cvheurtel:'cvheurtel'})[id];
    assert(key,'Unlinked notes for '+id);
    const routes=['#papers/'+key];
    if(s)routes.push(s.href||'#theory/'+id);
    for(const path of routes){
      const html=navigate(path);
      const start='<details class="source-notes" data-note-for="'+id+'"><summary>'+esc(record.summary)+'</summary>';
      const parts=html.split(start);
      assert.equal(parts.length,2,'Expected one collapsed note for '+id+' on '+path);
      const block=parts[1].split('</details>')[0],shown=visible(html);
      assert(record.entries.length>0);
      for(const {label,issue,basis,links:refs} of record.entries){
        for(const text of [label,issue,basis])assert(text&&block.includes(esc(text)),path+' '+label);
        assert(!shown.includes(esc(issue))&&!shown.includes(esc(basis)),'Exposed correction on '+path);
        assert(refs.length>0);
        for(const [url] of refs)assert(url.startsWith('https://')&&links(block).has(esc(url)),url);
      }
    }
  }
  assert(visible(navigate('#papers/cvgsa/cvdiscard')).includes('a ≠ 0'));
  assert(visible(navigate('#papers/linearzx/allzx')).includes('2 exp(iθ₃) cos γ'));
  assert(!visible(navigate('#papers/blake/qutrit')).includes('ω₁₂⁷'));
  assert.equal((visible(navigate('#papers/cvlov/cvpprs')).match(/aria-label="[^"]* rewrites to /g)||[]).length,11);
  assert.equal(total,entries.length);
  for(const [paper,id,other] of [['minimal','alternativeqc','exactqc'],['makary','makreal','makqubit']]){
    const html=navigate('#papers/'+paper+'/'+id);
    assert($('#result-'+id).scrolled,'Did not jump to '+id);
    for(const key of [id,other])assert(html.includes('id="result-'+key+'"'),key);
  }
  console.log(base+'index.html:',Object.keys(PAPERS).length,'papers,',total,'results,',drawings,'illustrations,',items.size,'matrix presentations and width matrix passed.');
}
