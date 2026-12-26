const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const ops=new Map();
const ctx=vm.createContext({console,URLSearchParams,ops});
for(const [,file] of fs.readFileSync("index.html",'utf8').matchAll(/<script defer src="(.+?)\?/g)){
 if(file==='rules-supplement.js')break;
 if(file==='rules-zw.js')continue;
 vm.runInContext(fs.readFileSync(file,'utf8'),ctx,{filename:file});
}
vm.runInContext(fs.readFileSync('rules-zw.js','utf8').replace('build({input,out,split,merge,box,number,counit});','ops.set("#graph/zw-infty-"+key,build);'),ctx);
const {t,schemeSpec}=vm.runInContext('({t:theoryById("cvzwlifting"),schemeSpec})',ctx);
const fact=k=>k<=1?1:k*fact(k-1),mergeWeight=(x,y)=>Math.sqrt(fact(x+y)/(fact(x)*fact(y)));
function inputs(side){
 const coords=[];
 const noop=()=>[];ops.get(side)({out:noop,input:y=>{coords.push(y);return 1},split:noop,merge:noop,box:noop,number:noop,counit:noop});
 return coords.sort((a,b)=>a-b);
}
function run(side,basis,n) {
 const ins=inputs(side),outs={};let states=[{ports:[...basis],coeff:1}],next=basis.length;
 const input=y=>ins.indexOf(y);
 const out=(p,y)=>outs[y]=p;
 function gate(ins,count,resolve){
   const ps=Array.from({length:count},()=>next++);
   states=states.flatMap(({ports,coeff})=>resolve(...ins.map(i=>ports[i])).map(([c,...v])=>{assert.equal(v.length,count);return {ports:[...ports,...v],coeff:c*coeff}})).filter(s=>s.coeff!==0);
   return count===1?ps[0]:ps;
 }
 const split=(k,x,y,p)=>gate([p],2,v=>{
   if(k==='Z')return [[1,v,v]];
   if(k==='W')return v?[[1,v,0],[1,0,v]]:[[1,0,0]];
   assert.equal(k,'B');return Array.from({length:v+1},(_,m)=>[mergeWeight(m,v-m),m,v-m]);
 });
 const merge=(k,x,y,p,q)=>gate([p,q],1,(x,y)=>{
   if(k==='Z')return x===y?[[1,x]]:[];
   if(k==='W')return x*y===0?[[1,x+y]]:[];
   assert.equal(k,'B');return [[mergeWeight(x,y),x+y]];
 });
 function number(x,y,m,p){
   const j=m==='n'?n:+m;
   return p===undefined?gate([],1,()=>[[1,j]]):gate([p],0,u=>u===j?[[1]]:[]);
 }
 function counit(x,y,p){gate([p],0,k=>[[1]])}
 function box(x,y,label,p,outputs=1){
   if(label==='eₙ')return gate([],1,()=>[[1,0],[1,n]]);
   return gate(Array.isArray(p)?p:[p],outputs,(k,l=k)=>{
     if(k!==l)return [];
     const a=2*k+1,b=1-k*3;
     const c={a,b,ab:a*b,'a+b':k?a+b:1,'√(N!)':Math.sqrt(fact(k)),'1/√(N!)':1/Math.sqrt(fact(k))}[label];
     assert(Number.isFinite(c));
     return [[c,...Array(outputs).fill(k)]];
   });
 }
 ops.get(side)({input,out,split,merge,box,number,counit});
 const res={};
 for (const {ports,coeff} of states){
   const key=Object.keys(outs).map(y=>ports[outs[y]]).join(',');
   res[key]=(res[key]||0)+coeff;
 }
 return res;
}
const product=(k,base=6)=>k?product(k-1).flatMap(a=>Array.from({length:base},(_,i)=>[...a,i])):[[]];
let count=0;
for(const row of t.rules.slice(3)){
 const {a,b}=schemeSpec(row);
 const w=inputs(a).length;
 assert.equal(w,inputs(b).length);
 const testN=row[0].startsWith('W1')||row[0].startsWith('Bsj')?[1,2,3,4,5]:row[0].startsWith('K0')?[0,1,2,3,4,5]:[1];
 let done=0;
 for(const n of testN)for(const bits of product(w)){
   const lhs=run(a,bits,n),rhs=run(b,bits,n);
   for(const o of new Set([...Object.keys(lhs),...Object.keys(rhs)]))assert(Math.abs((lhs[o]||0)-(rhs[o]||0))<1e-8,JSON.stringify({name:row[0],n,bits,lhs,rhs}));
   done++;count++;
 }
 console.log(row[0],done);
}
console.log("Passed",count);
