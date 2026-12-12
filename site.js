'use strict';
const $ = s => document.querySelector(s);
const $$ = s => Array.from(document.querySelectorAll(s));
const icon = name => '<svg aria-hidden="true"><use href="#' + name + '"/></svg>';

for (const summary of $$('summary')) summary.insertAdjacentHTML('beforeend',icon('chevron'));
const menu = $('.menu');
function toggleMenu(open){
  $('#primary').classList.toggle('open',open);
  menu.setAttribute('aria-expanded',String(open));
  menu.setAttribute('aria-label',open ? '收起导航' : '展开导航');
  menu.firstElementChild.firstElementChild.setAttribute('href',open ? '#close' : '#menu');
}
menu.addEventListener('click',()=>toggleMenu(menu.getAttribute('aria-expanded')!=='true'));
document.addEventListener('click', e=>{if(!e.target.closest('.menu'))toggleMenu(false)});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && menu.getAttribute('aria-expanded')==='true'){toggleMenu(false);menu.focus();}
});
const current = $('#line');
const lines = window.haoyanQuotes;
$('#count').textContent = lines.length + ' 句';
let bag = lines.filter(q => q !== current.textContent);
let copyTimer = null;
function resetCopy(){
  clearTimeout(copyTimer);
  $('#copy span').textContent = '复制';
  $('#copy use').setAttribute('href','#copy-icon');
}
$('#next').addEventListener('click',()=>{
  if (!bag.length) bag = lines.slice();
  let index;
  do { index = Math.floor(Math.random()*bag.length) }
  while(bag.length > 1 && bag[index] === current.textContent);
  const next = bag.splice(index,1)[0];
  current.textContent = next;
  $('.quote').classList.toggle('long',next.length>17);
  $('.quote').classList.remove('change');
  void current.offsetWidth;
  $('.quote').classList.add('change');
  resetCopy();
});
$('#copy').addEventListener('click',async()=>{
  const value = current.textContent;
  try {
    await navigator.clipboard.writeText(value);
    if(value!==current.textContent)return;
    clearTimeout(copyTimer);
    $('#copy span').textContent='已复制';
    $('#copy use').setAttribute('href','#check');
    $('#feedback').textContent='台词已复制';
    copyTimer=setTimeout(resetCopy,1900);
  } catch {
    const box=$('#manual textarea');
    box.value=value;
    $('#manual').showModal();
    box.focus();box.select();
  }
});
const descriptions={panel:'豪言主窗口，默认仅复制',all:'选择全体聊天后的设置界面',editor:'编辑词库，每行一条台词'};
const shot = $('.shot img');
for (const button of $$('[data-image]')) {
  button.addEventListener('click',()=>{
    for(const b of $$('[data-image]')) b.setAttribute('aria-pressed',String(b===button));
    const key=button.dataset.image;
    shot.src='./assets/'+key+'.png';shot.alt=descriptions[key];
    if (matchMedia('(max-width:650px)').matches && $('.shot').getBoundingClientRect().top<0){
      $('.shot').scrollIntoView({block:'nearest'});
    }
  });
}
const video=$('#movie video');
for (const opener of $$('[data-modal]')){
  opener.addEventListener('click',()=>{
    const dialog=document.getElementById(opener.dataset.modal);
    if(dialog.id==='zoom'){
      $('#zoom img').src=shot.src;$('#zoom img').alt=shot.alt;
    }
    dialog.showModal();
    if(dialog.id==='movie')video.play().catch(()=>{});
  });
}
for (const dlg of $$('dialog')){
  dlg.querySelector('.dismiss').addEventListener('click',()=>dlg.close());
  dlg.addEventListener('click',event=>{
    if(event.target!==dlg)return;
    const bounds=dlg.getBoundingClientRect();
    if(event.clientX<bounds.left||event.clientX>bounds.right||event.clientY<bounds.top||event.clientY>bounds.bottom)dlg.close();
  });
  dlg.addEventListener('close',()=>{
    if(dlg.id==='movie'){video.pause();video.currentTime=0;}
  });
}

