'use strict';
// An index can be a coordinate, a pair number or a phase exponent.
// Resolve it in the presentation before rendering either view.
const matrixNotation=(()=>{
  const math=text=>esc(text).replace(/(\(H ⊗ H\)|\(−1\)|\(ζᵉ\)|exp\(2πi\/r\)|[a-zA-ZωΣλ]′?)\[([^\]]+)\]/gu,
    '<span class="ml-op">$1<sub>[$2]</sub></span>');
  function meaning(s,label){
    const op=label.split('[')[0];
    const indices=label.match(/\[([^\]]+)\]/)?.[1].split(',')||[];
    const [a,b]=indices;
    switch(op){
      case 'X':return 'Transposition. Exchange basis vectors '+a+' and '+b+' and fix all others.';
      case 'H':return 'Apply the Hadamard matrix to the ordered pair of basis vectors '+a+' and '+b+'.';
      case 'D':return s.id==='mlwreath'?'Multiply coordinate '+a+' by exp(2πi/r) and leave all others unchanged.':
        'Change the sign of coordinate '+a+' only. This D is a diagonal matrix. 𝔻 denotes the dyadic ring.';
      case 'K':return s.blocks.includes('G')?'Apply exp(−iπ/4) times the Hadamard matrix on coordinates '+a+' and '+b+'.':
        'Apply H ⊗ H to the four basis vectors '+indices.join(', ')+' in this order.';
      case 'J':return 'Apply H to every pair (1, 2), (3, 4), … simultaneously. The dimension must be even.';
      case 'ω':return 'Multiply coordinate '+a+' by ω = exp(iπ/4) and leave all others unchanged.';
      case 'i':return 'Multiply coordinate '+a+' by the imaginary unit i and leave all others unchanged.';
      case 'DD':return 'One generator made of two single-coordinate sign changes.';
      case 'DX':return 'One generator. Exchange two basis vectors, then change the sign of one coordinate.';
      case 'XX':return 'One generator made of two transpositions. Apply the rightmost one first.';
      case 'HH':return 'One generator made of two Hadamard blocks, each acting on a pair of basis vectors. Apply the rightmost one first.';
      case 's':return s.id==='mlcomplex'?'Exchange basis vectors j−1 and j, for 3 ≤ j ≤ n.':
        'Exchange adjacent basis vectors j and j+1. Indexing starts at '+(s.id==='mlwreath'?'0.':'1.');
      case 't':return a?'With ζ = exp(2πi/(de)), send e₁ to ζⁱe₂ and e₂ to ζ⁻ⁱe₁. The exponent i is read modulo de.':
        'Multiply coordinate 1 by exp(2πi/r) and leave all others unchanged.';
      case 'z':return 'Multiply coordinate 1 by ζᵉ, where ζ = exp(2πi/(de)). Used only for d > 1.';
      case 'R':return 'Rotate by θ in the plane of basis vectors j and j+1. Other coordinates stay fixed.';
      case 'P':return 'Phase shifter. Multiply the amplitude of one optical mode by a phase.';
      case 'B':return 'Beam splitter. Mix the amplitudes of two adjacent optical modes.';
      case 'swaps':return 'Exchange two modes by permuting wires.';
    }
  }
  function term(s,label){
    const definition=meaning(s,label);
    return definition?'<button type="button" class="mn-term" aria-description="'+esc(definition)+'">'+math(label)+'</button>':math(label);
  }
  const generators=s=>s.gates.split(', ').map(token=>{
    const [label,condition]=token.split(' if ');
    return term(s,label)+(condition?' if '+esc(condition):'');
  }).join(', ');

  function guide(example){
    return '<details class="mn-guide"><summary>How to read matrix notation</summary>'+
      '<div class="mn-body"><p>In '+math('U[a₁,…,aₘ]')+', the indices label <strong>basis vectors</strong>, not circuit wires. '+
      'An <i>m</i>-level operator applies an <i>m</i> × <i>m</i> matrix U to those vectors in the listed order and fixes every other basis vector.</p>'+
      '<div class="mn-examples"><dl>'+
      [['λ[a]','Multiply coordinate a by the phase λ.'],
       ['X[a,b]','Exchange basis vectors a and b.'],
       ['H[a,b]','Apply the two-level Hadamard on a and b.'],
       ['(H ⊗ H)[a,b,c,d]','Apply the four-level block H ⊗ H in this order.']].map(([label,desc])=>
        '<dt>'+math(label)+'</dt><dd>'+desc+'</dd>').join('')+
      '</dl><figure>'+example+'<figcaption>Counting from 1, this swaps e₁ and e₃ and fixes e₂ and e₄.</figcaption></figure></div>'+
      '<p>Each source counts from 0 or 1. In a sign-change presentation, '+math('D[a]')+' negates coordinate a and '+math('D[b]')+
      ' negates b. Other presentations use D for a different phase.</p>'+
      '<p class="mn-hint">Hover over, focus or tap an underlined generator for its definition in that presentation.</p></div></details>';
  }

  // One floating definition for both catalogues and paper detail pages.
  // Keep the description on the button even when no popup is visible.
  let active,popup,pinned=false,timer;
  const target=e=>e.target.closest?.('.mn-term');
  function close(){
    clearTimeout(timer);
    active?.removeAttribute('data-showing');
    popup?.remove();
    active=popup=null;
    pinned=false;
  }
  function show(button,pin=false){
    clearTimeout(timer);
    if(active!==button){
      close();
      active=button;
      popup=document.createElement('div');
      popup.className='mn-tip';
      popup.setAttribute('role','tooltip');
      popup.textContent=button.getAttribute('aria-description');
      document.body.append(popup);
      button.setAttribute('data-showing','');
      const box=button.getBoundingClientRect(),width=popup.offsetWidth,height=popup.offsetHeight;
      const left=Math.max(10,Math.min(box.left+(box.width-width)/2,document.documentElement.clientWidth-width-10));
      const top=box.top>=height+16?box.top-height-6:box.bottom+6;
      popup.style.left=left+'px';
      popup.style.top=Math.max(6,Math.min(top,window.innerHeight-height-6))+'px';
    }
    pinned=pin||pinned;
  }
  if(typeof document!=='undefined'&&document.addEventListener&&typeof window!=='undefined'&&window.addEventListener){
    document.addEventListener('pointerover',e=>{
      if(e.pointerType==='touch'||pinned)return;
      if(popup&&e.target===popup)clearTimeout(timer);
      const button=target(e);
      if(button)show(button);
    });
    document.addEventListener('pointerout',e=>{
      if(active&&!pinned&&(target(e)===active||e.target===popup)){
        clearTimeout(timer);
        timer=setTimeout(close,160);
      }
    });
    document.addEventListener('focusin',e=>{
      const button=target(e);
      if(button?.matches(':focus-visible')){
        // Tab can scroll the focused row into view before the next paint.
        requestAnimationFrame(()=>{if(button===document.activeElement&&button.matches(':focus-visible'))show(button)});
      }
      else if(active&&active!==button)close();
    });
    document.addEventListener('focusout',e=>{if(active===e.target)close()});
    document.addEventListener('click',e=>{
      const button=target(e);
      if(button&&!(button===active&&pinned))show(button,true);
      else if(e.target!==popup)close();
    });
    document.addEventListener('keydown',e=>{if(active&&e.key==='Escape')close()});
    document.addEventListener('input',close);
    for(const event of ['scroll','resize','hashchange'])window.addEventListener(event,close,{passive:true});
  }
  return {math,guide,generators,term};
})();
