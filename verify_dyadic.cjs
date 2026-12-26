const assert = require("node:assert/strict"), fs = require("node:fs"), vm = require("node:vm");
const input = fs.readFileSync("rules-dyadic.js","utf8");
const {dyadicAdd, equation, layout} = vm.runInNewContext('const SETS=[];'+fs.readFileSync('circuits.js','utf8')+input+';({dyadicAdd,equation,layout})');
function action(circuit,width,bitstring,k) {
  const b = Array.from({length:width},(_,i)=>((bitstring >> i)&1)); let phase = 0, m = 1<<k;
  for (const token of circuit.split(' ').filter(Boolean)) {
    if(token==='#ζ')phase++;
    else if(token==='#ζᵐ')phase+=m;
    else if(token==='Rₖᵐ@0')phase+=m*b[0];
    else if(token==='Rₖ@0')phase+=b[0];
    else if(token==='W01')[b[0],b[1]]=[b[1],b[0]];
    else if(token.startsWith('>'))b[+token.at(-1)]=+token[1];
    else if(token.startsWith('<drop'))b[+token.at(-1)]=0;
    else if(token.startsWith('R₂³@'))phase+=3*b[+token.at(-1)];
    else if(token.startsWith('P'))phase+=[...token.slice(1)].reduce((acc,i)=>acc^b[+i],0);
    else if(/^[Co]*X[0-9]+$/.test(token)){
       const [p,d]=token.split('X');assert.equal(p.length,d.length-1);
       if([...p].every((c,j)=>b[+d[j]]===+(c==='C'))) b[+d.at(-1)]^=1;
    } else throw Error(token);
  }
  return [b.join(""), phase%m];
}
let trials=0,svgCount=0;
for(const s of dyadicAdd){
  for(const row of s.rules){
    const [label,name,w,a,b,note,page]=row;
    const svg=equation(s.name,row);svgCount++;
    assert(!/NaN|undefined|Infinity|\[object Object\]/.test(svg));
    for (const word of [a,b]) for (const c of layout(word,s.id,w).cols)for (const g of c.items)assert(g.lo>=0&&g.hi<w);
    if(label==='Fᵣ'){ assert.equal((svg.match(/>3<\/text>/g)||[]).length,3); }
    for (let k=2;k<=(label==='Fᵣ'||s.id.startsWith('feng')?2:12);k++)for(let x=0;x<(1<<w);x++){
       assert.deepEqual(action(a,w,x,k),action(b,w,x,k),s.id+' '+label+' '+x);trials++;
    }
  }
}
let parityTrials=0;
for(let k=2;k<=9;k++)for(let r=2;r<=k+1;r++){
 const m=1<<k,d=1<<(k-r+1),q=m-d,all=(1<<r)-1;
 for(let x=0;x<=all;x++){
   const parity=(bits)=>bits.toString(2).replaceAll("0","").length%2;
   let rhs=0; for(let subset=1;subset<all;subset++)rhs+=q*parity(x&subset);
   assert.equal(d*parity(x),rhs%m);parityTrials++;
 }
}
console.log({svgCount,trials,parityTrials});
