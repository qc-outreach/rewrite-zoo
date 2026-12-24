'use strict';
// Preview-only layout switcher and navigation.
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
const menu=$('.menu');
if(!menu)return;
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
