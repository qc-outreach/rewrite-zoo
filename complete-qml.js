'use strict';
// Altenkirch et al., quant-ph/0506012, Definitions 4.1 and 6.1.
// A term tree keeps scopes, operands and formal sums visible.
(()=>{
  const rows=[];
  function law(name,left,right,lhs,rhs,note,quantum=false){
    const key='qml-'+rows.length;
    rows.push({label:name,left,right,note,n:0,a:termWord(key+'a',lhs),b:termWord(key+'b',rhs),
      page:quantum?15:rows.length<2?8:9,ref:quantum?'Def. 6.1':'Def. 4.1',caption:'Read from the root to the operands.'});
  }
  const bind=(p,t,b)=>['let '+p,t,b], pair=(a,b)=>['pair',a,b], test=(t,a,b)=>['if°',t,a,b];
  const add=(a,b)=>['+',a,b], scale=(a,b)=>['×',a,b];
  law('Substitute a value','let p = v in u','u[v/p]',bind('p','v','u'),['subst','u','p','v'],
    'Use a variable, (), true, false or a pair of such values, recursively. Match v to p and substitute without capturing free variables.');
  law('Bind a pair','let (x,y) = (t,u) in e','let x = t in let y = u in e',
    bind('(x,y)',pair('t','u'),'e'),bind('x','t',bind('y','u','e')),
    'The two bindings expose the components of the pair. Choose fresh names.');
  law('Unit type','()','t','()','t','Every term t of type Q1 denotes the unique unit value.');
  law('Return a bound variable','let x = t in x','t',bind('x','t','x'),'t','The body returns the bound term unchanged.');
  law('Reconstruct a pair','let (x,y) = t in (x,y)','t',bind('(x,y)','t',pair('x','y')),'t','Use a term t of product type.');
  law('Return the guard','Q(t,true,false)','t',test('t','true','false'),'t','The coherent conditional returns its guard.');
  law('Exchange independent bindings','let p = t in let q = u in e','let q = u in let p = t in e',
    bind('p','t',bind('q','u','e')),bind('q','u',bind('p','t','e')),
    'Neither expression depends on the other binding. Rename bound variables to avoid capture.');
  law('Pass a binding into both branches','let p = Q(t,u,v) in e','Q(t,let p = u in e,let p = v in e)',
    bind('p',test('t','u','v'),'e'),test('t',bind('p','u','e'),bind('p','v','e')),
    'The same continuation e is applied in each branch. The transformed conditional must still be well typed.');
  law('Exchange summands','t + u','u + t',add('t','u'),add('u','t'),'Both terms have the same type.',true);
  law('Add the zero vector','t + 0⃗','t',add('t','0⃗'),'t','The formal zero vector is the additive identity. It differs from the basis state |0⟩.',true);
  law('Regroup a sum','t + (u + v)','(t + u) + v',add('t',add('u','v')),add(add('t','u'),'v'),'The order of the three terms stays fixed.',true);
  law('Distribute an amplitude','λ(t + u)','λt + λu',scale('λ',add('t','u')),add(scale('λ','t'),scale('λ','u')),
    'Multiply every summand by the same complex amplitude.',true);
  law('Combine amplitudes','λt + κt','(λ + κ)t',add(scale('λ','t'),scale('κ','t')),scale(add('λ','κ'),'t'),
    'Both summands contain the same term t.',true);
  law('Zero amplitude','0t','0⃗',scale('0','t'),'0⃗','The scalar zero sends any vector to the zero vector.',true);
  extendRules('pureqml',rows,{expected:17,source:'Defs. 4.1 and 6.1',
    summary:'Ten classical equations and seven quantum equations. Trees show syntax. The children of if° give the guard, true branch and false branch in that order. The zero vector in a formal sum differs from the qubit |0⟩.'});
})();
