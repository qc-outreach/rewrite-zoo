// SVG circuit notation. Each column holds disjoint operations with time running left to right.
const INK = '#192e50';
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
  if(token==='sign')return '(−1)⁽ᵖ⁻¹⁾ᐟ²';
  if(token==='np')return '(−ω)²ᵖ';
  if(!/^[wmn]\d*$/.test(token))return '';
  return ({w:omega,m:token.length>1?'(−1)':'−1',n:'(−ω)'})[token[0]]+power(token.slice(1));
}
function layout(word,id,n){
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
    const kind=token==='>D@01'?'divide':token==='<M@01'?'merge':literal&&({':':'openGate','&':'block','>':'state','<':'effect','_':'skip'}[literal[0][0]]||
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
    if(type==='effect'&&!['Tr','drop','discard'].includes(label))label='⟨'+label+'|';
    if(type==='state')label='|'+label+'⟩';
    const w=type==='W'?54:Math.max(43,25+label.length*10);
    let c=cols.at(-1);
    if(!c||c.items.some(a=>lo<=a.hi&&hi>=a.lo)){
      c={w:0,items:[]}; cols.push(c);
    }
    c.w=Math.max(c.w,w);
    c.items.push({type,wires,lo,hi,label,times});
  }
  if(!n&&!factors.length)factors.push('1');
  const factor=factors.join(' · '), pad=factor?factor.length*11+16:0;
  return {cols,factor,pad,hidden,loops,width:pad+(n>hidden.size?Math.max(68,cols.reduce((a,c)=>a+c.w,0)+22):0)};
}
function equation(id,row,variant='full'){
  const [code,name,n,left,right]=row;
  const a=layout(left,id,n), b=layout(right,id,n);
  const gap=variant==='hero'?78:52;
  const width=a.width+b.width+gap+10;
  const h=Math.max(1,n)*48+20+(a.loops.size||b.loops.size?26:0), mid=h/2;
  const Y=i=>34+48*i;
  const line=(x,y,r,s,style='')=>'<path d="M'+x+' '+y+' L'+r+' '+s+'" '+style+'/>';
  const text=(x,y,str,size=18,attr='')=>'<text x="'+x+'" y="'+(y+size*.34)+'" fill="'+INK+'" stroke="none" font-size="'+size+'" '+attr+'>'+esc(str)+'</text>';
  const circle=(x,y,r,fill)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'"/>';
  function gate(g,x){
    let {type,wires,lo,hi,label,times}=g;
    const target=Y(wires.at(-1));
    let out='';
    if(type==='W'){
      
      out+=line(x-16,Y(lo),x+16,Y(hi))+line(x-16,Y(hi),x+16,Y(lo));
      return out;
    }
    if(label==='f⊗I'){
      out+=line(x,Y(lo),x,Y(lo+1))+circle(x,Y(lo),4.6,INK);
      return out+'<rect x="'+(x-22)+'" y="'+(Y(lo+1)-13)+'" width="44" height="74" rx="5" fill="#dfebfe"/>'+text(x,Y(lo+1)+24,label,17);
    }
    if(['state','effect','block','divide','merge'].includes(type)){
      const w=Math.max(32,label.length*10+12), y=Y(lo)-16, h=Y(hi)-Y(lo)+32;
      const fill=type==='block'?'#dceafa':type==='state'?'#e1f3eb':'#fae8db';
      return '<rect x="'+(x-w/2)+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+(type==='block'?4:12)+'" fill="'+fill+'"/>'+text(x,y+h/2,label,17);
    }
    if(type==='splitter'){
      const w=label.length*10+12;
      return '<rect x="'+(x-w/2)+'" y="'+(Y(lo)-13)+'" width="'+w+'" height="'+(Y(hi)-Y(lo)+26)+'" rx="5" fill="#c6e7ff"/>'+text(x,(Y(hi)+Y(lo))/2,label,17);
    }
    if(wires.length>1)out+=line(x,Y(lo),x,Y(hi));
    if(type==='P'){
      for(const i of wires)out+='<rect x="'+(x-6)+'" y="'+(Y(i)-6)+'" width="12" height="12" fill="'+(wires.length===2?'#92b4ff':'#b8a7f6')+'"/>';
    }else if(type.startsWith('CZ')){
      for(const i of wires)out+=circle(x,Y(i),4.6,INK);
    }else{
      wires.slice(0,-1).forEach((i,j)=>{out+=circle(x,Y(i),4.6,type==='openGate'||type[j]==='o'?'white':INK)});
      if(type.endsWith('X')||type==='CXi'){
        out+=circle(x,target,12.5,'#d5e7ff')+line(x-12,target,x+12,target)+line(x,target-12,x,target+12);
      }else{
        const fill=({H:'#b9d1ff',S:'#d8caff',T:'#ffc4ac',Z:'#f8c7e0',M:'#bee5fa',K:'#ffd797'})[label[0]]||'#dfebfe';
        const w=Math.max(32,label.length*10+12);
        out+='<rect x="'+(x-w/2)+'" y="'+(target-16)+'" width="'+w+'" height="32" rx="4" fill="'+fill+'"/>';
        out+=text(x,target,label,17);
      }
    }
    const exp=({CZg:'g',CZp:'p',CXi:'−1'})[type]||((type==='P'||type.startsWith('CZ')||type==='CX')&&times>1?times:'');
    if(exp)out+=text(x+10,Y(lo)-15,exp,14);
    return out;
  }
  function draw(side,start){
    let out=side.factor?text(start+side.pad/2,mid,side.factor,19,'font-family="Georgia, serif"'):'';
    start+=side.pad;
    for(let i=0;i<n;i++){
      if(side.hidden.has(i))continue;
      const ports=side.cols.flatMap(c=>c.items.filter(g=>g.wires.includes(i)));
      const starts=g=>g?.type==='state'||(g?.type==='divide'&&i===g.hi);
      const ends=g=>g?.type==='effect'||(g?.type==='merge'&&i===g.hi);
      let from=starts(ports[0])?null:start, pos=start+11;
      for(const col of side.cols){
        const x=pos+col.w/2;
        const op=col.items.find(g=>g.wires.includes(i));
        if(starts(op))from=x;
        else if(ends(op)){
          if(from!==null)out+=line(from,Y(i),x,Y(i));
          from=null;
        }else if(op?.type==='W'){
          out+=line(from,Y(i),x-16,Y(i));
          from=x+16;
        }
        pos+=col.w;
      }
      const end=start+side.width-side.pad;
      if(from!==null)out+=line(from,Y(i),end,Y(i));
      if(side.loops.has(i)){
        const y=Y(i);
        out+='<path d="M'+end+' '+y+' v19 q0 10 -10 10 H'+(start+10)+' q-10 0 -10 -10 V'+y+'"/>';
      }
    }
    let p=start+11;
    for(const c of side.cols){
      for(const g of c.items)out+=gate(g,p+c.w/2);
      p+=c.w;
    }
    return out;
  }
  const eq=a.width+5+gap/2;
  const title=esc((SETS.find(s=>s.id===id)?.name||id)+' · '+code+' · '+name);
  return '<svg xmlns="'+XML+'" viewBox="0 0 '+width+' '+h+'" width="'+width+'" height="'+h+'" role="img" aria-label="'+title+'"><title>'+title+'</title>'+
    '<g fill="none" stroke="'+INK+'" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" font-family="Arial, sans-serif" font-weight="600" text-anchor="middle">'+
    draw(a,5)+line(eq-9,mid-4,eq+9,mid-4)+line(eq-9,mid+4,eq+9,mid+4)+draw(b,a.width+gap+5)+'</g></svg>';
}
