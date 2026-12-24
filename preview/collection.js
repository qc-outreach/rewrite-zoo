'use strict';
// Reuse the production catalogue and router. Only this preview has a gallery.
(()=>{
if(layoutChoice==='dawn'){
  $('.brand img').src='observatory.svg';
  $('link[rel="icon"]').href='observatory.svg';
  $('#dawn-link').href='./';
  $('#dawn-link').textContent='Preview the illustrated layout';
}
if(layoutChoice==='circuit'){
  const link=$('#other-layout');
  link.href='./';
  link.textContent='Preview the illustrated layout';
}
// Keep each example tied to the same notation and deep link as the catalogue.
const featuredRules=[
  ['real','CZr','CNOT reversal','Hadamards on both wires reverse the direction of a CNOT.'],
  ['rev','R3','A swap in three CNOTs','Three CNOTs with alternating directions swap the two bits.'],
  ['prime','C11','Fourier gate and swap','Moving a Fourier gate through a swap transfers it to the other qudit.'],
  ['ct','CSH','Complementary controls','These gates commute because they act on opposite values of the control bit.'],
  ['qutrit','KC','Qutrit addition','Negating the control turns addition modulo three into subtraction.'],
  ['qubit','CPh','Phase on the control','A phase gate on the control commutes with the CNOT, so the two CNOTs cancel.']
];
let featuredIndex=0;
function selectFeature(index){
  const n=featuredRules.length;
  featuredIndex=(index+n)%n;
  const [id,code,title,note]=featuredRules[featuredIndex];
  const set=getSet(id),row=getRule(set,code);
  const target=ruleHref(set,row);
  $('.feature').href=target;
  $('.feature-equation').href=target;
  $('.feature-equation').setAttribute('aria-label','Open '+title+' in '+set.name);
  $('.feature-equation').innerHTML=equation(id,row,'hero');
  $('#feature-name').textContent=title;
  $('#feature-note').textContent=note;
  $('#position').textContent=(featuredIndex+1)+' / '+n;
}
$('#plate-prev').onclick=()=>selectFeature(featuredIndex-1);
$('#plate-next').onclick=()=>selectFeature(featuredIndex+1);
$('.specimen').addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return;
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
    e.preventDefault();
    selectFeature(featuredIndex+(e.key==='ArrowRight'?1:-1));
  }
});
selectFeature(0);
const groupButtons=document.querySelectorAll('.nav-group button');
function collapseMenus(keepMenu=false){
  if(!keepMenu)menu.setAttribute('aria-expanded','false');
  for(const button of groupButtons)button.setAttribute('aria-expanded','false');
}
menu.onclick=()=>{
  const open=menu.getAttribute('aria-expanded')==='true';
  collapseMenus();
  if(!open)menu.setAttribute('aria-expanded','true');
};
for(const button of groupButtons)button.onclick=()=>{
  const open=button.getAttribute('aria-expanded')==='true';
  collapseMenus(true);
  if(!open)button.setAttribute('aria-expanded','true');
};
document.addEventListener('click',e=>{
  if(!e.target.closest('header')||e.target.closest('header a'))collapseMenus();
  else if(!e.target.closest('.nav-group'))collapseMenus(true);
});
document.addEventListener('focusin',e=>{
  if(!e.target.closest('header'))collapseMenus();
  else for(const button of groupButtons)if(!button.parentElement.contains(e.target))button.setAttribute('aria-expanded','false');
});
document.addEventListener('keydown',e=>{
  if(e.key!=='Escape'||modal.open)return;
  const trigger=$('.nav-group button[aria-expanded=true]')||$('.menu[aria-expanded=true]');
  if(trigger){collapseMenus();trigger.focus()}
});
window.addEventListener('hashchange',()=>collapseMenus());
})();
