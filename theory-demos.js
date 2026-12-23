'use strict';
// Demonstrations of the semantics in a fixed convention, independent of the proofs.
const demonstrations={
  angles:{title:'When do two phases cancel?',law:'P(α) P(β) = P(α + β)',explain:'For P(α) = diag(1, eⁱᵅ), each gate rotates the coefficient of |1⟩. The arrow shows the combined phase. Try making the sum a full turn.',inputs:[['α',0,360,120],['β',0,360,150]],jump:'control',link:'What changes under control?'},
  control:{title:'Can a global phase be measured?',law:'C(eⁱᶿ I) = P(θ) ⊗ I',explain:'Prepare the control in |+⟩. Only its |1⟩ branch receives the phase. Measure in the ± basis and compare θ = 0° with 180°. As standalone gates, I and −I differ only by a global phase.',inputs:[['θ',0,360,180]],jump:'angles',link:'Compare phase conventions'},
  cv:{title:'One phase shifter, many photon numbers',law:'R(θ) |n⟩ = exp(i nθ) |n⟩',explain:'Use the convention R(θ) = exp(i θ N), with N the photon number operator. For n ≥ 1, watch the phase of |n⟩ relative to |0⟩ in their superposition. The slider samples a few levels of an unbounded mode.',inputs:[['θ',0,360,60],['n',1,12,3]],jump:'angles',link:'Compare a qubit phase'}
};
function demoPanel(id){
  const d=demonstrations[id];
  return `<section class="live-demo">
    <div><div class="overline">Try an example</div><h2>${d.title}</h2><p>${d.explain}</p><a href="${branchURL(d.jump)}">${d.link} →</a></div>
    <div class="interactive">
    <div><div class="math">${d.law}</div>${d.inputs.map(([name,min,max,value],i)=>`<label class="dial"><span>${name}</span><input id="dial${i}" type="range" min="${min}" max="${max}" step="${name==='n'?1:5}" value="${value}" aria-label="${name==='n'?'Photon number':'Angle '+name}"><output id="dialValue${i}" for="dial${i}"></output></label>`).join('')}<div id="phaseReadout" aria-live="polite"></div></div>
    <div id="phaseGraphic" aria-hidden="true"></div></div>
  </section>`;
}
function phaseExample(id,x,y){
  const total=id==='angles'?x+y:id==='cv'?x*y:x;
  const phase=total%360;
  const prob=Math.cos(phase*Math.PI/360)**2;
  const percentage=Number((prob*100).toFixed(1));
  const result=id==='angles'?(phase===0?'Identity gate':('P('+phase+'°)')):id==='control'?('P(+) = '+percentage+'% · P(−) = '+Number((100-percentage).toFixed(1))+'%'):('Relative phase '+phase+'°');
  return {phase,prob,result};
}
function phaseGraphic(phase){
  return `<svg viewBox="-58 -58 116 116" width="116" height="116" fill="none" stroke="currentColor">
    <circle r="43" opacity=".35"/><path d="M-50 0H50M0-50V50" opacity=".4"/>
    <path d="M43 0 A43 43 0 ${phase>180?1:0} 0 ${43*Math.cos(phase*Math.PI/180)} ${-43*Math.sin(phase*Math.PI/180)}" stroke-width="4" opacity=".35"/>
    <g transform="rotate(${-phase})"><path d="M0 0H43M35 -5 43 0 35 5" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></g>
    <circle r="3" fill="currentColor"/><circle cx="43" r="2" fill="currentColor"/></svg>`;
}
function bindDemo(id){
  const inputs=demonstrations[id].inputs.map((r,i)=>$('#dial'+i));
  function show(){
    const values=inputs.map((node,i)=>{
      const [name,,,start]=demonstrations[id].inputs[i];
      const v=node.value===''?start:Number(node.value);
      $('#dialValue'+i).textContent=v+(name==='n'?'':'°');
      return v;
    });
    const data=phaseExample(id,...values);
    $('#phaseReadout').textContent=data.result;
    $('#phaseGraphic').innerHTML=phaseGraphic(data.phase);
  }
  inputs.forEach(node=>node.oninput=show);
  show();
}
