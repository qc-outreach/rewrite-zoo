'use strict';
const theoryPairs=[
  ['exactqc','projectiveqc','Exact vs up to phase','Only the exact theory distinguishes unitaries that differ by a global phase.'],
  ['qcwidth','cqc','Why control changes the width bound','A control constructor permits rewriting inside a controlled subcircuit.'],
  ['ccqc','cvpassiveminimal','Five laws in different models','Both presentations have five independent laws. The optical wires combine by direct sum on the one-photon space. The qubit system uses tensor product and structural conjugation.'],
  ['polycontrol','hqc','Two ways to generalise control','Value controls select a basis state. Hierarchical controls use spectral powers.'],
  ['cvgaussian','cvzxgaussian','Two Gaussian languages','Both theories ignore nonzero global scalars. They use different models for idealised states.'],
  ['cvvacuum','cvfinitephoton','Vacuum vs finite photon sources','One theorem concerns the single-photon matrix. The other concerns maps on bosonic Fock spaces.']
];
function compareTheories(left,right){
  let a=theoryById(left)||theoryById('exactqc');
  let b=theoryById(right)||theoryById('cqc');
  if(b===a)b=theories.find(t=>t!==a);
  const preset=theoryPairs.find(([x,y])=>x===a.id&&y===b.id);
  const chooser=(name,t)=>`<label class="choice">${name} theory<select id="choose-${name}">${Object.entries(branches).map(([key,family])=>`<optgroup label="${family.name}">${theories.filter(x=>x.branch===key).map(x=>`<option value="${x.id}" ${x===t?'selected':''}>${esc(x.name)}</option>`).join('')}</optgroup>`).join('')}</select></label>`;
  const url=([x,y])=>'#contrast/'+x+'/'+y;
  const column=t=>{
    const brief=typeof resultNotes!=='undefined'&&resultNotes[t.id];
    const [claim,definition,condition]=brief||[t.result,t.model,t.semantics+' '+t.limits];
    // In a comparison, keep the equality convention explicit where the headline
    // and gate definition alone leave it implicit.
    const extra={
      qceulerlimit:'The identities hold as exact matrix equalities.',
      cutoff:'The matrices must agree pointwise for all real parameters.',
      mixedtransfer:'The causal fragment uses trace-preserving maps in finite dimensions.',
      aqcclean:'Equality compares the resulting isometries exactly.',
      quantumcase:'The guard remains coherent.',
      cvclassical:'The maps are the quasi-real complex affine Lagrangian relations in GaussRel.'
    }[t.id];
    const scope=[definition,condition,extra].filter(Boolean).map(line=>'<p>'+esc(line)+'</p>').join('');
    return `<section class="pair-column">
      <div><h2><a href="${theoryURL(t)}">${esc(t.name)}</a></h2>
        <p class="muted">${esc(theoryLabel(t))} · ${refLink(t.paper,t.page,t.theorem+' ↗')}</p></div>
      <div><h3>Result</h3><p>${esc(claim)}</p></div>
      <div><h3>Definitions and scope</h3>${scope}</div>
    </section>`;
  };
  el.innerHTML=`<article class="sub research side-by-side">
    <div class="crumb"><a href="#theories">← All theories</a></div>
    <h1>Compare theories</h1>
    ${preset?'<p class="lede">'+esc(preset[3])+'</p>':''}
    <div class="pair-choose">${chooser('First',a)}${chooser('Second',b)}</div>
    <div class="pair-data">${column(a)}${column(b)}</div>
    <details class="record-more"><summary>Other comparisons</summary>
      <div class="refs">${theoryPairs.filter(pair=>pair!==preset).map(pair=>`<a href="${url(pair)}">${pair[2]}</a>`).join('')}</div>
    </details>
    <div class="refs record-actions"><button class="btn" id="copyPair">${icon('link')} Copy comparison</button></div>
  </article>`;
  $('#copyPair').onclick=copyLink;
  const change=()=>{
    const [x,y]=[$('#choose-First').value,$('#choose-Second').value];
    location.hash=x===y?url([b.id,a.id]):url([x,y]);
  };
  $('#choose-First').onchange=$('#choose-Second').onchange=change;
  saveHash('contrast/'+a.id+'/'+b.id,new URLSearchParams());
}
