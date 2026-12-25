'use strict';
// Reuse a picture only when both sides agree. Captions identify the
// width chosen for a diagram of a variable-width law.
const illustratedSchemes=new Map();
function recordDrawing(t,i,n,a,b,note=''){
  const r=t.rules[i];
  const key=JSON.stringify(r.slice(1,3));
  illustratedSchemes.set(key,{n,a,b,note});
}
function drawList(t,rows){
  rows.forEach((row,i)=>{if(row)recordDrawing(theoryById(t),i,...row)});
}
const threeWireNote='Shown at n = 3. The same schema applies at every larger width.';
const oneTargetNote='Shown with a single target wire.';
drawList('exactqc',[
  [0,'#S(2π)',''],
  [0,'#S(a) #S(b)','#S(a+b)'],
  [1,'H0 H0',''],
  [1,'P(0)@0',''],
  [2,'CX01 P(t)@0 CX01','P(t)@0'],
  [2,'CX01 CX10','W01 CX01'],
  [2,'H1 CX01 H1','P(π/2)@0 P(π/2)@1 CX01 P(−π/2)@1 CX01'],
  [1,'H0','P(π/2)@0 Rₓ(π/2)@0 P(π/2)@0'],
  [1,'Rₓ(a)@0 P(b)@0 Rₓ(c)@0','#S(β₀) P(β₁)@0 Rₓ(β₂)@0 P(β₃)@0'],
  [3,'P(2π)@012','',threeWireNote]
]);
drawList('alternativeqc',[
  null,null,null,null,null,null,null,
  [1,'P(a)@0 P(b)@0','P(a+b)@0'],
  [1,'Rₓ(a)@0 H0 Rₓ(c)@0','#S(β′₀) P(β′₁)@0 Rₓ(β′₂)@0 P(β′₃)@0']
]);
recordDrawing(theoryById('projectiveqc'),6,1,'Rₓ(a)@0 P(b)@0 Rₓ(c)@0','P(β₁)@0 Rₓ(β₂)@0 P(β₃)@0');
drawList('qcoriginal',[
  null,null,[0,'#S(a+b)','#S(a) #S(b)'],null,
  [2,'CX01 CX01',''],[2,'CX01 X1','X0 CX01 X0'],
  [3,'CX02 CX12','CX01 CX12 CX01'],
  [2,'CX01 CX10 CX01','W01'],
  [2,'P(t)@0 CX01','CX01 P(t)@0'],
  [3,'CX02 CX01','CX01 CX02'],null,
  [1,'X0 P(t)@0 X0','#S(t) P(−t)@0']
]);
drawList('ccqc',[
  [0,'#s(2π)',''],[0,'#s(a) #s(b)','#s(a+b)'],
  [1,'H0 H0',''],[2,'W01','CX01 CX10 CX01'],
  [1,'H0 P(a)@0 H0 P(b)@0 H0','#s(β₀) P(β₁)@0 H0 P(β₂)@0 H0 P(β₃)@0']
]);
drawList('rigcontrol',[
  [2,'g∘f@01','f@01 g@01',oneTargetNote],
  [2,'I@01','',oneTargetNote],
  [3,'f⊗I@012','f@01','Shown with one target and one idle wire.'],
  [2,'x@0 :f@01 x@0','f@01',oneTargetNote],
  [2,':f@01 f@01','f@1',oneTargetNote],
  [2,':f@01 g@01','g@01 :f@01',oneTargetNote],
  [2,'x@01 W01 x@01 W01 x@01','W01'],
  [3,'W01 f@012','f@012 W01',oneTargetNote]
]);
drawList('realch',[
  [2,'CH01 CH01',''],[2,'oH01 CH01','H1'],
  [2,'CH01 oZ01','oZ01 CH01'],[3,'CZ01 CH12','CH12 CZ01']
]);
drawList('eqcdcontrol',[
  [2,'U@01 V@01','VU@01',oneTargetNote],
  [2,'U@1',':U@01 U@01',oneTargetNote],
  [2,':U@01 V@01','V@01 :U@01',oneTargetNote]
]);
drawList('cvpassiveminimal',[
  [1,'P(2π)@0',''],
  [1,'P(φ₁)@0 P(φ₂)@0','P(φ₁+φ₂)@0'],
  [2,'W01','B(π/2)@01 P(−π/2)@0 P(−π/2)@1'],
  [2,'B(α₁)@01 P(α₀)@0 P(α₂)@1 B(α₃)@01','P(β₁)@1 B(β₂)@01 P(β₀)@0 P(β₃)@1'],
  [3,'B(γ₁)@01 B(γ₂)@12 B(γ₃)@01','B(δ₁)@12 B(δ₂)@01 B(δ₃)@12']
]);
// A shared word pair may have a different convention in a different paper.
const localArt=new Map();
function addArt(id,number,n,a,b,note=''){
  const r=theoryById(id)?.rules[number-1];
  if(!r||localArt.has(r))throw new Error('Invalid or repeated illustration '+id+' / '+number);
  localArt.set(r,{n,a,b,note});
}
function schemeSpec(r){
  return localArt.get(r)||illustratedSchemes.get(JSON.stringify(r.slice(1,3)));
}
function lawDrawing(svg){
  const width=Math.round(Number(svg.match(/width="(\d+)"/)[1])*.72);
  return `<div class="scheme-svg" style="--diagram-size:${width}px">${svg}</div>`;
}
function schemeDrawing(t,r){
  const spec=schemeSpec(r);
  if(!spec)return '';
  const {n,a,b,note}=spec;
  const directed=t.id==='cvpprs';
  const svg=equation(t.name,[r[0],r[1]+(directed?' rewrites to ':' = ')+r[2],n,a,b],'full',Infinity,directed);
  return lawDrawing(svg)+(note?'<div class="draw-note">'+esc(note)+'</div>':'');
}
