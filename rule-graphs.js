'use strict';
// ZX diagrams and syntax trees do not have a fixed number of circuit wires.
// Keep the original SVG wrapper, titles and downloads, with their own layout.
const ruleGraphs=new Map();
function graphWord(key,width,height,nodes,edges,extra=''){
  const word='#graph/'+key;
  if(ruleGraphs.has(word))throw Error('Repeated graph '+key);
  const pts=nodes.map(([x,y,label='',kind='circle'])=>{
    const rx=label?Math.max(15,9+[...label].length*4.8):0;
    const ry=label?16:0;
    return {x,y,label,kind,rx,ry};
  });
  const point=(a,b)=>{
    const dx=b.x-a.x,dy=b.y-a.y;
    const scale=!a.rx?0:1/(a.kind==='box'?Math.max(Math.abs(dx/a.rx),Math.abs(dy/a.ry)):Math.hypot(dx/a.rx,dy/a.ry));
    return (a.x+scale*dx).toFixed(2)+' '+(a.y+scale*dy).toFixed(2);
  };
  let body=extra;
  for(const [i,j] of edges){
    const a=pts[i],b=pts[j];
    body+='<path d="M'+point(a,b)+' L'+point(b,a)+'"/>';
  }
  for(const {x,y,label,rx,ry,kind} of pts){
    if(!label)continue;
    if(kind==='box')body+='<rect x="'+(x-rx)+'" y="'+(y-ry)+'" width="'+(rx*2)+'" height="'+(ry*2)+'" rx="6" fill="none"/>';
    else if(kind!=='text')body+='<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'"/>';
    body+='<text x="'+x+'" y="'+(y+5.3)+'" font-size="15" stroke="none" fill="'+INK+'">'+esc(label)+'</text>';
  }
  ruleGraphs.set(word,{width,height,body});
  return word;
}
function termWord(key,term){
  const nodes=[],edges=[];
  let cursor=0,bottom=0;
  function branch(t,level){
    const [label,...args]=Array.isArray(t)?t:[t];
    const y=25+level*57;
    const children=args.map(c=>branch(c,level+1));
    const w=Math.max(56,36+10*[...label].length);
    const x=children.length?(nodes[children[0]][0]+nodes[children.at(-1)][0])/2:cursor+w/2;
    if(!children.length)cursor+=w;
    const i=nodes.push([x,y,label,children.length?'box':'text'])-1;
    for(const j of children)edges.push([i,j]);
    bottom=Math.max(bottom,y+23);
    return i;
  }
  branch(term,0);
  return graphWord(key,cursor+24,bottom,nodes.map(([x,...rest])=>[x+12,...rest]),edges);
}
