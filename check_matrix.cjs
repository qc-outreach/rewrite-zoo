'use strict';
// A transcription check, not a proof of completeness. Read the actual strings
// rendered by the site and compare complex columns, retaining global phase.
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const {rows}=vm.runInNewContext(fs.readFileSync(__dirname+'/matrix-data.js','utf8')+';matrixLibrary',{PAPERS:{}});
const range=n=>Array.from({length:n},(_,i)=>i);
const mul=([x,y],a,b=0)=>[a*x-b*y,b*x+a*y];
const phase=(x,t)=>mul(x,Math.cos(t),Math.sin(t));
const add=([x,y],[a,b],s=1)=>[x+s*a,y+s*b];
const swap=(v,a,b)=>{[v[a],v[b]]=[v[b],v[a]]};
function had(v,a,b,gauss=false){
  const scale=z=>gauss?mul(z,.5,-.5):mul(z,Math.SQRT1_2);
  [v[a],v[b]]=[scale(add(v[a],v[b])),scale(add(v[a],v[b],-1))];
}
const rep={'²':2,'³':3,'⁴':4,'⁵':5,'⁶':6,'⁸':8,'ʳ':5,'ᵈ':3};
function word(s){
  const tokens=s.match(/[XHDKiωstP]\[[^\]]+\]|[IJzt()²³⁴⁵⁶⁸ʳᵈ]/gu);
  assert.equal(tokens.join(''),s.replaceAll(' ',''));
  let p=0;
  function parse(){
    const out=[];
    while(p<tokens.length){
      const token=tokens[p++];
      if(token===')')break;
      const group=token==='('?parse():[token],exp=rep[tokens[p]];
      if(exp)p++;
      for(let j=0;j<(exp||1);j++)out.push(...group);
    }
    return out;
  }
  return parse().reverse();
}
function apply(v,token){
  const [a,b,c,d]=token.slice(2,-1).split(',').map(Number);
  switch(token[0]){
    case 'I':return;
    case 'X':return swap(v,a,b);
    case 'H':return had(v,a,b);
    case 'K':
      if(c===undefined)return had(v,a,b,true);
      had(v,a,b);had(v,c,d);had(v,a,c);had(v,b,d);return;
    case 'J':for(let i=0;i<v.length;i+=2)had(v,i,i+1);return;
    case 'P':v[a]=phase(v[a],2*Math.PI/5);return;
    case 'D':v[a]=mul(v[a],-1);return;
    case 'i':v[a]=phase(v[a],Math.PI/2);return;
    case 'ω':v[a]=phase(v[a],Math.PI/4);return;
    case 's':return swap(v,a,a+1);
    case 'z':v[0]=phase(v[0],2*Math.PI/3);return;
    case 't':
      if(token==='t'){v[0]=phase(v[0],2*Math.PI/5);return}
      [v[0],v[1]]=[phase(v[1],-a*Math.PI/3),phase(v[0],a*Math.PI/3)];return;
    default:assert.fail(token);
  }
}
let instances=0,columns=0,maxError=0;
function compare(formula,n,label){
  const sides=formula.split(' = ').map(word);
  assert.equal(sides.length,2);
  for(const col of range(n)){
    const [u,v]=sides.map(w=>{
      const state=range(n).map(i=>[Number(col===i),0]);
      for(const token of w)apply(state,token);
      return state;
    });
    for(const i of range(n)){
      const err=Math.hypot(...add(u[i],v[i],-1));
      assert(err<1e-12,label+' column '+col+' error '+err+': '+formula);
      maxError=Math.max(maxError,err);
    }
    columns++;
  }
  instances++;
}
// Expand the marker permutation in Clément Fig. 8 (35).
function transport(indices){
  let list=[0,1,3,2,4],left='',right='';
  for(let k=3;k>=0;k--){
    const i=list[k],u=indices[k],m=list[4];
    if(i===u)continue;
    list=list.map(x=>x===i?u:x===u?i:x);
    left='D['+list[4]+'] X['+u+','+i+'] '+left;
    right+=' D['+m+'] X['+u+','+i+']';
  }
  return [left,right];
}
for(const {id,only,rules} of rows){
  // The infinite SO(n) amalgam and encoded Gray words need independent
  // semantics. This parser checks the concrete block relations only.
  if(id==='mlrot')continue;
  const n=only||(id==='mlgrey'?4:8);
  for(const [tag,s,condition=''] of rules){
    if(id==='mlpairs'&&['36','37'].includes(tag))continue;
    const label=id+' '+tag;
    let formula=s.replaceAll('R','K[e,f,g,h] K[a,b,c,d] X[a,e] K[a,b,c,d] K[e,f,g,h]');
    let vars={a:0,b:1,c:2,d:3,e:4,f:5,g:6,h:7,j:0,k:1,'ℓ':2,t:3};
    if(/[abcd]′/u.test(formula)){
      const x=formula.match(/([abcd])′/u)[1];
      vars[x+'′']=vars[x]+1;
      for(const y of 'abcd')if(y>x)vars[y]++;
    }
    if(id==='mlscaled'){
      if(tag==='7d'){
        const odd=condition.endsWith('odd');
        assert(odd||condition.endsWith('even'));
        for(let dim=2;dim<=10;dim+=2)for(let a=odd?1:2;a<dim;a+=2)
          compare(s.replaceAll('a−1',a-2).replaceAll('a+1',a).replaceAll('a+2',a+1).replaceAll('a',a-1),dim,label);
        continue;
      }
      formula=s.replace(/[1-4]/g,x=>x-1);
    }
    if(id==='mlpairs'){
      if(['25','26'].includes(tag))vars.c=3;
      if(tag==='32')vars.b=3;
      if(tag==='38')vars.a=5;
      if(tag==='42')Object.assign(vars,{c:1,d:2,e:3,f:4});
      if(tag==='35'){
        const indices=[4,3,7,0];
        [vars.a,vars.b,vars.c,vars.d]=indices;
        const [left,right]=transport(indices);
        formula=formula.replace('Σ[a,b,c,d]',left).replace('Σ′[a,b,c,d]',right);
      }
    }
    // Monomial examples use r=5, and (d,e)=(3,2) for the restricted group.
    if(id==='mlmono')Object.assign(vars,{j:2,k:5});
    if(id==='mlwreath'){
      Object.assign(vars,{j:0,k:3});
      formula=formula.replace('σⱼ(a)','1').replaceAll('D[','P[');
    }
    if(id==='mlcomplex')Object.assign(vars,{i:3,j:4,k:5,'ℓ':7});
    formula=formula.replace(/\[([^\]]+)\]/gu,(_,args,pos)=>'['+args.split(',').map(arg=>{
      const [,x,op,y]=arg.match(/^([a-zℓ0-9]′?)(?:([+−])([12e]))?$/u);
      const value=(vars[x]??Number(x))+(op?(op==='+'?1:-1)*(y==='e'?2:Number(y)):0);
      if(id==='mlcomplex'&&formula[pos-1]==='s')return value-2;
      return id==='mlmono'?value-1:value;
    }).join(',')+']');
    compare(formula,n,label);
  }
}
console.log('Matrix relations: '+instances+' instances, '+columns+' basis columns, max error '+maxError+'.');
