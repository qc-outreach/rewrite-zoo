'use strict';
// Append so that published #theory/id/number links keep their original meaning.
// A schema can be used in several presentations with different side conditions.
// Keep both its drawing and its source local to the new row.
const ruleInventories=new Map();
const ruleSources=new WeakMap();
function copyRule(id,number,overrides={}){
  const t=theoryById(id), rule=t.rules[number-1], spec=schemeSpec(rule);
  const [label,left,right,note,ref,page]=rule;
  if(!spec)throw Error('Missing drawing for '+id+' / '+number);
  return {label,left,right,note,ref,page,paper:ruleSources.get(rule)||t.paper,
    n:spec.n,a:spec.a,b:spec.b,caption:spec.note,...overrides};
}
function extendRules(id,rows,{source,expected,inherit=[],summary=''}) {
  const t=theoryById(id);
  if(!t||ruleInventories.has(id))throw Error('Unknown or repeated rule list '+id);
  const inherited=inherit.flatMap(base=>theoryById(base).rules.map((r,i)=>copyRule(base,i+1)));
  for(const entry of [...rows,...inherited]){
    const {label,left,right,note,ref=source,page=t.page,paper=t.paper,n,a,b,caption=''}=entry;
    if(!label||!left||!right||!Number.isInteger(n)||typeof a!=='string'||typeof b!=='string')
      throw Error('Incomplete diagram '+id+' / '+label);
    const rule=[label,left,right,note||'',ref,page];
    t.rules.push(rule);
    localArt.set(rule,{n,a,b,note:caption});
    ruleSources.set(rule,paper);
  }
  ruleInventories.set(id,{source,expected,summary});
}
