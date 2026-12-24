'use strict';
// A reading order only. Use the existing labelled graph to express mathematical relations.
const familyBoughs=[
  ['Reversible bits','iwama rev mixedtoffoli cnotcat tofcat'],
  ['Clifford & stabilizer','qubit real comfort'],
  ['Discrete phases','cxr cnot ct bscs cs'],
  ['Real gate sets','integral tofhad realch fullreal'],
  ['Complex gate sets','imaginary gaussian superg'],
  ['Qudits','qutrit prime affine0 affine polycontrol'],
  ['Arbitrary angles','exactqc projectiveqc allzx'],
  ['Ancillas & discard','isometries ancillak channelk'],
  ['Quantum control','rigcontrol rigv cqc aqcclean hqc'],
  ['Branching & routing','rigmodal pureqml pbscontrol colouredpbs'],
  ['Photons & paths','cvpassiveminimal cvvacuum cvfinitephoton cvqpath cvzwlifting'],
  ['Phase space','cvlagrangian cvdiscard cvgaussian']
].map(([title,keys])=>({title,keys:keys.split(' ')}));

const treeMark=path=>'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+path+'</svg>';
const treeArrow=treeMark('<path d="M12 21V3m-7 7 7-7 7 7"/>');
const treeLeaf=treeMark('<path d="M3 21C9 14 16 15 21 3 12 4 3 6 6 18 17 20 20 10 21 3"/>');
function treeBough({title,keys},index,focus){
  // Every twig runs from the same point on the trunk to its own family.
  const twigs=keys.map((key,i)=>{
    const y=100*(i+.5)/keys.length;
    const start=50+100/keys.length;
    return '<path vector-effect="non-scaling-stroke" d="M100 '+start+' C74 '+start+' 46 '+y+' 0 '+y+'"/>';
  });
  const leaves=keys.map((key,i)=>{
    const name=familyName(key),count=familyCount(key);
    return `<a class="ct-leaf" data-key="${key}" href="${familyResultsURL(key,'tree')}" aria-label="${esc(name)} · ${count}" ${key===focus?'aria-current="location"':''}>
      <span>${esc(name)}</span><small>${count}</small><i aria-hidden="true"></i>
      <svg class="ct-twig" aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none" style="height:${keys.length*100}%;top:-${i*100}%">${twigs[i]}</svg>
    </a>`;
  });
  return `<section class="ct-bough ${index%2?'ct-right':'ct-left'}" hidden>
    <h2>${esc(title)}</h2><div class="ct-leaves" style="--root:${50+100/keys.length}%">${leaves.join('')}</div>
  </section>`;
}
function treeMarkup(focus){
  const graph=treeMark('<path d="m6 15 5-9m2 0 5 9m-10 3h8"/><circle cx="12" cy="5" r="2.6"/><circle cx="5" cy="18" r="2.6"/><circle cx="19" cy="18" r="2.6"/>');
  const list=treeMark('<path d="M9 5h12M9 12h12M9 19h12M3 5h1M3 12h1M3 19h1"/>');
  return `<circuit-tree data-focus="${focus||''}">
    <div class="ct-stage">
      <div class="ct-canopy" aria-hidden="true"></div>
      <div class="ct-meadow" aria-hidden="true"></div>
      <div class="ct-light" aria-hidden="true"></div>
      <div class="ct-bar">
        <div class="ct-views" role="group" aria-label="Circuit family views">
          <button type="button" data-level="0" aria-current="page" title="Return to the roots">${treeLeaf} Tree</button>
          <a href="#families/all">${graph} Graph</a>
          <a href="#families?view=list">${list} List</a>
        </div>
        <div class="fg-find"><div class="search">${icon('search')}<input type="search" id="fg-find" placeholder="Find a family…" aria-label="Search all circuit families" aria-controls="fg-results" aria-expanded="false" autocomplete="off"></div><div id="fg-results" hidden></div></div>
      </div>
      <div class="ct-intro">
        <h1>Circuit family tree</h1>
        <p>Explore ${circuitFamilies.size} circuit families. Follow a branch to compare completeness results for different presentations.</p>
        <button type="button" class="ct-start" data-level="1"><span>${treeArrow}</span> Climb the tree</button>
      </div>
      <div class="ct-crown" aria-live="polite">${familyBoughs.map((b,i)=>treeBough(b,i,focus)).join('')}</div>
      <div class="ct-foot">
        <div class="ct-jump">${treeMark('<path d="M3 12h5m8 0h5M8 8l4 4 4-4M12 12v8"/><circle cx="6" cy="6" r="2"/><circle cx="18" cy="6" r="2"/>')}
          <span>Jump to a branch</span>
          <select aria-label="Jump to a branch">
            <option value="" disabled selected>Jump to a branch</option>
            <option value="0">The roots</option>
            ${familyBoughs.map(({title},i)=>'<option value="'+(i+1)+'">'+esc(title)+'</option>').join('')}
          </select>
        </div>
        <div class="ct-progress" role="group" aria-label="Tree levels"></div>
        <span class="ct-level"></span>
        <div class="ct-change">
          <button type="button" class="ct-down" aria-label="Previous level" title="Previous level">${treeArrow}</button>
          <button type="button" class="ct-up" aria-label="Next level" title="Next level">${treeArrow}</button>
        </div>
      </div>
    </div>
  </circuit-tree>`;
}
function treeIndex(key){
  return familyBoughs.findIndex(b=>b.keys.includes(key));
}
function familyTree(focus){
  el.innerHTML=treeMarkup(focus);
  bindGraphSearch('tree');
  return !!focus||treeIndex(hashParams().get('branch'))>=0;
}

