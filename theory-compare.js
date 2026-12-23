'use strict';
const theoryPairs=[
  ['exactqc','projectiveqc','Exact vs up to phase','Both languages use qubit phase gates. Exact equality keeps scalar gates, which can become observable inside a controlled circuit.'],
  ['qcwidth','cqc','Why control changes the width bound','Ordinary circuit composition only adds fixed neighbours. A control constructor also permits rewriting inside a controlled subcircuit.'],
  ['ccqc','cvpassiveminimal','Five laws in different models','Both presentations have five independent laws. The optical wires combine by direct sum on the one-photon space. The qubit system uses tensor product and structural conjugation.'],
  ['polycontrol','hqc','Two ways to generalise control','Compare selection of a basis value in dimension d with the use of spectral powers on qubit registers.'],
  ['cvgaussian','cvzxgaussian','Two Gaussian languages','Check the interpretation of a state, the treatment of nonzero scalars and the role of idealised states before transferring an identity.'],
  ['cvvacuum','cvfinitephoton','Vacuum vs finite photon sources','Compare the state and effect generators, then check whether the theorem concerns the one-photon matrix or the full Fock-space map.']
];
function compareTheories(left,right){
  let a=theoryById(left)||theoryById('exactqc');
  let b=theoryById(right)||theoryById('cqc');
  if(b===a)b=theories.find(t=>t!==a);
  const preset=theoryPairs.find(([x,y])=>x===a.id&&y===b.id);
  const chooser=(name,t)=>`<label class="choice">${name} theory<select id="choose-${name}">${Object.entries(branches).map(([key,family])=>`<optgroup label="${family.name}">${theories.filter(x=>x.branch===key).map(x=>`<option value="${x.id}" ${x===t?'selected':''}>${esc(x.name)}</option>`).join('')}</optgroup>`).join('')}</select></label>`;
  const url=([x,y])=>'#contrast/'+x+'/'+y;
  const cell=(t,field)=>`<div class="t-${t.branch}"><a href="${theoryURL(t)}">${esc(t.name)}</a><p>${esc(t[field])}</p></div>`;
  el.innerHTML=`<article class="sub research side-by-side">
    <div class="crumb"><a href="#theories">← All theories</a></div>
    <div class="research-title"><h1>Compare theories</h1><button class="btn" id="copyPair">${icon('link')} Copy comparison</button></div>
    <div class="refs">${theoryPairs.map(pair=>`<a href="${url(pair)}" ${pair===preset?'aria-current="page"':''}>${pair[2]}</a>`).join('')}</div>
    <p class="lede">${preset?preset[3]:'Check which operations are allowed in a proof and which notion of equality the proof preserves.'}</p>
    <div class="pair-choose">${chooser('First',a)}${chooser('Second',b)}</div>
    ${[['model','Language'],['semantics','Equality'],['result','Result'],['limits','Scope and limitations']].map(([key,label])=>`<section class="pair-section"><h2>${label}</h2><div class="pair-row">${cell(a,key)}${cell(b,key)}</div></section>`).join('')}
    <section class="pair-section"><h2>Sources and equations</h2><div class="pair-row">${[a,b].map(t=>`<div class="t-${t.branch}"><a href="${theoryURL(t)}">${esc(t.name)}</a><p>${esc(theoryLabel(t))}</p><p>${refLink(t.paper,t.page,t.theorem+' ↗')}</p><div class="refs"><a href="${theoryURL(t)}">Explore the result →</a></div></div>`).join('')}</div></section>
  </article>`;
  $('#copyPair').onclick=copyLink;
  const change=()=>{
    const [x,y]=[$('#choose-First').value,$('#choose-Second').value];
    location.hash=x===y?url([b.id,a.id]):url([x,y]);
  };
  $('#choose-First').onchange=$('#choose-Second').onchange=change;
  saveHash('contrast/'+a.id+'/'+b.id,new URLSearchParams());
}
