'use strict';
// Evaluate the displayed equations on every basis input, independently of
// the SVG renderer. This checks local equations, not completeness claims.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const code=['boolean-art.js','rules-foundations.js'].map(x=>fs.readFileSync(x,'utf8')).join('\n');
const sets=vm.runInNewContext(code+'\nfoundationsAdd');

function matrix(word,n){
  const ops=word.split(' ').filter(Boolean).map(token=>{
    if(token==='#√2'||token==='#I₀')return {name:token,at:[]};
    const [,name,indices]=token.match(/^(.+?)@?(\d+)$/);
    const at=[...indices].map(Number);
    assert(at.every(i=>i<n)&&new Set(at).size===at.length,token);
    return {name,at};
  });
  const input=Array.from({length:n},(_,i)=>{
    const g=ops.find(g=>g.at.includes(i));
    return !g||(!['_','>0','>1'].includes(g.name)&&!(g.name==='>+copy'&&g.at[1]===i));
  });
  // Each branch carries an integer weight times a shared power of √2.
  // Normalise nonzero amplitudes to c or c√2, with dyadic c.
  const exp=ops.reduce((p,g)=>p+Number(g.name==='#√2')-Number(g.name==='H'),0);
  const arity=input.filter(Boolean).length;
  return Array.from({length:2**arity},(_,x)=>{
    let slot=arity;
    let states=[[input.map(active=>active?(x>>--slot)&1:null),1]];
    for(const {name,at} of ops){
      if(['#√2','#I₀','_'].includes(name))continue;
      const [i,j]=at;
      states=states.flatMap(([b,w])=>{
        if(name==='>0'||name==='>1'){
          assert.equal(b[i],null);
          b[i]=Number(name[1]);
        }else if(name==='>+copy'){
          assert.notEqual(b[i],null);
          assert.equal(b[j],null);
          b[j]=b[i];
        }else{
          assert(at.every(k=>b[k]!==null),word);
          if(name==='H'){
            const hi=b.slice();
            hi[i]=1;
            const sign=b[i]?-1:1;
            b[i]=0;
            return [[b,w],[hi,w*sign]];
          }
          if(name==='W')[b[i],b[j]]=[b[j],b[i]];
          else if(name==='&κ')[b[i],b[j]]=[b[i]^b[j],b[i]];
          else if(name==='<−XOR'||name==='<−AND'){
            b[i]=name==='<−XOR'?b[i]^b[j]:b[i]&b[j];
            b[j]=null;
          }else if(['<drop','<0','<1'].includes(name)){
            if(name!=='<drop'&&b[i]!==Number(name[1]))return [];
            b[i]=null;
          }else if(['X','CX','CCX'].includes(name)){
            if(at.slice(0,-1).every(k=>b[k]))b[at.at(-1)]^=1;
          }else assert.fail(name);
        }
        return [[b,w]];
      });
    }
    const amplitudes=new Map();
    for(const [b,w] of states){
      const out=b.filter(v=>v!==null).join('');
      amplitudes.set(out,(amplitudes.get(out)||0)+w);
    }
    return [...amplitudes].filter(([,w])=>w).sort().map(([out,w])=>[out,w*2**Math.floor(exp/2),exp&1]);
  });
}
let count=0,cases=0;
const sizes={comfort:16,iwamaDAC:6,lafont:6,lafontLinear:9,lafontAffine:9,lafontCopy:17,
  lafontBoolean:29,lafontSurj:8,lafontInj:8};
assert.deepEqual(Array.from(sets,s=>s.id).sort(),Object.keys(sizes).sort());
for(const {id,rules} of sets){
  assert.equal(rules.length,sizes[id],id);
  for(const [label,,n,a,b] of rules){
    const lhs=matrix(a,n);
    assert.deepEqual(lhs,matrix(b,n),id+' '+label);
    count++;cases+=lhs.length;
  }
}
console.log(count,'equations agree on all',cases,'basis cases, including scalar factors.');