// All views share the same single-page router. Disconnect scroll listeners and
// observers on navigation, including navigation initiated by browser history.
if(typeof customElements!=='undefined')customElements.define('circuit-tree',class extends HTMLElement{
  connectedCallback(){
    const root=this,find=s=>root.querySelector(s),all=s=>[...root.querySelectorAll(s)];
    const stage=find('.ct-stage'),hero=find('.ct-intro'),track=find('.ct-progress');
    const boughs=all('.ct-bough'),up=find('.ct-up'),down=find('.ct-down');
    const header=document.querySelector('body > header'),jump=find('select');
    const reduce=matchMedia('(prefers-reduced-motion: reduce)'),single=matchMedia('(max-width: 800px)');
    let branch=treeIndex(root.dataset.focus||hashParams().get('branch')),requested=-1;
    const counter=find('.ct-level');
    const canopy=find('.ct-canopy');
    let perLevel=1,levels=0,level=-1,step=0,frame=0,dots=[];
    const name=n=>n===0?'The roots':familyBoughs.slice((n-1)*perLevel,n*perLevel).map(b=>b.title).join(' · ');
    const show=n=>{
      if(level===n)return;
      // A family URL only describes the level on which that leaf is visible.
      // Keep scroll position shareable without adding history on every step.
      const here=i=>n>0&&i>=0&&Math.floor(i/perLevel)+1===n;
      branch=here(requested)?requested:here(branch)?branch:n===0?-1:(n-1)*perLevel;
      if(branch===requested)requested=-1;
      if(level>=0&&/^#families(?:\/tree(?:\/[^?]+)?(?:\?.*)?)?$/.test(location.hash)){
        const key=branch<0?'':familyBoughs[branch].keys[0];
        saveHash('families/tree',key?'branch='+key:'');
      }
      level=n;
      counter.textContent=n?n+' / '+levels:'';
      root.classList.toggle('ct-above',n>0);
      hero.inert=n>0;
      for(const [i,b] of boughs.entries())b.hidden=Math.floor(i/perLevel)+1!==n;
      dots.forEach((dot,i)=>dot.setAttribute('aria-current',i===n?'step':'false'));
      up.disabled=n===levels;
      down.disabled=n===0;
      up.title=n===levels?'Top of the tree':name(n+1);
      down.title=n===0?'The roots':name(n-1);
    };
    const paint=()=>{
      frame=0;
      const progress=Math.min(levels,Math.max(0,window.scrollY/step));
      show(Math.round(progress));
      const p=reduce.matches?level:progress;
      const rise=Math.min(1,p);
      const distance=stage.offsetHeight;
      // Pan up the continuous vertical landscape. The first branch is just
      // above the horizon, with the observatory still visible in the valley.
      const h=canopy.offsetHeight;
      const top=Math.max(0,Math.min(h-distance,h*.62-distance/2));
      const offset=top*(1-Math.max(0,p-1)/(levels-1))+(1-rise)*(h-distance-top);
      stage.style.setProperty('--rise',rise);
      stage.style.setProperty('--offset',-Math.round(offset)+'px');
    };
    const go=(n,instant=false)=>{
      window.scrollTo({top:Math.max(0,Math.min(n,levels))*step,behavior:instant||reduce.matches?'instant':'smooth'});
      if(instant)paint();
    };
    const measure=()=>{
      const count=single.matches?1:2;
      const height=header.offsetHeight;
      const oldHead=root.style.getPropertyValue('--head');
      root.style.setProperty('--head',height+'px');
      const frameHeight=stage.offsetHeight;
      const next=Math.round(Math.min(900,frameHeight*.78));
      if(count===perLevel&&step===next&&oldHead===height+'px'){paint();return}
      const index=branch;
      perLevel=count;
      levels=Math.ceil(boughs.length/perLevel);
      step=next;
      level=-1;
      root.style.setProperty('--climb',levels*step+'px');
      track.innerHTML=Array.from({length:levels+1},(_,n)=>'<button type="button" data-level="'+n+'" aria-label="'+esc(name(n))+'" title="'+esc(name(n))+'"><i></i></button>').join('');
      dots=[...track.children];
      go(index<0?0:1+Math.floor(index/perLevel),true);
    };
    const scroll=()=>{if(!frame)frame=requestAnimationFrame(paint)};
    root.onclick=e=>{
      const control=e.target.closest('[data-level]');
      if(control)go(+control.dataset.level);
      const locate=e.target.closest('#fg-results a');
      if(locate&&locate.hash===location.hash&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey){
        e.preventDefault();
        find('.ct-leaf[aria-current]')?.focus({preventScroll:true});
      }
      const leaf=e.target.closest('.ct-leaf');
      if(leaf&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey&&e.button===0)
        saveHash('families/tree/'+leaf.dataset.key,'');
    };
    up.onclick=()=>go(level+1);
    down.onclick=()=>go(level-1);
    jump.onchange=()=>{
      requested=+jump.value-1;
      const target=Math.ceil(+jump.value/perLevel);
      if(target===level&&target>0){
        branch=requested;
        requested=-1;
        saveHash('families/tree','branch='+familyBoughs[branch].keys[0]);
      }
      go(target);
      jump.value='';
    };
    measure();
    const observer=new ResizeObserver(measure);
    observer.observe(header);observer.observe(stage);
    window.addEventListener('scroll',scroll,{passive:true});
    this.stop=()=>{
      observer.disconnect();
      window.removeEventListener('scroll',scroll);
      cancelAnimationFrame(frame);
    };
  }
  disconnectedCallback(){this.stop?.()}
});
