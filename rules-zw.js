'use strict';
// de Felice et al., arXiv:2306.02114, §§3.1–3.2 and Prop. 4.4.
// Keep the original three examples at their published URLs. The 17 rows
// below are the partial axioms on PDF p. 7, separate from finite lifting.
(()=>{
  const rows=[];
  const law=(id,name,a,b,left,right,note)=>rows.push({
    label:id+' · '+name,left,right,note,ref:'§3.2 · '+id,page:7,n:0,a,b
  });
  // Each operation takes its incoming endpoints and returns its outputs.
  // Wire paths stop at the outline, including on transparent SVG exports.
  function draw(key,width,height,build){
    let body='';
    const path=(d,solid=false)=>{body+='<path d="'+d+'"'+(solid?' fill="'+INK+'"':'')+'/>'};
    const dot=(x,y,r,solid=false)=>{body+='<circle cx="'+x+'" cy="'+y+'" r="'+r+'"'+(solid?' fill="'+INK+'"':'')+'/>'};
    const text=(x,y,s)=>{body+='<text x="'+x+'" y="'+y+'" stroke="none" fill="'+INK+'" font-size="16">'+(s==='eₙ'?'e<tspan dy="4" font-size="11">n</tspan>':esc(s))+'</text>'};
    const wire=([x,y],[u,v])=>{
      const mid=(x+u)/2;
      path('M'+x+' '+y+' C'+mid+' '+y+' '+mid+' '+v+' '+u+' '+v);
    };
    const input=y=>[8,y];
    const out=(p,y)=>wire(p,[width-8,y]);
    // The single port is at the tip of a triangle. Reversing it gives
    // the adjoint. A plain circle is an unweighted Z spider.
    function fork(k,x,y,dir,p){
      const z=k==='Z',a=z?10:13,b=z?8:11,c=z?6:9;
      if(z)dot(x,y,10);
      else path('M'+(x-dir*a)+' '+y+' L'+(x+dir*b)+' '+(y-16)+' L'+(x+dir*b)+' '+(y+16)+' Z',k==='W');
      const one=[x-dir*a,y],pair=[[x+dir*b,y-c],[x+dir*b,y+c]];
      if(dir===1){wire(p,one);return pair}
      for(let j=0;j<2;j++)wire(p[j],pair[j]);
      return one;
    }
    const split=(k,x,y,p)=>fork(k,x,y,1,p);
    const merge=(k,x,y,a,b)=>fork(k,x,y,-1,[a,b]);
    function box(x,y,label,p,outputs=1){
      const r=Math.max(16,10+5*[...label].length);
      body+='<rect x="'+(x-r)+'" y="'+(y-16)+'" width="'+(2*r)+'" height="32" rx="3" fill="none"/>';
      text(x,y+5.5,label);
      if(p&&Array.isArray(p[0])){
        wire(p[0],[x-r,y-9]);wire(p[1],[x-r,y+9]);
      }else if(p)wire(p,[x-r,y]);
      if(outputs===2)return [[x+r,y-9],[x+r,y+9]];
      if(outputs===1)return [x+r,y];
    }
    function number(x,y,n,p){
      dot(x,y,4.2,true);text(x,y-10,n);
      if(p)wire(p,[x-4,y]);else return [x+4,y];
    }
    function counit(x,y,p){dot(x,y,10);wire(p,[x-10,y])}
    build({input,out,split,merge,box,number,counit});
    return graphWord('zw-infty-'+key,width,height,[],[],body);
  }
  const identity=draw('identity',96,72,({input,out})=>out(input(36),36));
  const two=(id,k,swap=false)=>draw(id,152,112,({input,out,split})=>{
    const [a,b]=split(k,45,56,input(56));
    out(a,swap?86:26);out(b,swap?26:86);
  });
  const three=(id,k,lower)=>draw(id,214,150,({input,out,split})=>{
    const [a,b]=split(k,45,75,input(75));
    const [c,d]=split(k,125,lower?101:49,lower?b:a);
    out(lower?a:c,23);out(lower?c:d,75);out(lower?d:b,127);
  });
  // A pair of binary nodes sharing all four middle edges.
  const square=(id,first,top,bottom=top,factor=false)=>draw(id,factor?367:206,120,({input,out,split,merge,box})=>{
    const left=factor?124:49,right=factor?236:157;
    const source=y=>factor?box(48,y,'√(N!)',input(y)):input(y);
    const [a,b]=split(first,left,30,source(30)),[c,d]=split(first,left,90,source(90));
    const u=merge(top,right,30,a,c),v=merge(bottom,right,90,b,d);
    out(u,30);out(factor?box(298,90,'1/√(N!)',v):v,90);
  });
  const joint=(id,first,last)=>draw(id,182,120,({input,out,merge,split})=>{
    const m=merge(first,55,60,input(30),input(90));
    const [a,b]=split(last,127,60,m);out(a,30);out(b,90);
  });
  const ww=reduce=>draw(reduce?'ww-r':'ww-l',340,182,({input,out,split,merge})=>{
    const [p,q]=split('W',165,24,input(24));
    let up,down;
    if(reduce){
      const m=merge('W',62,116,input(84),input(148));
      [up,down]=split('W',165,116,m);
    }else{
      const [a,b]=split('W',49,84,input(84)),[c,d]=split('W',49,148,input(148));
      up=merge('W',165,84,a,c);down=merge('W',165,148,b,d);
    }
    out(merge('Z',278,84,p,up),84);out(merge('Z',278,148,q,down),148);
  });
  law('S1∞','Fuse Z spiders',
    draw('fusion',195,98,({input,out,box})=>out(box(148,49,'b',box(47,49,'a',input(49),2)),49)),
    draw('fused',113,98,({input,out,box})=>out(box(56,49,'ab',input(49)),49)),
    'Z(b) joined to Z(a)','Z(ab)',
    'Multiply the weights pointwise. One or more connecting wires fuse. The remaining inputs and outputs can be permuted independently. A box with no inputs must have finite support.');
  law('BZW∞','Match two W splittings',square('bzw','W','Z'),joint('bzw-r','Z','W'),
    '(μZ ⊗ μZ) (I ⊗ σ ⊗ I) (W ⊗ W)','W μZ',
    'The Z merge keeps matching photon numbers. Crossing the middle two wires pairs one branch of each split.');
  law('Pcy∞','Copy a weight through W',
    draw('copy',199,114,({input,out,split,box})=>{
      const [a,b]=split('W',113,57,box(48,57,'a',input(57)));out(a,26);out(b,88);
    }),
    draw('copies',199,114,({input,out,split,box})=>{
      const [a,b]=split('W',45,57,input(57));out(box(145,26,'a',a),26);out(box(145,88,'a',b),88);
    }),
    'W Z(a)','(Z(a) ⊗ Z(a)) W','The vacuum weight a₀ is 1. Each nonzero occupation is routed to one branch at a time.');
  law('AD∞','Add Z effects',
    draw('add',156,114,({input,split,box})=>{
      const [a,b]=split('W',45,57,input(57));box(125,26,'a',a,0);box(125,88,'b',b,0);
    }),
    draw('sum',104,114,({input,box})=>box(65,57,'a+b',input(57),0)),
    '(ε(a) ⊗ ε(b)) W','ε(a+b)','For each n ≥ 1 add aₙ and bₙ. The vacuum coefficient remains 1.');
  law('Sym∞','Exchange W outputs',two('w','W'),two('w-swap','W',true),
    'W','σ W','The two branches of W are interchangeable.');
  law('Aso∞','Reassociate W splittings',three('w-top','W',false),three('w-bottom','W',true),
    '(W ⊗ I) W','(I ⊗ W) W','Both arrangements route a nonzero occupation to one of three branches.');
  law('WW∞','Reduce a network of W nodes',ww(false),ww(true),
    'W grid matched to a W split by Z merges','W merge and split matched to the same branches',
    'Shown for two lower inputs and two outputs. Keep the upper W split and all final Z merges. On the lower inputs, replace the grid of W splits and merges by one merge followed by one split.');
  law('bSym','Exchange bosonic outputs',two('s','B'),two('s-swap','B',true),
    'δ','σ δ','The two output occupations have symmetric binomial coefficients.');
  law('bAso','Reassociate bosonic splittings',three('s-top','B',false),three('s-bottom','B',true),
    '(δ ⊗ I) δ','(I ⊗ δ) δ','Each split of n photons into k and n − k carries the square root of the binomial coefficient.');
  law('bBA','Bosonic bialgebra',square('bba','B','B'),joint('bba-r','B','B'),
    '(μ ⊗ μ) (I ⊗ σ ⊗ I) (δ ⊗ δ)','δ μ','The hollow triangles are the bosonic split δ and its adjoint μ.');
  law('bId','Project one branch onto vacuum',
    draw('vacuum',159,114,({input,out,split,number})=>{
      const [a,b]=split('B',55,57,input(57));number(128,28,'0',a);out(b,87);
    }),identity,'(⟨0| ⊗ I) δ','I','Projecting the upper branch onto vacuum leaves the lower branch unchanged.');
  law('bZBA','Factorial correction',square('bzba','Z','B','B',true),joint('bzba-r','B','Z'),
    '(I ⊗ F⁻¹) (μ ⊗ μ) (I ⊗ σ ⊗ I) (δZ ⊗ δZ) (F ⊗ F)','δZ μ',
    'F multiplies |n⟩ by √(n!). The two input factors and one inverse output factor account for the binomial weights of the bosonic merges.');
  law('bTA','Trialgebra',square('bta','Z','B','W'),square('bta-r','Z','W'),
    '(μ ⊗ W†) (I ⊗ σ ⊗ I) (δZ ⊗ δZ)','(W† ⊗ W†) (I ⊗ σ ⊗ I) (δZ ⊗ δZ)',
    'The lower W merge rules out two occupied inputs. On the remaining terms, the upper bosonic merge agrees with W†. See Proposition 4.4.');
  const one=k=>draw('one-'+k,134,112,({number,out,split})=>{
    const [a,b]=split(k,67,56,number(18,56,'1'));out(a,26);out(b,86);
  });
  law('bW1','Split one photon',one('B'),one('W'),'δ |1⟩','W |1⟩','Both outputs represent the unnormalised sum |1,0⟩ + |0,1⟩.');
  law('K0∞','Copy a number state',
    draw('number',134,112,({number,out,split})=>{
      const [a,b]=split('Z',67,56,number(18,56,'n'));out(a,26);out(b,86);
    }),
    draw('copies-n',100,112,({number,out})=>{for(const y of [26,86])out(number(18,y,'n'),y)}),
    'δZ |n⟩','|n⟩ ⊗ |n⟩','The Z spider copies every number state, including vacuum.');
  law('W1∞','Fix one input of a W merge',
    draw('fixed',154,112,({input,out,number,merge})=>out(merge('W',95,56,number(18,26,'n'),input(86)),56)),
    draw('fixed-r',157,112,({input,out,number})=>{number(56,56,'0',input(56));out(number(101,56,'n'),56)}),
    'W† (|n⟩ ⊗ I)','|n⟩⟨0|','Take n ≥ 1. Only a vacuum input survives. For n = 0 the left side is the identity instead.');
  law('Bsj∞','Create a two-term state',
    draw('two-term',165,112,({out,number,split,counit})=>{
      const [a,b]=split('W',68,56,number(18,56,'n'));out(a,26);counit(139,86,b);
    }),
    draw('basis',102,112,({box,out})=>out(box(32,56,'eₙ'),56)),
    '(I ⊗ εZ) W |n⟩','|0⟩ + |n⟩',
    'For n ≥ 1 the Z effect sends each number state to 1. The input-free Z box has vacuum coefficient 1 and a single nonzero positive-index coefficient, 1 at n.');
  extendRules('cvzwlifting',rows,{expected:3+rows.length,source:'§3.2',
    summary:'The first three rows are examples. The next 17 are the partial ZW∞ axioms proved sound in Theorem 4.5. Read left to right. Circles are Z spiders, boxes carry weights, solid triangles are W nodes and hollow triangles are bosonic splits or merges. A labelled dot prepares or detects a number state.'});
})();
