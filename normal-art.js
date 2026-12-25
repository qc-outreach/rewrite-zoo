'use strict';
// A template describes circuit time, not matrix multiplication. One-based rails
// run from the top. A bare box covers the register, @ selects rails, | tensors
// operations in one column. Optional and repeated subcircuits have labelled spans.
function normalCircuit({rails,word,name,legend,feedForward},large=false){
  const pitch=35, cap=word.includes('[')?30:0, Y=i=>cap+19+(i-1)*pitch;
  const h=Y(rails)+19, ops=[], spans=[], labels=[], start=Array(rails+1).fill(0),end=[];
  const all=Array.from({length:rails},(_,i)=>i+1).join('');
  const [circuit,scalar]=word.split(' #');
  const columns=circuit.split(' '), compact=columns.length>=8||Boolean(scalar), gap=compact?9:17;
  const glyphs={'●':'control','○':'zero control','⊕':'X target','■':'selection register'};
  const line=(x,y,r,s)=>`<path d="M${x} ${y}L${r} ${s}"/>`;
  const box=(x,y,w,h,rx=3)=>`<rect x="${x-w/2}" y="${y-h/2}" width="${w}" height="${h}" rx="${rx}"/>`;
  // Position indices explicitly, including letters missing from some fonts.
  const sub='₀₁₂₃₄₅₆₇₈₉ₖₘₙₕₓₚₐᵦᵧ', sup='⁰¹²³⁴⁵⁶⁷⁸⁹ᵃᵇᶜᵈᵉᵏᵐʳˢᵗᵛᴿᴸ⁻';
  const typeset=str=>esc(str).replace(/[₀-₉ₖₘₙₕₓₚₐᵦᵧ]+|[⁰¹²³⁴⁵⁶⁷⁸⁹ᵃᵇᶜᵈᵉᵏᵐʳˢᵗᵛᴿᴸ⁻]+/gu,run=>{
    const low=sub.includes(run[0]), alphabet=low?sub:sup, chars=low?'0123456789kmnhxpaβy':'0123456789abcdekmrstvRL−';
    const letters=Array.from(run,c=>chars[alphabet.indexOf(c)]).join('');
    return '<tspan font-size="11.5" baseline-shift="'+(low?'-3.5':'5')+'">'+letters+'</tspan>';
  });
  const label=(x,y,str)=>`<text x="${x}" y="${y+5.25}">${typeset(str)}</text>`;
  let cursor=9,group,record;
  for(const [index,column] of columns.entries()){
    if(column.startsWith('[')){
      group={x:cursor+3,label:column==='[repeat'?'0 or more':column.slice(1)};
      labels.push('Begin '+group.label);
      cursor+=5;
      continue;
    }
    if(column===']'){
      const l=group.x,r=cursor+2;
      spans.push(`<path d="M${l} 27v-5H${r}v5"/>`+label((l+r)/2,9,group.label));
      labels.push('End '+group.label);
      cursor+=5;group=null;
      continue;
    }
    const link=column.startsWith('!');
    const parts=column.slice(link?1:0).split('|').map(str=>{
      const [tag,indices=all]=str.split('@'), wires=Array.from(indices,Number);
      const prep=tag.startsWith('>'),effect=tag.startsWith('<');
      const text=prep||effect?tag.slice(1):tag;
      const w=glyphs[text]||text==='…'?24:Math.max(compact?24:30,Math.ceil(text.length*9.5+14));
      return {text,w,wires,prep,effect};
    });
    let width=Math.max(...parts.map(p=>p.w));
    if(group&&columns[index+1]===']')width=Math.max(width,group.x+group.label.length*7+6-cursor);
    const x=cursor+(width+gap)/2;
    if(link){
      const ids=parts.flatMap(p=>p.wires);
      ops.push(line(x,Y(Math.min(...ids)),x,Y(Math.max(...ids))));
    }
    const names=[];
    for(const {text,w,wires,prep,effect} of parts){
      const y1=Y(wires[0]),y2=Y(wires.at(-1)),y=(y1+y2)/2;
      if(prep)wires.forEach(i=>start[i]=x);
      if(effect)wires.forEach(i=>end[i]=x);
      // A measured quantum wire ends at the box. Only its classical result
      // continues to the conditional Pauli, shown with a double line.
      if(feedForward?.from===text)record={x:x+w/2,y};
      if(record&&feedForward.to===text){
        for(const offset of [-2,2])
          ops.push('<path class="nf-classical" fill="none" d="M'+record.x+' '+(record.y+offset)+'H'+(x-offset)+'V'+(y1-13)+'"/>');
        labels.push('classical outcome controls the next gate');
      }
      names.push((prep?'prepare ':effect?'effect ':'')+(glyphs[text]||text)+(wires.length<rails?' on '+wires.join(', '):''));
      if(text==='●'||text==='○')ops.push(`<circle cx="${x}" cy="${y}" r="4.3" ${text==='●'?'class="nf-dot"':''}/>`);
      else if(text==='■')ops.push(box(x,y,9,9,0));
      else if(text==='⊕')ops.push(`<circle cx="${x}" cy="${y}" r="10.5"/>`+line(x-10,y,x+10,y)+line(x,y-10,x,y+10));
      else if(text==='…')wires.forEach(i=>ops.push(`<rect class="nf-gap" x="${x-12}" y="${Y(i)-10}" width="24" height="20"/>`+label(x,Y(i)-4,text)));
      else ops.push(box(x,y,w,y2-y1+26)+label(x,y,text));
    }
    labels.push(names.join(link?' connected to ':' parallel to '));
    cursor+=width+gap;
  }
  const railEnd=Math.ceil(cursor+9),w=railEnd+(scalar?scalar.length*10+24:0);
  const wires=Array.from(all,i=>line(start[i],Y(i),end[i]??railEnd,Y(i))).join('');
  if(scalar){
    ops.push(label((railEnd+w)/2,h/2,'· '+scalar));
    labels.push('global scalar '+scalar);
  }
  const alt=esc(name+'. '+labels.join(', then ')+'. '+legend);
  return `<svg class="nf-circuit" role="img" aria-label="${alt}" width="${large?w*2:w}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg"><g class="nf-rails">${wires}</g>${ops.join('')}<g class="nf-spans">${spans.join('')}</g></svg>`;
}
