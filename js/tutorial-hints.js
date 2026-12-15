// Keep labels outside scroll panes so cards cannot clip their own instructions.
export function installTutorialHints(doc=document,win=window){
 const layer=doc.createElement('div');layer.className='tutorial-hints';layer.setAttribute('aria-hidden','true');doc.body.append(layer);
 let pending=false;
 function refresh(){
  layer.replaceChildren();
  for(const target of doc.querySelectorAll('[data-tutorial-hint]')){
   const rect=target.getBoundingClientRect();if(!rect.width||!rect.height)continue;
   const label=doc.createElement('span');label.className='tutorial-hint-label';label.textContent=target.getAttribute('data-tutorial-hint');
   label.style.left=`${rect.left+rect.width/2}px`;label.style.top=`${rect.top-6}px`;
   layer.append(label);
  }
 }
 function schedule(){if(pending)return;pending=true;win.requestAnimationFrame(()=>{pending=false;refresh();});}
 win.addEventListener('resize',schedule);doc.addEventListener('scroll',schedule,true);
 return {refresh};
}
