// SVG circuit notation. Each column holds disjoint operations with time running left to right.
const INK = '#163f40';
const XML = 'http://www.w3.org/2000/svg';
function esc(s) {
  return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}
const power = n=>String(n).split('').map(x=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[x]).join('');
function gateLabel(type) {
  return ({Td:'T†',Sp:'S′',Mg:'M(g)',Mneg:'M(−1)',Mgk:'M(g)ᵏ',Mexp:'M(gᵏ)',Sg:'Sᵇ',Zg:'Zᵃ',Spow:'Sᵖ',Si:'S⁻¹'})[type]||type;
}
function scalar(token,id){
  if(token.startsWith('#'))return token.slice(1);
  const omega = id==='qutrit'?'ω₁₂':id==='li'?'ω':'ω₈';
  if(token==='sign')return '(−1)^((p−1)/2)';
  if(token==='np')return '(−ω)²ᵖ';
  if(!/^[wmn]\d*$/.test(token))return '';
  return ({w:omega,m:token.length>1?'(−1)':'−1',n:'(−ω)'})[token[0]]+power(token.slice(1));
}
// Keep powers readable in plain-text descriptions and raise the whole
// exponent in SVG. Allow a grouped numerator such as (p−1)/2.
const circuitPower=/\^\(((?:[^()]|\([^()]*\))+)\)/g;
// Apply only to text nodes containing mathematical notation.
function inlineNotation(value){
  return esc(value).replace(circuitPower,'<sup>$1</sup>')
    .replace(/𝔽_d\b/gu,'𝔽<sub>d</sub>')
    .replace(/\ba_([yz])(?=[YZ]|\b)/g,'a<sub>$1</sub>');
}
const labelLength=str=>str.replace(circuitPower,'$1').length;
const labelSVG=str=>esc(str).replace(circuitPower,'<tspan font-size="75%" baseline-shift="6">$1</tspan>');
function layout(word,id,n){
  if(word.startsWith('#graph/')){
    const graph=ruleGraphs.get(word);
    if(!graph)throw Error('Missing rule graph '+word);
    return {cols:[],hidden:new Set(),loops:new Set(),graph,width:graph.width};
  }
  const cols=[], factors=[], hidden=new Set(), loops=new Set();
  const tokens=word?word.split(' '):[];
  for(let i=0;i<tokens.length;i++){
    const token=tokens[i], factor=scalar(token,id);
    if(token.startsWith('~@')){loops.add(Number(token.slice(2)));continue}
    if(token==='|'){cols.push({w:0,items:[]});continue}
    if(factor){factors.push(factor);continue}
    // A literal gate label precedes @ and the wire indices. A colon
    // marks an open control. A beam splitter spans both optical modes.
    const literal=token.includes('@')?token.split('@'):null;
    // & spans a register, > and < create and terminate ports, _ hides padding.
    const kind=/^>(?:D[ₕᵥ]*|\+.+)@\d{2,}$/.test(token)?'divide':/^<(?:M[ₕᵥ]*|−.+)@\d{2,}$/.test(token)?'merge':literal&&({':':'openGate','&':'block','>':'state','<':'effect','_':'skip'}[literal[0][0]]||
      (literal[0].startsWith('B(')?'splitter':'gate'));
    const [,type,digits]=literal?[null,kind,literal[1]]:token.match(/^([A-Za-z]+)(\d+)$/);
    const wires=[...digits].map(Number), lo=Math.min(...wires), hi=Math.max(...wires);
    if(type==='skip'){wires.forEach(k=>hidden.add(k));continue}
    let times=1;
    // Keep cancellation rules expanded. In long words, collect adjacent powers.
    if(!literal && tokens.length>5 && !type.startsWith('W')){
      while(tokens[i+1]===token){times++;i++}
    }
    let label=literal?literal[0].replace(/^[:&<>]/,''):gateLabel(type.replace(/^[Co]+/,''))+(times>1?power(times):'');
    if(type==='divide'||type==='merge')label=label.replace(/^[+−]/,'');
    // Some fonts lack subscript h. Typeset the port order explicitly.
    if(/[ₕᵥ]/.test(label))label=label.replaceAll('ₕ','h').replaceAll('ᵥ','v');
    if(type==='effect'&&!['Tr','drop','discard'].includes(label))label='⟨'+label+'|';
    if(type==='state')label='|'+label+'⟩';
    const w=Math.max(54,34+labelLength(label)*10);
    let c=cols.at(-1);
    if(!c||c.items.some(a=>lo<=a.hi&&hi>=a.lo)){
      c={w:0,items:[]}; cols.push(c);
    }
    c.w=Math.max(c.w,w);
    c.items.push({type,wires,lo,hi,label,times});
  }
  if(!n&&!factors.length)factors.push('1');
  const factor=factors.join(' · '), pad=factor?labelLength(factor)*11+16:0;
  return {cols,factor,pad,hidden,loops,width:pad+(n>hidden.size?Math.max(78,cols.reduce((a,c)=>a+c.w,0)+24):0)};
}
// Horizontal wires and vertical connectors both stop at the edge of a symbol.
// The same bounds drive the drawing and the gaps, even on a transparent SVG.
function gateSymbols({type,label,wires,lo,hi}){
  const symbol=(kind,i,dx,dy=dx,end=i)=>({kind,lo:i,hi:end,dx,dy});
  const control=(i,open=false)=>open?symbol('open',i,5.1):symbol('dot',i,0);
  const box=(i,end=i)=>symbol('box',i,Math.max(34,labelLength(label)*10+14)/2,17,end);
  if(type==='W')return [symbol('swap',lo,16,0,hi)];
  if(label==='f⊗I')return [control(lo),box(lo+1,hi)];
  if(['state','effect','block','divide','merge','splitter'].includes(type))return [box(lo,hi)];
  if(type==='P')return wires.map(i=>symbol('parity',i,6));
  if(type.startsWith('CZ'))return wires.map(i=>control(i));
  // Assign polarity in token order, then connect neighboring symbols in wire
  // order. In particular a multi-controlled X can target the middle wire.
  const parts=wires.slice(0,-1).map((i,j)=>control(i,type==='openGate'||type[j]==='o'));
  const target=wires.at(-1);
  parts.push(type.endsWith('X')||type==='CXi'?symbol('plus',target,13.5):box(target));
  return parts;
}
function equation(id,row,variant='full',emphasizeFrom=Infinity,directed=false){
  const [code,name,n,left,right]=row;
  const a=layout(left,id,n), b=layout(right,id,n);
  const gap=variant==='hero'?78:64;
  const width=a.width+b.width+gap+10;
  const h=Math.max(Math.max(1,n)*54+18+(a.loops.size||b.loops.size?26:0),a.graph?.height||0,b.graph?.height||0), mid=h/2;
  const Y=i=>36+54*i;
  const line=(x,y,r,s)=>'<path d="M'+x+' '+y+' L'+r+' '+s+'"/>';
  const text=(x,y,str,size)=>'<text x="'+x+'" y="'+(y+size*.355)+'" fill="'+INK+'" stroke="none" font-size="'+size+'">'+labelSVG(str)+'</text>';
  const circle=(x,y,r,fill='none')=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'"'+(fill===INK?' stroke="none"':'')+'/>';
  function draw(side,start){
    if(side.graph)return '<g transform="translate('+start+' '+(mid-side.graph.height/2)+')">'+side.graph.body+'</g>';
    let out=side.factor?text(start+side.pad/2,mid,side.factor,18):'';
    const end=start+side.width;
    start+=side.pad;
    const from=Array(n).fill(start);
    let p=start+12;
    for(const [index,c] of side.cols.entries()){
      const x=p+c.w/2;
      for(const g of c.items){
        const {type,label,lo,hi,times}=g;
        let glyph='',last=null;
        for(const part of gateSymbols(g).sort((a,b)=>a.lo-b.lo)){
          const {kind,dx,dy}=part, top=Y(part.lo),bottom=Y(part.hi);
          for(let i=part.lo;i<=part.hi;i++){
            if(side.hidden.has(i))continue;
            // Swaps cross only the two named wires, not intermediate ports.
            if(kind==='swap'&&i!==lo&&i!==hi)continue;
            const starts=type==='state'||(type==='divide'&&i!==g.wires[0]);
            const ends=type==='effect'||(type==='merge'&&i!==g.wires[0]);
            if(!starts&&from[i]!==null)out+=line(from[i],Y(i),x-dx,Y(i));
            from[i]=ends?null:x+dx;
          }
          if(last!==null)glyph+=line(x,last,x,top-dy);
          last=bottom+dy;
          if(kind==='swap'){
            glyph+=line(x-dx,top,x+dx,bottom)+line(x-dx,bottom,x+dx,top);
          }else if(kind==='dot'){
            glyph+=circle(x,top,5.1,INK);
          }else if(kind==='open'){
            glyph+=circle(x,top,dx);
          }else if(kind==='plus'){
            glyph+=circle(x,top,dx)+line(x-dx,top,x+dx,top)+line(x,top-dy,x,top+dy);
          }else{
            const radius=kind==='parity'?0:['state','effect','divide','merge'].includes(type)?14:7;
            glyph+='<rect x="'+(x-dx)+'" y="'+(top-dy)+'" width="'+(2*dx)+'" height="'+(bottom-top+2*dy)+'" rx="'+radius+'" fill="none"/>';
            if(kind==='box')glyph+=text(x,(top+bottom)/2,label,label.length===1?18.75:17);
          }
        }
        const exp=({CZg:'g',CZp:'p',CXi:'−1'})[type]||((type==='P'||type.startsWith('CZ')||type==='CX')&&times>1?times:'');
        if(exp)glyph+=text(x+10,Y(lo)-16,exp,14);
        out+=side===a&&index>=emphasizeFrom?'<g stroke-width="2.8">'+glyph+'</g>':glyph;
      }
      p+=c.w;
    }
    for(let i=0;i<n;i++){
      if(side.hidden.has(i))continue;
      if(from[i]!==null)out+=line(from[i],Y(i),end,Y(i));
      if(side.loops.has(i)){
        const y=Y(i);
        out+='<path d="M'+end+' '+y+' v19 q0 10 -10 10 H'+(start+10)+' q-10 0 -10 -10 V'+y+'"/>';
      }
    }
    return out;
  }
  const eq=a.width+5+gap/2;
  const relation=directed
    ?line(eq-12,mid,eq+12,mid)+line(eq+5,mid-6,eq+12,mid)+line(eq+5,mid+6,eq+12,mid)
    :line(eq-9,mid-3.6,eq+9,mid-3.6)+line(eq-9,mid+3.6,eq+9,mid+3.6);
  const title=esc(code?(SETS.find(s=>s.id===id)?.name||id)+' · '+code+' · '+name:name);
  const cls=variant==='exercise'?' class="zg-equation"':'';
  return '<svg xmlns="'+XML+'"'+cls+' viewBox="0 0 '+width+' '+h+'" width="'+width+'" height="'+h+'" role="img" aria-label="'+title+'"><title>'+title+'</title>'+
    '<g fill="none" stroke="'+INK+'" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" font-family="DM Sans, Helvetica Neue, Arial, sans-serif" font-weight="400" text-anchor="middle">'+
    draw(a,5)+relation+draw(b,a.width+gap+5)+'</g></svg>';
}
