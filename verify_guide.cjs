'use strict';
// Run with Node.js. Exercise production routes, not a second copy of the data.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync('index.html','utf8');
const shortcuts=html.split('class="zg-links"')[1].split('</div>')[0];
assert.deepEqual([...shortcuts.matchAll(/href="([^"]+)"/g)].map(m=>m[1]),
  ['#families/forest','#synthesis','#map','#rules/all','#normal-forms','#open','#papers','#about']);
assert.deepEqual([...shortcuts.matchAll(/<a [^>]+>(.*?)<\/a>/gs)].map(m=>m[1].trim()),
  ['Circuit families','Synthesis','Completeness','Rewrite rules','Normal forms','Open problems','Papers','About']);
assert(html.includes('class="dawn-view"'));
assert.match(html,/<button [^>]*id="zg-open"[^>]*><span>More<\/span>/);
const menu=html.split('<dialog id="zg-menu"')[1].split('</dialog>')[0];
assert(menu.includes('<h2 id="zg-heading">More</h2>'));
assert.doesNotMatch(menu,/<details\b|<summary\b|All tools/);
assert.deepEqual([...menu.matchAll(/<a [^>]*href="([^"]+)"[^>]*>(.*?)<\/a>/gs)].map(([,href,label])=>[href,label]),[
  ['#families/all','Circuit family graph'],
  ['#contribute','Contribute a result or correction']
]);
for(const asset of ['observatory.svg','observatory-dawn.webp','observatory-dawn-4k.avif','observatory-portrait.webp','observatory-portrait-hd.avif']){
  assert(html.includes('preview/'+asset)&&fs.existsSync('preview/'+asset),asset);
}
for(const shell of [html,fs.readFileSync('preview/index.html','utf8')]){
  assert.doesNotMatch(shell,/href="#compare|Notes from the Zookeepers|(?:src|href)="(?:[.][.][/])?compare[.](?:js|css)/);
  const header=shell.split('<header')[1].split('</header>')[0];
  assert(header.includes('<a href="#map">Completeness</a>'));
  assert(!header.includes('href="#theories"'));
  const repositories=header.split('class="repo-links"')[1].split('</div>')[0];
  assert.deepEqual([...repositories.matchAll(/href="([^"]+)"/g)].map(m=>m[1]),
    ['https://github.com/qc-outreach/rewrite-zoo','https://github.com/qc-outreach/EquaCert']);
  assert.match(repositories,/>Rewrite Zoo /);
  assert.match(repositories,/>EquaCert /);
  assert.doesNotMatch(shell,/href="#(?:equacert|try)|Try EquaCert/i);
}
const intro=html.split('<section id="hero" hidden>')[1].split('</section>')[0];
assert.doesNotMatch(html,/id="explore-examples"|class="wrap specimen"|feature-equation|featured\.js|plate-(?:prev|next)/);
const curators=[
  ['Sarah Meng Li','https://sarahmengli.com/'],
  ['John van de Wetering','https://vdwetering.name/'],
  ['Xiaoning Bian','https://www.mathstat.dal.ca/~xbian/']
];
assert.deepEqual([...intro.matchAll(/<a [^>]*href="([^"]+)"/g)].map(m=>m[1]),
  ['#families/forest',...curators.map(([,url])=>url)]);
for(const area of [intro,html.split('<footer>')[1].split('</footer>')[0]]){
  const credit=area.match(/class="curator-credit">((?:\s*<span>[^]*?<\/span>)+)/)[1];
  const links=[...credit.matchAll(/<a href="([^"]+)"([^>]*)>([^<]+)<\/a>/g)];
  assert.deepEqual(links.map(([,url,,name])=>[name,url]),curators);
  for(const [,,attrs] of links)assert.match(attrs,/target="_blank" rel="noopener noreferrer"/);
}
assert(intro.includes('>Explore circuit families</a>'));
assert(!intro.includes('Can rewrite rules prove every circuit equality?'));
assert(!html.includes('href="#explore/start"')&&!html.includes('Simple homepage'));
assert(!html.includes('id="stats"'));
function loadSite(source,base='',hash=''){
  const elements=new Map(),location={hash};
  const get=key=>{
    const rendered=elements.get('#page')?.innerHTML||'';
    if(key==='#zg-query'&&!rendered.includes('id="zg-query"'))return null;
    if(key==='.feature-equation'&&!source.includes('class="feature-equation"'))return null;
    if(key==='.detaildraw svg')return {width:{baseVal:{value:300}},style:{}};
    if(!elements.has(key))elements.set(key,{
      querySelector:get,querySelectorAll:()=>[],addEventListener(){},setAttribute(){},focus(){},
      createElement(){return {}},prepend(){},
      showModal(){this.open=true},close(){this.open=false},scrollIntoView(){},insertAdjacentHTML(){}
    });
    return elements.get(key);
  };
  const ctx=vm.createContext({assert,console,URL,URLSearchParams,location,document:get('document'),layoutChoice:'dawn',
    history:{replaceState(a,b,hash){location.hash=hash}},window:{addEventListener(){},scrollTo(){}}});
  for(const [,file] of source.matchAll(/<script defer src="(.+?)\?/g)){
    vm.runInContext(fs.readFileSync(base+file,'utf8'),ctx,{filename:file});
  }
  return ctx;
}
vm.runInContext(`
const navigate=hash=>{location.hash=hash;route();return el.innerHTML};
assert.equal(el.innerHTML,'');
assert(!$('#hero').hidden);
{
  const headerLink=(hash,main)=>({hash,closest:()=>main,
    setAttribute(name,value){this[name]=value},removeAttribute(name){delete this[name]}});
  const tab=headerLink('#map',true),papers=headerLink('#papers',true);
  const queryAll=document.querySelectorAll;
  document.querySelectorAll=sel=>sel==='#sections a, .zg-links a'?[tab,papers]:queryAll(sel);
  for(const [hash,active] of [
    ['#map','#map'],['#map/ct/2?claim=minimal','#map'],
    ['#map/matrix?n=4','#map/matrix'],['#map/papers?q=Makary','#map/papers']
  ]){
    const page=navigate(hash);
    assert.equal(tab['aria-current'],'page',hash);
    assert(!papers['aria-current']);
    const views=page.split('class="paper-views"')[1].split('</div>')[0];
    assert.deepEqual([...views.matchAll(/<a href="([^"]+)"[^>]*>([^<]+)<\\/a>/g)].map(([,href,label])=>[href,label]),
      [['#map','Circuit presentations'],['#map/matrix','Matrix presentations']]);
    assert(page.includes('class="paper-browse" href="#map/papers"'));
    assert(page.includes('>Browse by paper<')&&!views.includes('Browse by paper'));
    assert.deepEqual([...page.matchAll(/href="([^"]+)" aria-current="page"/g)].map(m=>m[1]),[active]);
    if(hash==='#map')assert($('#matrix').innerHTML.includes('class="width-map"'));
  }
  // The main navigation should start at the top even from a family on mobile.
  for(const hash of ['#map','#map/matrix','#map/papers']){
    lastPage='#families/results/qubit';
    const page=navigate(hash);
    assert(page.includes('class="completeness-head"'));
  }
  navigate('#rules/all');
  assert(!tab['aria-current']);
  document.querySelectorAll=queryAll;
}
// Old links go to published results while the notes await review.
assert.equal(typeof comparePage,'undefined');
for(const [path,destination] of [
  ['','#rules/all'],['/unknown','#rules/all'],['/qubit','#families/results/qubit'],
  ['/real','#families/results/real'],['/makreal','#families/results/real'],
  ['?wires=ordered','#presentation/orderedQ'],['/real?wires=ordered','#presentation/orderedR'],
  ['/qutrit?gate=swap','#families/results/qutrit'],['/cnot?k=6','#families/results/cnot']
]){
  const body=navigate('#compare'+path);
  assert.equal(location.hash,destination,path);
  assert(!body.includes('zoo-notes')&&!body.includes('href="#compare'),path);
  assert(!document.title.includes('Zookeepers'),path);
}
for(const path of ['#rules/qubit','#rules/real','#families/qudits']){
  assert(!navigate(path).includes('href="#compare'),path);
}
assert(navigate('#families/all').includes('fm-board'));
assert($('#hero').hidden);
const noCarousel=hash=>{
  const markup=navigate(hash);
  assert.doesNotMatch(markup,/Featured circuit identities|id="explore-examples"|plate-next|feature-equation/);
  return markup;
};
const forest=noCarousel('#families/forest');
assert(forest.includes('Circuit family forest'));
assert(forest.includes('The four views overlap. Explore how the models connect and where completeness has been proved.'));
for(const t of ['qudits','angles','optics'])assert(noCarousel('#families/forest/'+t).includes('<circuit-tree'));
assert(noCarousel('#families/tree').includes('<circuit-tree'));
assert(el.innerHTML.includes('href="#families/all"'));
{
  const ids=new Set(),size=markup=>markup.split('<details class="sy-row">').length-1;
  for(const [mode,count] of [['',75],['/exact',50],['/approximate',25]]){
    const base='#synthesis'+mode,all=navigate(base);
    assert.equal(size(all),count);
    const unitary=navigate(base+'?target=unitary'),beyond=navigate(base+'?target=beyond');
    assert.equal(size(unitary)+size(beyond),count);
    assert(!unitary.includes('class="sy-scope">Isometry synthesis'));
    assert(beyond.includes('class="sy-scope">Isometry synthesis'));
    const groups=[...all.matchAll(/<section class="sy-family" id="sy-([^"]+)">/g)];
    assert(groups.length>=8);
    assert.equal(all.split('<summary>').length-1,count);
    assert.equal(all.split('class="sy-sources">').length-1,count);
    for(const part of all.split('<summary>').slice(1)){
      const brief=part.split('</summary>')[0];
      assert.equal(brief.split('<span>').length,3);
      assert(!brief.includes('href=')&&!brief.includes('sy-sources'));
      assert(part.indexOf('</summary>')<part.indexOf('class="sy-body"'));
    }
    for(const [,slug] of groups){
      navigate(base);
      $('#sy-filters').onchange({target:{value:slug,checked:true}});
      assert.equal(location.hash,base+'?family='+slug);
      const group=navigate(location.hash);
      assert.equal(group.split('class="sy-family"').length,2);
      assert(group.includes('id="sy-'+slug+'"'));
      for(const m of ['exact','approximate']){
        const url='#synthesis/'+m+'?family='+slug;
        assert.equal(group.includes('href="'+url+'"'),size(navigate(url))>0,url);
      }
      for(const row of group.split('class="sy-sources">').slice(1)){
        const links=[...row.split('</div>')[0].matchAll(/href="https:\\/\\/arxiv[.]org\\/pdf\\/([^#"]+)#page=[1-9][0-9]*"/g)];
        assert(links.length);
        for(const [,id] of links){
          const keys=Object.keys(PAPERS).filter(key=>PAPERS[key].id===id);
          assert.equal(keys.length,1,id);
          assert(synthesisData.forPaper(keys[0]).includes('family='+slug+'&amp;target='));
          ids.add(id);
        }
      }
    }
  }
  assert.equal(ids.size,56);
  assert.equal(navigate('#synthesis?family=bogus&target=constructor'),navigate('#synthesis'));
  const iso=navigate('#synthesis/exact?family=clifford-t&target=isometry');
  assert(iso.includes('Schönnenbeck')&&iso.includes('#synthesis/approximate?family=clifford-t&amp;target=isometry'));
  assert(navigate('#synthesis/approximate?family=clifford-t&target=isometry').includes('per column'));
  assert(navigate('#synthesis/approximate?family=clifford-v&target=beyond').includes('Show all gate sets'));
  for(const href of synthesisData.searchIndex.keys())assert(size(navigate(href))>0,href);

  const multi='#synthesis/exact?family=clifford&family=clifford-t';
  const single=size(navigate('#synthesis/exact?family=clifford'));
  const other=size(navigate('#synthesis/exact?family=clifford-t'));
  $('#sy-filters').onchange({target:{value:'clifford',checked:true}});
  assert.equal(location.hash,multi);
  assert.equal(size($('#sy-list').innerHTML),single+other);
  $('#sy-filters').onchange({target:{name:'sy-target',value:'beyond',checked:true}});
  assert($('#sy-options').innerHTML.includes('value="isometry"'));
  $('#sy-filters').onchange({target:{name:'sy-target',value:'isometry',checked:true}});
  assert.equal(location.hash,multi+'&target=isometry');
  assert($('#sy-tabs').innerHTML.includes('#synthesis/approximate?family=clifford&amp;family=clifford-t&amp;target=isometry'));
  assert.equal(size($('#sy-list').innerHTML),size(navigate(location.hash)));
  $('#sy-filters').onchange({target:{value:'clifford',checked:false}});
  assert.equal(location.hash,'#synthesis/exact?family=clifford-t&target=isometry');
  assert.equal(size($('#sy-list').innerHTML),size(iso));
  assert.equal(size(navigate('#synthesis')),75);

  // Every offered gate set, target and precision must lead to a nonempty result.
  const input=(html,key)=>html.split('value="'+key+'"')[1]?.split('>')[0];
  const home=navigate('#synthesis');
  assert(!home.includes('<select')&&!home.includes('id="sy-target"'));
  const families=[...home.matchAll(/name="sy-family" value="([^"]+)"/g)].map(m=>m[1]);
  assert.equal(families.length,13);
  const targetKeys=['all','unitary','oracle','beyond','isometry','state','channel','measurement','block'];
  const query=(m,f,t)=>'#synthesis'+m+'?'+new URLSearchParams([...(f?[['family',f]]:[]),...(t==='all'?[]:[['target',t]])]);
  for(const mode of ['','/exact','/approximate']){
    const byTarget=new Map();
    for(const t of targetKeys){
      const available=navigate(query(mode,'',t));
      const hits=new Set([...available.matchAll(/<section class="sy-family" id="sy-([^"]+)">/g)].map(m=>m[1]));
      byTarget.set(t,hits);
      if(!hits.size)continue;
      for(const f of families)assert.equal(input(available,f).includes('disabled'),!hits.has(f),mode+' '+t+' '+f);
    }
    for(const f of families){
      for(const t of targetKeys){
        if(!byTarget.get(t).has(f))continue;
        const html=navigate(query(mode,f,t));
        assert(size(html)>0);
        for(const [,key,attrs] of html.matchAll(/name="sy-target" value="([^"]+)"([^>]*)>/g))
          assert.equal(attrs.includes('disabled'),!byTarget.get(key).has(f),mode+' '+key+' '+f);
        const tabs=html.split('id="sy-tabs"')[1].split('</div>')[0];
        for(const [,link] of tabs.matchAll(/href="([^"]+)"/g))assert(size(navigate(link.replaceAll('&amp;','&')))>0,link);
      }
    }
  }
  assert(input(navigate('#synthesis?family=clifford-v'),'beyond').includes('disabled'));
  assert(input(navigate('#synthesis?target=beyond'),'clifford-v').includes('disabled'));
  assert(navigate('#synthesis?family=clifford&target=isometry').includes('aria-disabled="true"'));
  const partial=navigate('#synthesis/approximate?family=clifford&family=clifford-t&target=isometry');
  assert.equal(size(partial),1);
  assert(partial.includes('No matching results for Clifford.'));
  assert.equal(input(partial,'clifford'),' checked');
  assert(input(partial,'clifford-t').includes('checked disabled'));
  $('#sy-filters').onchange({target:{value:'clifford',checked:false}});
  assert.equal(location.hash,'#synthesis/approximate?family=clifford-t&target=isometry');
  assert(!$('#sy-options').innerHTML.includes('checked disabled'));
  const legacy=navigate('#synthesis/approximate?family=clifford-v&target=beyond');
  assert(legacy.includes('href="#synthesis/approximate?target=beyond"'));
  assert(legacy.includes('href="#synthesis/approximate?family=clifford-v"'));
  assert(legacy.includes('Show all gate sets')&&legacy.includes('Show all targets'));

  // Local dimension is independent of the target, precision and family.
  assert(home.includes('<legend>Dimension</legend>'));
  const dimensions={qubit:[60,40,20,38,22],qutrit:[17,14,3,12,5],qudit:[13,9,4,8,5]};
  const dimensionKey=(url,d)=>url+(url.includes('?')?'&':'?')+'dim='+d;
  for(const [d,counts] of Object.entries(dimensions)){
    const views=['#synthesis','#synthesis/exact','#synthesis/approximate','#synthesis?target=unitary','#synthesis?target=beyond'];
    assert.deepEqual(views.map(url=>size(navigate(dimensionKey(url,d)))),counts);
  }
  assert.equal(navigate('#synthesis?dim=bogus'),home);
  const mark='#synthesis/exact?family=cyclotomic&target=unitary&dim=qudit';
  const linear='Linear phase · order pᵏ, odd prime p';
  const paper=navigate(mark);
  assert.equal(size(paper),1);
  assert(paper.includes(linear)&&paper.includes('Deaconu')&&paper.includes('/2612.11384#page=3'));
  assert(navigate(mark.replace('dim=qudit','dim=qutrit')).includes(linear));
  assert(!navigate(mark.replace('dim=qudit','dim=qubit')).includes(linear));
  assert(!navigate('#synthesis?dim=qutrit').includes('prime p ≥ 5'));
  const shared=navigate(mark.replace('family=cyclotomic','family=cyclotomic&family=qudit-t'));
  assert.equal(shared.split(linear).length,2);
  assert.equal(size(shared),size(navigate(mark.replace('family=cyclotomic','family=qudit-t'))));
  assert.equal(size(navigate('#synthesis?target=state&dim=qudit')),1);
  assert(navigate('#synthesis?target=state&dim=qudit').includes('Pure state on n qudits'));
  assert(navigate('#synthesis?family=clifford-t&dim=qudit').includes('Show all dimensions'));
  const choose=(name,value)=>$('#sy-filters').onchange({target:{name,value,checked:true}});
  for(const order of [['dim','target','family'],['target','family','dim'],['family','dim','target']]){
    navigate('#synthesis/exact');
    for(const axis of order)choose('sy-'+axis,{target:'unitary',family:'cyclotomic',dim:'qudit'}[axis]);
    assert.equal(location.hash,mark);
    assert.equal(size($('#sy-list').innerHTML),1);
    assert($('#sy-list').innerHTML.includes('Deaconu'));
    assert($('#sy-tabs').innerHTML.includes('dim=qudit'));
    assert($('#sy-summary').innerHTML.includes('Qudits'));
    assert(input($('#sy-options').innerHTML,'beyond').includes('disabled'));
  }
  for(const mode of ['','/exact','/approximate']){
    for(const t of targetKeys){
      for(const f of ['',...families]){
        const base=query(mode,f,t),html=navigate(base);
        if(!size(html))continue;
        for(const d of Object.keys(dimensions)){
          const dimPage=navigate(dimensionKey(base,d));
          assert.equal(input(html,d).includes('disabled'),!size(dimPage),base+' '+d);
          if(!size(dimPage))continue;
          for(const [,url] of dimPage.split('id="sy-tabs"')[1].split('</div>')[0].matchAll(/href="([^"]+)"/g)){
            assert(url.includes('dim='+d)&&size(navigate(url.replaceAll('&amp;','&')))>0,url);
          }
        }
      }
    }
  }
}
navigate('#normal-forms');assert($('#nf-list').innerHTML.includes('Recursive Clifford form'));
navigate('#normal-forms/optimisation');assert($('#nf-list').innerHTML.includes('Matsumoto–Amano form'));
navigate('#normal-forms/others');assert($('#nf-list').innerHTML.includes('Bloch–Messiah decomposition'));
assert($('#hero').hidden);
$('#zg-open').onclick();assert($('#zg-menu').open);
assert(noCarousel('#explore').includes('Reversible circuits'));
assert(!$('#zg-menu').open);assert($('#hero').hidden);
assert(noCarousel('#explore/topics').includes('Continuous variables'));
noCarousel('#explore/rev');
noCarousel('#explore/search');
navigate('#home');assert(!$('#hero').hidden);
noCarousel('#families/tree');
// The gallery keeps every circuit diagram and reports matches only while searching or filtering.
const landing=navigate('#rules');
assert(landing.includes('href="#rules/all" aria-current="page">Circuit rules</a>'));
assert(landing.includes('href="#rules/matrix">Matrix rules</a>'));
const browse=landing.split('class="rules-browse"')[1].split('</div>')[0];
assert(browse.includes('href="#rules/families">By circuit family</a>'));
assert(browse.includes('href="#sets">By rule set</a>'));
assert(!landing.includes('← Circuit families'));
assert(!landing.includes('#map/matrix')&&!landing.includes('Matrix presentations'));
assert.equal(location.hash,'#rules/all');
assert(navigate('#rules/allzx').includes('Linear symbolic angles'));
assert.equal(location.hash,'#families/results/allzx');
const directory=navigate('#rules/families');
assert.doesNotMatch(directory,/href="#sets"|Rule set index/);
assert(directory.includes('<h1>Rewrite rules</h1>')&&directory.includes('href="#rules/all"'));
assert(directory.includes('href="#rules/all">← Circuit rules</a><h1>Rewrite rules</h1>'));
assert.doesNotMatch(directory,/Browse all diagrams|Circuit rules →/);
assert(!directory.includes('rules-example')&&!directory.includes('href="#rule/'));
assert($('#rf-index-list').innerHTML.includes('class="rf-art"'));
assert($('#rf-index-list').innerHTML.includes('href="#rules/qubit"'));
$('#rf-topic').value='clifford';$('#rf-topic').onchange();
assert.equal($('#rf-count').textContent,'7');
$('#rf-query').value='Makary';$('#rf-query').oninput();
assert.equal($('#rf-count').textContent,'2');
assert.equal(location.hash,'#rules/families?topic=clifford&search=Makary');
const filtered=$('#rf-index-list').innerHTML;
const qubitFamily=navigate('#rules/qubit');
assert(qubitFamily.includes('href="#rules/families?topic=clifford&amp;search=Makary"'));
assert(qubitFamily.includes('Browse all diagrams</a>'));
assert(qubitFamily.includes('CX · 8 rules</a>')&&qubitFamily.includes('CZ · 7 rules</a>'));
navigate('#rules?topic=clifford&search=Makary');
assert.equal(location.hash,'#rules/families?topic=clifford&search=Makary');
assert.equal($('#rf-index-list').innerHTML,filtered);
navigate('#rules?q=CNOT');
assert.equal(location.hash,'#rules/all?q=CNOT');
assert($('#results').innerHTML.includes('#rule/real/CZr'));
const gallery=navigate('#rules/all');
assert($('#hero').hidden);
assert(gallery.includes('class="rules-gallery"')&&gallery.includes('aria-label="Search catalogue"'));
assert(!gallery.includes('class="branches"')&&!gallery.includes('href="#theories/'));
assert.equal(gallery,landing);
assert.doesNotMatch(gallery,/catalogue-guide|How are diagrams counted|Fully illustrated/);
assert.equal(document.title,'Circuit rules | Quantum Circuit Rewrite Zoo');
assert(!gallery.includes('Illustrated rules'));
assert(!gallery.includes('All diagrams'));
assert($('#total').hidden);
assert.equal($('#total').textContent,'');
assert(gallery.includes('aria-controls="catalogue-filters"')&&gallery.includes('<span>Filters</span>'));
function checkFilterLabels(page){
  const sidebar=page.split('<aside id="catalogue-filters"')[1].split('</aside>')[0];
  assert.doesNotMatch(sidebar,/<small>/);
  const labels=[...sidebar.matchAll(/<label><input type="checkbox" data-key="([^"]+)" value="([0-9]+)"[^>]*>(.*?)<[/]label>/g)];
  assert(labels.length>0);
  const dimensions=labels.filter(m=>m[1]==='dim').map(m=>values.dim[m[2]]);
  assert.deepEqual(dimensions.slice(0,16),[
    'Qubits','Qutrits','Primes above three','Odd prime qudits','Prime qudits','Finite qudits',
    'Binary field','Bits','Wires',
    'Optical modes','Optical paths','Real variables',
    'Coherent branches','Measurement terms','Sum types','Typed isometries'
  ]);
  for(const [,key,index,text] of labels)assert.equal(text,'<span>'+values[key][index]+'</span>');
}
checkFilterLabels(gallery);
assert(!gallery.includes('<legend>Diagram coverage</legend>')&&!gallery.includes('data-key="coverage"'));
for(const key of ['family','dim'])assert(gallery.includes('data-key="'+key+'"'));
assert.doesNotMatch(gallery,/data-key="result"|<legend>Result<[/]legend>/);
const cards=$('#results').innerHTML;
assert.equal(cards.split('class="card small ').length-1,circuitRowCount);
assert.equal(cards.split('class="grid"').length-1,circuitRuleEntries.filter(s=>s.rows.length).length);
assert(!cards.includes('class="more-rules"'));
assert.equal(cards.split('class="textbtn rules-toggle" aria-expanded="true"').length-1,
  circuitRuleEntries.filter(s=>s.rows.length>3).length);
const searchFor=value=>$('input[type=search]').oninput({target:{value}});
const selectFamily=checked=>$('aside').onchange({target:{value:String(values.family.indexOf(getSet('real').family)),dataset:{key:'family'},checked}});
function checkMatchCount(){
  const n=$('#results').innerHTML.split('class="card small ').length-1;
  assert(!$('#total').hidden);
  assert.equal($('#total').textContent,n+(n===1?' match':' matches'));
}
selectFamily(true);
checkMatchCount();
selectFamily(false);
assert($('#total').hidden);
searchFor('no-such-rule-xyz');
assert.equal($('#total').textContent,'0 matches');
searchFor('CNOT');
assert(location.hash.includes('q=CNOT')&&$('#results').innerHTML.includes('#rule/real/CZr'));
checkMatchCount();
selectFamily(true);
assert.equal($('#mobile span').textContent,'Filters (1)');
const matches=$('#results').innerHTML;
assert(matches.includes('class="card small ')&&matches.length<cards.length);
checkMatchCount();
const bookmarked=location.hash;
const about=navigate('#about');
assert(about.includes('<h1>About the Zoo</h1>'));
const overview=about.split('<section>')[0];
assert(overview.includes('What if we go from qubits to qutrits to qudits?'));
assert(about.includes('href="#map">Circuit width</a>'));
assert(about.includes('href="#map/matrix">Matrix dimension</a>')&&about.includes('4 × 4 matrix'));
const key=about.split('<dl class="pv-guide">')[1].split('</dl>')[0];
for(const label of ['Unverified','Machine verified','Human reviewed']){
  assert(key.includes('</svg>'+label+'</dt><dd>'),label);
}
assert(key.includes('awaits human approval')&&key.includes('reviewed and published'));
assert(about.includes('href="#contribute/update"')&&about.includes('href="#contribute"'));
for(const link of ['#rules/all','#normal-forms','#map','#families/forest','#open','https://zx-outreach.github.io/rewrite-zoo/index.html']){
  assert(overview.includes('href="'+link+'"'), link);
}
const keepers=overview.split('<p>').find(p=>p.startsWith('The zookeepers are '));
assert(keepers.replace(/<[^>]+>/g,'').startsWith('The zookeepers are Xiaoning Bian, Sarah Meng Li, and John van de Wetering.'));
assert.deepEqual([...keepers.matchAll(/<a href="([^"]+)"[^>]*>([^<]+)<[/]a>/g)].slice(0,3).map(([,url,name])=>[name,url]),
  ${JSON.stringify([curators[2],curators[0],curators[1]])});
assert.doesNotMatch(about,/diagram count|examples and derived equations|counts three times|one instance of a general rule/i);
assert(about.includes('Reading a circuit diagram')&&about.includes('Read circuits from left to right.'));
const setsPage=navigate('#sets');
assert(setsPage.includes('href="#rules/all">← Circuit rules</a><h1>Rule sets</h1>'));
assert.doesNotMatch(setsPage,/Browse all diagrams|Circuit rules →/);
assert(setsPage.split('<h1>Rule sets</h1>')[1].trimStart().startsWith('<p class="rules-note">A rule set need not be complete. See <a href="#map">Completeness</a> for known results.</p>'));
assert.equal(document.title,'Rule sets | Quantum Circuit Rewrite Zoo');
checkFilterLabels(setsPage);
assert.equal($('#total').textContent,circuitRuleEntries.length+' rule sets');
assert(!$('#total').hidden);
assert.doesNotMatch(setsPage,/catalogue-guide|How are diagrams counted/);
assert(!setsPage.includes('rules-gallery')&&setsPage.includes('data-key="coverage"'));
assert.equal(navigate('#home'),'');
navigate(bookmarked+'&coverage=Partially+illustrated');
checkFilterLabels(el.innerHTML);
assert.equal(location.hash,bookmarked);
assert.equal($('#mobile span').textContent,'Filters (1)');
assert.equal($('#results').innerHTML,matches);
// Directory searches and nested details must not replace the original
// gallery's free text, exact suggestion, multi-select filters or position.
{
  const scroll=window.scrollTo;
  window.scrollTo=(x,y)=>{window.scrollY=y};
  for(const [hash,directory,child,y] of [
    ['#rules/all?q=CNOT&family=Clifford&family=Clifford+extensions&dim=Qubits','#rules/families','#rules/qubit',2740],
    ['#rules/all?q=Makary+2026a&by=paper&family=CNOT-dihedral&dim=Qubits','#sets','#presentation/selinger',385]
  ]){
    navigate(hash);
    const original=$('#results').innerHTML,originalCount=$('#total').textContent;
    assert(original.includes('class="card small '));
    window.scrollY=y;
    const link='href="'+esc(hash)+'">← Circuit rules</a>';
    assert(navigate(directory).includes(link));
    assert.equal(window.scrollY,0);
    if(directory==='#sets')searchFor('Selinger');
    else{$('#rf-query').value='Makary';$('#rf-query').oninput()}
    const changed=location.hash;
    assert.notEqual(changed,directory);
    window.scrollY=127;
    navigate(child);
    const back=navigate(changed);
    assert(back.includes(link));
    navigate(back.split('class="gallery-back" href="')[1].split('"')[0].replaceAll('&amp;','&'));
    assert.equal(location.hash,hash);
    assert.equal(window.scrollY,y);
    assert.equal($('#results').innerHTML,original);
    assert.equal($('#total').textContent,originalCount);
  }
  const circuitHash='#rules/all?q=CNOT&family=Clifford&dim=Qubits';
  navigate(circuitHash);
  const originalDiagrams=$('#results').innerHTML;
  window.scrollY=1300;
  const matrixView=navigate('#rules/matrix');
  assert.equal(document.title,'Matrix rules | Quantum Circuit Rewrite Zoo');
  assert(matrixView.includes('href="'+esc(circuitHash)+'">Circuit rules</a>'));
  assert(!matrixView.includes('class="rules-browse"'));
  $('#ml-q').value='Greylyn';$('#ml-q').oninput();
  assert.equal(location.hash,'#rules/matrix?q=Greylyn');
  window.scrollY=1600;
  navigate('#papers/greylyn/mlgrey');
  navigate('#rules/matrix?q=Greylyn');
  assert.equal(window.scrollY,1600);
  navigate(circuitHash);
  assert.equal(window.scrollY,1300);
  assert.equal($('#results').innerHTML,originalDiagrams);
  navigate('#sets');navigate('#about');
  assert(navigate('#sets').includes('href="#rules/all">← Circuit rules</a>'));
  window.scrollTo=scroll;
}
navigate('#rules/all');
assert.equal($('#results').innerHTML,cards);
// Each former example still opens from its original Rules catalogue card.
for(const path of ['real/CZr','rev/R3','prime/C11','ct/CSH','qutrit/KC','qubit/CPh']){
  const href='#rule/'+path;
  assert(cards.includes('href="'+href+'"'),href);
  navigate(href);
  const [id,code]=path.split('/');
  const row=getRule(getSet(id),code);
  assert(modal.open&&modal.innerHTML.includes(esc(row[1])),href);
  assert(modal.innerHTML.includes(equation(id,row)),href);
  closeRule();
  assert.equal(location.hash,'#rules/all');
}
const data=createGuideData(), seen=new Set(), presentations=new Set(), diagrams=new Set();
for(const topic of new Set(Object.values(data).map(d=>d.topic))){
  for(let page=1;page<50;page++){
    const markup=navigate('#explore?topic='+topic+'&page='+page);
    for(const [,key] of markup.matchAll(/href="#explore\\/([a-zA-Z0-9-]+)\\?/g))seen.add(key);
    if(!markup.includes('More results'))break;
  }
}
assert.deepEqual(seen,new Set(Object.keys(data)));
for(const [id,d] of Object.entries(data)){
  const markup=navigate('#explore/'+id);
  assert(!/undefined|NaN|\\[object Object\\]/.test(markup),id);
  const lead=markup.match(/<p class="zg-lead">(.*?)<[/]p>/)?.[1];
  assert.equal(lead?.replace(/<button [^>]*data-proof-id=[^]*?<[\/]button>/g,'').replace(/<a href="#[^"]+">([^<]+)<[/]a>/g,'$1'),esc(d.short),id);
  assert(markup.includes('href="'+d.href+'"'),id);
  if(id==='qubit'){
    assert(markup.includes('Qubit Clifford — Eight independent rules'));
    assert(lead.includes('#presentation/selinger')&&lead.includes('#set/makqubit'));
  }
  assert(markup.includes('href="'+d.src[2]+'"'),id);
  assert.equal(markup.includes('#equacert/verify/'),Object.hasOwn(EC_CODE,id),id);
  assert.doesNotMatch(markup,/All family results|Try a rewrite/,id);
  if(!d.presentation)continue;
  const s=d.presentation;
  assert(!presentations.has(s.id));presentations.add(s.id);
  assert(!markup.includes('zg-picker')&&!markup.includes('data-zg-turn'),id);
  assert.equal((markup.match(/class="law-table"/g)||[]).length,s.rows.length?1:0,id);
  assert.equal((markup.match(/<tr class="scheme"/g)||[]).length,s.rows.length,id);
  for(const row of s.rows){
    const href=catalogueLink(s,row);
    assert(markup.includes('href="'+esc(href)+'"'),href);
    diagrams.add(href);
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
for(const [term,key] of [['Clifford+T','ct'],['CNOT+Rₖ','cxr'],['Toffoli+H','tofhad'],['CNOT+ancillas','cnotcat'],['Toffoli+ancillas','tofcat']]){
  for(const query of [term,term.replace('+',' + ')]){
    assert(familySearchMatches(query,'all').some(r=>r.key===key),query);
  }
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
assert.equal(navigate('#explore/start'),'');
assert.equal(location.hash,'#home');
assert.equal(lastPage,'#home');
assert(!$('#hero').hidden);
assert.equal(navigate('#home'),'');assert(!$('#hero').hidden);
console.log(seen.size,'results,',presentations.size,'presentations,',diagrams.size,'diagram links, menu, search and exercise passed.');
`,loadSite(html));
vm.runInContext("assert.equal(location.hash,'#home');assert.equal(el.innerHTML,'');assert(!$('#hero').hidden);",loadSite(html,'','#explore/start'));
// Compare the actual filter results with the displayed badges and correction notes.
vm.runInContext(String.raw`{
  const visit=hash=>{location.hash=hash;route();return el.innerHTML};
  const verified=markup=>/pv-(machine|human)\b/.test(markup);
  visit('#map/papers');
  const papers=[...$('.paper-list').innerHTML.matchAll(/class="paper-item" href="#papers\/([^"]+)">(.*?)<\/a>/gs)];
  const checked=papers.filter(m=>verified(m[2])).map(m=>m[1]);
  const corrected=Object.keys(PAPERS).filter(key=>visit('#papers/'+key).includes('<summary>Correction notes</summary>'));
  assert(checked.length&&corrected.length);

  const topics=['Rewrite rules','Normal forms','Synthesis','Completeness','Minimality','Formal verification','Open problems'];
  const boxes=topics.map(value=>({name:'topic',value,checked:false}));
  el.querySelectorAll=selector=>{
    if(selector!=='input[name="topic"]')return [];
    const inputs=[...el.innerHTML.matchAll(/<input type="checkbox" name="topic" value="([^"]+)"( checked)?>/g)];
    assert.deepEqual(inputs.map(m=>m[1]),topics);
    boxes.forEach((b,i)=>b.checked=!!inputs[i][2]);
    return boxes;
  };
  const search=$('input');
  search.value='';
  const rendered=visit('#papers');
  assert.doesNotMatch(rendered,/<select|>Evidence<|Match any selected topic/);
  assert(rendered.includes('id="paper-topic-hint">Match all selected topics</div>'));
  assert(rendered.includes('aria-labelledby="paper-topic-hint"'));
  const total=Object.keys(PAPERS).length+' papers';
  const found=()=>[...$('.records').innerHTML.matchAll(/<h2><a href="#papers\/([^"]+)"/g)].map(m=>m[1]);
  const select=(...list)=>{
    boxes.forEach(b=>b.checked=list.includes(b.value));
    boxes[0].onchange();
    const keys=found();
    assert.equal(new Set(keys).size,keys.length);
    return keys.sort();
  };
  const ids=Object.keys(PAPERS);
  assert.equal($('.index-count').textContent,total);
  search.value='__no_matching_paper__';
  search.oninput();
  assert.equal($('.index-count').textContent,'0 of '+total);
  $('[data-clear]').onclick();
  assert.equal($('.index-count').textContent,total);
  const normal=ids.filter(k=>normalForms.forPaper(k));
  const synthesis=ids.filter(k=>synthesisData.keywords(k));
  assert(normal.includes('prime'));
  assert.deepEqual(select('Normal forms'),normal.sort());
  assert.deepEqual(select('Synthesis'),synthesis.sort());
  assert.deepEqual(select('Normal forms','Synthesis'),normal.filter(k=>synthesis.includes(k)));
  assert.equal(location.hash,'#papers?topic=Normal+forms&topic=Synthesis');
  const joint=found();
  visit(location.hash);
  assert.deepEqual(found(),joint);
  assert.deepEqual(select('Formal verification'),checked.sort());
  assert.deepEqual(select('Open problems'),ids.filter(k=>problems.some(p=>citesPaper(p,k))).sort());
  const ruleSources=[...circuitRuleEntries,...matrixLibrary.all].map(s=>s.paper);
  assert.deepEqual(select('Rewrite rules'),[...new Set(ruleSources)].sort());
  const completeness=select('Completeness');
  assert(completeness.includes('prime')&&completeness.includes('greylyn')&&!completeness.includes('ding'));
  const minimality=select('Minimality');
  assert(minimality.includes('blake')&&minimality.includes('dyadic')&&!minimality.includes('prime'));
  assert.deepEqual(select('Normal forms','Completeness'),normal.filter(k=>completeness.includes(k)));
  const byTopic=new Map(topics.map(t=>[t,new Set(select(t))]));
  assert(ids.every(k=>topics.some(t=>byTopic.get(t).has(k))));
  for(let mask=0;mask<(1<<topics.length);mask++){
    const chosen=topics.filter((t,i)=>mask&(1<<i));
    const expected=ids.filter(k=>chosen.every(t=>byTopic.get(t).has(k)));
    assert.deepEqual(select(...chosen),expected.sort(),chosen.join(' AND '));
  }
  visit('#papers?evidence=Formal+evidence');
  assert.equal(location.hash,'#papers?topic=Formal+verification');
  assert.deepEqual(found().sort(),checked);
  visit('#papers?evidence=Corrections');
  assert.deepEqual(found().sort(),corrected.sort());
  $('[data-clear]').onclick();
  assert.equal(location.hash,'#papers');
  assert.equal($('.index-count').textContent,total);

  const groups=()=>[...$('#results').innerHTML.matchAll(/<h3><a href="([^"]+)">(.*?)<\/h3>/gs)];
  // A result must apply throughout the selected range. Nested filters never duplicate a group.
  const affine=['affcore','afflinear','affquadratic','affcubic'].map(id=>'#presentation/'+id);
  for(const [query,n,count] of [
    ['',4,73],['&dim=Prime+qudits',2,21],['&dim=Odd+prime+qudits',3,41],
    ['&dim=Primes+above+three',4,73],['&dim=Qubits',2,21],['&dim=Qutrits',3,41],
    ['&dim=Finite+qudits',0,0],['&dim=Bits',0,0],['&dim=Prime+qudits&dim=Odd+prime+qudits',3,41]
  ]){
    const params='?family=Phase-affine'+query;
    visit('#rules/all'+params);
    assert.deepEqual(groups().map(m=>m[1]),affine.slice(0,n),params);
    assert.equal($('#total').textContent,count+' matches',params);
    visit('#sets'+params);
    const links=[...$('#results').innerHTML.matchAll(/class="card catalogue-entry [^"]+" href="([^"]+)"/g)];
    assert.deepEqual(links.map(m=>m[1]),affine.slice(0,n),params);
  }
  visit('#rules/all?dim=Qutrits');
  assert(groups().some(m=>m[1]==='#set/prime'));
  assert(groups().some(m=>m[1]===byPresentation.get('polycontrol').href));
  visit('#rules/all');
  const illustrated=groups().filter(m=>verified(m[2])).map(m=>m[1]);
  const diagrams=circuitRuleEntries.filter(s=>s.rows.length);
  assert.deepEqual(illustrated,diagrams.filter(s=>!s.circuitOnly&&verified(proofStatus.forEntry(s.id))).map(s=>s.href));
  // Old URLs discard just the retired filter. Other selections and proof badges survive.
  for(const path of ['#rules/all','#sets']){
    const base=path+'?family=Phase-affine&dim=Odd+prime+qudits';
    visit(base);
    const expected=$('#results').innerHTML;
    const page=visit(base+'&result=Formal+evidence');
    assert.equal(location.hash,base);
    assert.equal($('#results').innerHTML,expected);
    assert.deepEqual([...page.matchAll(/<legend>([^<]+)<[/]legend>/g)].map(m=>m[1]),
      [...(path==='#sets'?['Diagram coverage']:[]),'Circuit family','Dimension or model']);
  }

  // Every entry must be reachable through each of its catalogue labels in both directories.
  const cards=()=>[...$('#results').innerHTML.matchAll(/class="card catalogue-entry [^"]+" href="([^"]+)"/g)].map(m=>m[1]);
  for(const key of ['family','dim']){
    const labels=new Set(circuitRuleEntries.map(s=>s[key]));
    assert([...labels].every(label=>label&&label===label.trim()));
    for(const path of ['#rules/all','#sets']){
      const entries=path==='#sets'?circuitRuleEntries:diagrams;
      const page=visit(path);
      const options=[...page.matchAll(/data-key="([^"]+)"[^>]*><span>([^<]+)<[/]span>/g)].filter(m=>m[1]===key).map(m=>m[2]);
      assert.deepEqual(options.slice().sort(),[...new Set(entries.map(s=>s[key]))].sort());
      for(const value of options){
        visit(path+'?'+new URLSearchParams({[key]:value}));
        const found=path==='#sets'?cards():groups().map(m=>m[1]);
        assert.equal(found.length,new Set(found).size,value);
        for(const s of entries.filter(s=>s[key]===value))assert(found.includes(s.href),value+' '+s.id);
      }
    }
  }
  for(const [family,ids] of [['Reversible',['mixedtoffoli','rigperm']],['Clifford extensions',['realch']],
    ['Controlled circuits',['fengrefined','fengancilla']],['Boolean maps',['fengancilla']]]){
    visit('#rules/all?'+new URLSearchParams({family}));
    const matches=groups().map(m=>m[1]);
    for(const id of ids)assert(matches.includes(byPresentation.get(id).href),id);
    visit('#rules/all?'+new URLSearchParams({q:family,by:'family'}));
    assert.deepEqual(groups().map(m=>m[1]),matches);
  }
  // Within a Rewrite rules filter, multiple selections still form a union.
  const eitherFamily=new Set();
  for(const name of ['Reversible','Controlled circuits']){
    visit('#rules/all?'+new URLSearchParams({family:name,dim:'Bits'}));
    for(const group of groups())eitherFamily.add(group[1]);
  }
  visit('#rules/all?family=Reversible&family=Controlled+circuits&dim=Bits');
  const shared=groups().map(m=>m[1]);
  assert.deepEqual(new Set(shared),eitherFamily);
  assert.equal(new Set(shared).size,shared.length);
  const control=byPresentation.get('controlbases');
  visit('#rules/all?q=Finite+qudits');
  for(const r of control.rows)assert.equal($('#results').innerHTML.includes('href="'+catalogueLink(control,r)+'"'),r[0]==='3');
  for(const dim of ['Qutrits','Prime qudits','Odd prime qudits','Primes above three','Finite qudits','Qubits']){
    const params='?'+new URLSearchParams({family:'Controlled circuits',dim});
    visit('#rules/all'+params);
    const suggestions=ruleSuggestions.choices(filteredEntries()).map(item=>item.label);
    for(const r of control.rows){
      const expected=r[0]==='3'||dim==='Qubits';
      assert.equal($('#results').innerHTML.includes('href="'+catalogueLink(control,r)+'"'),expected,dim+' '+r[0]);
      assert.equal(suggestions.includes(r[1]),expected,dim+' '+r[0]);
    }
    visit('#sets'+params);
    assert(cards().includes(control.href),dim);
  }
}`,loadSite(html));
console.log('Family tree and Explore without the carousel, six Rules links and old bookmarks passed.');
const preview=fs.readFileSync('preview/index.html','utf8');
assert(preview.includes('<a href="#rules">Rewrite rules</a>'));
for(const [shell,base] of [[html,''],[preview,'preview/']]){
  assert.doesNotMatch(shell,/proof lab|#lab\b|\blab\.(?:js|css)\b/i);
  for(const [,file] of shell.matchAll(/<script defer src="(.+?)\?/g)){
    assert.doesNotMatch(fs.readFileSync(base+file,'utf8'),/#lab\b/i,file);
  }
  const site=loadSite(shell,base,'#lab');
  vm.runInContext(`
    location.hash='#contribute/update';route();
    assert(el.innerHTML.includes('<option value="update" selected>Research update</option>'));
    location.hash='#contribute/correction/equa';route();
    assert(el.innerHTML.includes('<h1>Contribute to the Zoo</h1>'));
    assert(el.innerHTML.includes('value="'+esc(PAPERS.equa.title)+'"'));
    assert(el.innerHTML.includes('action="'+REPO+'/issues/new"'));
    const form=$('.suggest'), draft={title:{},body:{}};
    form.action=REPO+'/issues/new';
    form.elements={namedItem:name=>draft[name]};
    $('#kind').value='correction';
    $('#subject').value='Example';
    $('#citation').value='';
    $('#change').value='Check Figure 1';
    const files=['https://example.org/a.png?x=1&y=2','https://example.org/b.pdf#page=2'];
    $('#file-links').querySelectorAll=()=>[...files,files[0],''].map(value=>({value}));
    form.onsubmit({preventDefault:()=>assert.fail('Expected a GitHub draft')});
    assert.equal(draft.title.value,'[Correction] Example');
    assert(draft.body.value.includes(PAPERS.equa.title));
    assert(!draft.body.value.includes('Reference'));
    assert(draft.body.value.endsWith(['Figures and notes',...files.map(url=>'- <'+url+'>')].join('\\n')));
    assert.equal(typeof labPage,'undefined');
    for(const hash of ['#lab','#lab/euler','#lab/test/qubit/E','#lab/phase?demo=1']){
      location.hash=hash;route();
      assert.equal(location.hash,hasGuide?'#rules/all':'#rules');
      assert.equal(current,'rules');
      assert(el.innerHTML.includes('href="#sets">By rule set</a>'));
      assert(el.innerHTML.includes('href="'+(hasGuide?'':'../')+'#rules/families">By circuit family</a>'));
      assert.doesNotMatch(el.innerHTML,/catalogue-guide|How are diagrams counted|Fully illustrated/);
      assert($('#total').hidden);
      if(!hasGuide)assert(!$('#stats').innerHTML.includes('<b>'+catalogueRowCount+'</b>'));
      assert(!el.innerHTML.includes('Illustrated rules'));
      assert(el.innerHTML.includes('href="'+galleryPath+'" aria-current="page">Circuit rules</a>'));
      assert(el.innerHTML.includes('href="#rules/matrix">Matrix rules</a>'));
      assert($('#results').innerHTML.includes('#rule/'));
    }
  `,site);
}
console.log('Public navigation and legacy bookmarks passed on both versions.');
if(preview.includes('collection.js')&&!preview.includes('guide.js')){
  vm.runInContext(`
    assert(!hasGuide);assert(!$('#hero').hidden);assert($('#stats').innerHTML.includes('#sets'));
    assert(!$('#stats').innerHTML.includes('href="#theories"'));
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
  `,loadSite(preview,'preview/'));
  console.log('The separate artwork preview keeps its own menu and interactive examples.');
}
