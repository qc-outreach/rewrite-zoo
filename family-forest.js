'use strict';
// A forest is a collection of views, not a partition of the catalogue.
// A node may specialise an existing family, or share its results with another node.
const familyForest=(()=>{
  const trees={qudits:quditTree, angles:anglesTree, optics:opticsTree};
  const get=id=>Object.hasOwn(trees,id)?trees[id]:null;
  const title=id=>get(id)?.title||'Circuit family forest';
  const base='families/forest';
  const types={
    extension:['Extension','An operation is added to the language. Existing circuits still have an interpretation in the larger language.'],
    encoding:['Translation','The arrow specifies how to represent a circuit in a different language or model. Check which distinctions survive.'],
    quotient:['Quotient','The equality relation changes. Here a global scalar phase is forgotten.']
  };
  const labels=t=>[...new Set(t.edges.map(e=>e.type))];
  const key=t=>'<div class="ff-key">'+labels(t).map(k=>
    '<span class="ff-'+k+'">'+types[k][0]+'</span>').join('')+'</div>';
  const mode=k=>k==='qudits'?'Gate sets':'Models';
  const edgeID=e=>e.from+'-'+e.to;
  const {sky,line,tr,frond}=gateTree.art;

  function landing(){
    const links=[['tree','Clifford + T'],...Object.keys(trees).map(k=>['forest/'+k,title(k)])];
    return `<section class="ff-forest" aria-labelledby="ff-title">
      <picture aria-hidden="true">
        <source media="(max-width:760px)" type="image/avif" srcset="forest-tall-hd.avif">
        <source media="(max-width:760px)" srcset="forest-tall.webp">
        <source media="(min-width:1600px), (min-resolution:1.25dppx)" type="image/avif" srcset="forest-wide-hd.avif">
        <img src="forest-wide.webp" alt="" width="1672" height="941" fetchpriority="high">
      </picture>
      <div class="ff-intro">
        <h1 id="ff-title">Circuit family forest</h1>
        <p>Choose a tree to explore its circuit families.</p>
        <a href="#families/all">Explore all families →</a>
      </div>
      <div class="ff-trees">${links.map(([path,text])=>
        '<a href="#families/'+path+'"><span>'+text+' <span aria-hidden="true">→</span></span></a>').join('')}</div>
    </section>`;
  }

  // Set aside two top corners for the title and reading guide on wide screens.
  // On phones both are outside the SVG and all tiers can use the full width.
  function layout(k,t,small){
    const w=small?440:1480, h=small?(k==='qudits'?840:760):1000;
    const y=k==='qudits'?(small?[70,227,385,547,702]:[142,315,497,666,835])
                         :(small?[75,335,624]:[275,554,835]);
    const positions={};
    t.rows.forEach((row,i)=>{
      const xx=row.length===1?[w/2]:row.length===3?(small?[74,220,366]:[268,740,1212]):
        k==='optics'?(small?[74,366]:[268,1212]):(small?[102,338]:[425,1055]);
      row.forEach((id,j)=>positions[id]={x:xx[j],y:y[i],cols:row.length});
    });
    return {w,h,positions};
  }

  // Some fonts lack subscript k and p. Use the same baseline offset for all indices.
  const formula=s=>esc(s).replace(/[ᵣₖₚᵥ]+/gu,sub=>{
    const chars=[...sub].map(c=>({'ᵣ':'r','ₖ':'k','ₚ':'p','ᵥ':'v'})[c]).join('');
    return '<tspan font-size="75%" baseline-shift="sub">'+chars+'</tspan>';
  });
  function branch(t,e,i,pos,small){
    const a=pos[e.from],b=pos[e.to],dx=b.x-a.x;
    const fromX=a.x+dx*.17,toX=b.x-dx*.09;
    const fromY=a.y-(small? (a.cols===3?41:30):45);
    const toY=b.y+(small?(b.cols===3?53:37):48);
    const rise=fromY-toY;
    const bend=dx===0?(i%2?-1:1)*Math.min(rise*.18,small?11:35):0;
    const p=[fromX,fromY,fromX+dx*.37+bend,fromY-rise*.31,
      toX-dx*.09+bend,toY+rise*.44,toX,toY];
    const d='M'+p.slice(0,2).join(' ')+' C'+p.slice(2).join(' ');
    // Separate converging labels on the smaller drawing.
    const inset=small && (e.to==='universal'||(e.from==='iso'&&e.to==='channels'));
    const [x,y]=line(p,inset? .30:.52),[tx,ty,angle]=line(p,1);
    const size=small?14.5:21, width=Math.max(2.35,e.label.length*.56+.74)*size;
    const dash=e.type==='extension'?'':e.type==='encoding'?'8 6':'1 6';
    const name=t.nodes[e.from].name+' → '+t.nodes[e.to].name+', '+types[e.type][0]+', '+e.label;
    const leaves=inset?frond(p,.77,i%2?1:-1,.47):rise>(small?72:62)?frond(p,.19,i%2?1:-1,small? .5:.79)+
      (small||rise<105?'':frond(p,.81,i%2?-1:1,.7)):'';
    return `<g role="button" aria-haspopup="dialog" class="edge" tabindex="0" data-arrow="${edgeID(e)}" aria-label="${esc(name)}">
      <path d="${d}" stroke="transparent" stroke-width="32" fill="none" pointer-events="stroke"/>
      <path d="${d}" stroke="#456950" stroke-linecap="round" stroke-width="${small?1.8:2.55}" ${dash?'stroke-dasharray="'+dash+'"':''} fill="none" class="gt-stem"/>${leaves}
      <path transform="${tr(tx,ty,angle,small? .74:1.05)}" d="M1 0L-14 -5Q-10 0 -14 5Z" fill="#456950" class="arrow"/>
      <g transform="translate(${x} ${y})">
        <rect class="cut" x="${-width/2}" y="${-size*.78}" width="${width}" height="${size*1.56}" rx="14" fill="${y>(small?464:620)?'#fff2df':'#fdf8eb'}"/>
        <text y="${size*.34}" font-size="${size}" font-weight="600" fill="#904416">${formula(e.label)}</text>
      </g></g>`;
  }

  // Split long labels on word boundaries only where a phone has three columns.
  function wrap(text,max){
    if(text.length<=max||!text.includes(' '))return [text];
    const cuts=[...text.matchAll(/ /g)].map(m=>m.index);
    const j=cuts.sort((a,b)=>Math.abs(a-text.length/2)-Math.abs(b-text.length/2))[0];
    return [text.slice(0,j),text.slice(j+1)];
  }
  function node(id,n,pos,small,status){
    const {x,y,cols}=pos, tight=small&&cols===3;
    const names=wrap(n.name,tight?14:100);
    const lines=wrap(status?n.status:n.sub,tight?17:100);
    const font=small?(tight?16:cols===1?21:18):cols===1?32:28;
    const sub=small?(tight?13:14):21;
    const bw=small?(tight?140:cols===2?196:274):350;
    const texts=(parts,baseline,size,weight,color)=>parts.map((s,i)=>
      '<text y="'+(baseline+i*(size+2))+'" fill="'+color+'" font-size="'+size+'" font-weight="'+weight+'">'+formula(s)+'</text>').join('');
    return `<g class="family ff-node" role="button" tabindex="0" aria-haspopup="dialog" transform="translate(${x} ${y})" data-node="${id}" aria-label="${esc(n.name+', '+n.sub+', '+n.status)}">
      <rect class="target" fill="transparent" x="${-bw/2}" y="${small&&!tight?-24:-35}" width="${bw}" height="${small&&!tight?52:78}" rx="10"/>
      ${texts(names,-(names.length-1)*(font+2),font,625,'#103e3a')}
      ${texts(lines,small?20:29,sub,500,status?'#894a1c':'#49685f')}</g>`;
  }

  function diagram(k,t,small,status){
    const {w,h,positions}=layout(k,t,small);
    const caption=t.title+' · '+(status?'Completeness':mode(k));
    const edges=t.edges.map((e,i)=>branch(t,e,i,positions,small)).join('');
    const nodes=t.rows.slice().reverse().flat().map(id=>node(id,t.nodes[id],positions[id],small,status)).join('');
    const prefix=small?'ff-phone-':'ff-wide-';
    const background=sky(w,h,small).replaceAll('id="','id="'+prefix).replaceAll('url(#','url(#'+prefix);
    return `<svg xmlns="http://www.w3.org/2000/svg" role="group" aria-label="${caption}" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" font-family="DM Sans, Avenir Next, Arial, sans-serif" text-anchor="middle" class="plate"><title>${caption}</title>${background}${edges}${nodes}</svg>`;
  }

  function sources(refs){
    return '<div class="gt-sources"><h3>References</h3>'+refs.map(id=>{
      const p=PAPERS[id];
      return '<a href="https://arxiv.org/abs/'+esc(p.id)+'" target="_blank" rel="noopener noreferrer">'+esc(p.short+' ('+p.year+'). '+p.title)+' ↗</a>';
    }).join('')+'</div>';
  }

  // Check the originating node against the family it actually links to.
  function returnLink(family,params){
    if(params.get('from')!=='forest')return;
    const k=params.get('tree'), t=get(k), id=params.get('node');
    if(!t||!Object.hasOwn(t.nodes,id)||t.nodes[id].family!==family)return;
    const url='#'+base+'/'+k+'?node='+id+(params.get('mode')==='results'?'&mode=results':'');
    return {title:t.title,url};
  }

  function details(k,kind,id,status){
    const t=get(k), n=t.nodes[id], heading=s=>'<h2 id="gt-dt">'+esc(s)+'</h2>';
    const para=s=>'<p>'+esc(s)+'</p>';
    if(kind==='guide'){
      return ['Reading the tree',heading(t.title)+para(t.guide)+
        labels(t).map(type=>'<h3>'+types[type][0]+'</h3>'+para(types[type][1])).join('')+
        '<h3>Completeness</h3><p>Choose Completeness to see what the cited rules cover. Select a node for the theorem and its assumptions. An arrow alone does not transfer a completeness proof.</p>'];
    }
    if(kind==='node'){
      const url=familyResultsURL(n.family,'forest')+'&tree='+k+'&node='+id+(status?'&mode=results':'');
      const routes=t.edges.filter(e=>e.from===id||e.to===id).map(e=>
        '<button class="row" data-edge="'+edgeID(e)+'"><span>'+esc(t.nodes[e.from].name+' → '+t.nodes[e.to].name)+'</span><span>'+esc(e.label)+'</span></button>').join('');
      return [t.title,heading(n.name)+'<p class="eq">'+esc(n.sub)+'</p>'+para(n.info)+
        '<h3>Completeness · '+esc(n.status)+'</h3>'+para(n.result)+
        '<a class="gt-results" href="'+esc(url)+'">View all results for this family →</a>'+
        '<h3>Connected branches</h3>'+routes+sources(n.refs)];
    }
    const e=t.edges.find(e=>edgeID(e)===id);
    const links=[e.from,e.to].map(key=>'<button class="row" data-family="'+key+'"><span>'+
      esc(t.nodes[key].name)+'</span><span>'+esc(t.nodes[key].status)+' →</span></button>').join('');
    return [types[e.type][0],heading(t.nodes[e.from].name+' → '+t.nodes[e.to].name)+
      '<p class="eq">'+esc(e.label)+'</p>'+para(e.why)+'<h3>Completeness</h3>'+links+sources(e.refs)];
  }

  function page(k){
    const t=get(k);
    if(!t){el.innerHTML=landing();return false}
    const p=hashParams(),focus=p.get('node'),valid=Object.hasOwn(t.nodes,focus);
    el.innerHTML=gateTree.shell({id:valid?focus:'',tree:k,title:t.title,scope:t.scope,
      reading:t.reading,key:key(t),mode:mode(k),widths:p.get('mode')==='results',
      diagram:(small,status)=>diagram(k,t,small,status)});
    return valid;
  }
  function bind(host){
    const k=host.dataset.tree,t=get(k),$=s=>host.querySelector(s);
    let status=host.dataset.widths==='true';
    function describe(){
      $('#gt-key').textContent=status?'Completeness':'Read upwards';
      $('#gt-caption').textContent=status?'Select a family for the exact theorem. Branches alone do not transfer completeness.':t.reading;
      $('#gt-hint').textContent='Select a family for its results or a branch for the relationship and sources.';
    }
    describe();
    gateTree.interactions(host,{
      nodePage:id=>details(k,'node',id,status),edgePage:id=>details(k,'edge',id,status),guide:()=>details(k,'guide'),
      setMode(next){
        if(status===next)return;
        status=next;
        describe();
        host.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String((b.dataset.mode==='widths')===status)));
        $('#gt-wide').innerHTML=diagram(k,t,false,status);
        $('#gt-small').innerHTML=diagram(k,t,true,status);
        const p=new URLSearchParams();
        if(host.dataset.focus)p.set('node',host.dataset.focus);
        if(status)p.set('mode','results');
        saveHash(base+'/'+k,p);
      }
    });
  }
  return {page,title,bind,details,returnLink};
})();
