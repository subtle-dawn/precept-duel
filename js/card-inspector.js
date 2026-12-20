import {COLORS} from './config.js?v=20261221-17';
import {ruleById} from './rules.js?v=20261221-17';
import {colorizeRule} from './text.js?v=20261221-17';

export function inspectCardMarkup(card){const color=COLORS.find(c=>c.id===card.color),rule=ruleById(card.ruleId);return `<article class="inspected-card" style="--card:${color.hex}"><div class="inspector-color">${color.name}</div><div class="inspector-rule"><h2>${colorizeRule(rule.name)}</h2><p>${colorizeRule(rule.description)}</p></div></article>`;}

export function inspectRuleMarkup(ruleId){const rule=ruleById(ruleId);return `<article class="inspected-rule"><h2>${colorizeRule(rule.name)}</h2><p>${colorizeRule(rule.description)}</p></article>`;}

export function installCardInspector(app,{getCard,getRule=()=>null,canInspect,onOpen=()=>{},onClose=()=>{},holdMs=550}){
 const dialog=document.createElement('dialog');dialog.className='card-inspector';dialog.setAttribute('aria-label','カード詳細');document.body.append(dialog);
 let timer=null,press=null,suppressUntil=0,touch=false;
 function cancel(){clearTimeout(timer);timer=null;press=null;}
 function close(notify=false){cancel();if(dialog.open){dialog.close();if(notify)onClose();}}
 function open(info,kind){dialog.setAttribute('aria-label',kind==='rule'?'戒律詳細':'カード詳細');dialog.innerHTML=(kind==='rule'?inspectRuleMarkup(info):inspectCardMarkup(info))+'<button class="inspector-close" aria-label="詳細を閉じる">閉じる</button>';dialog.querySelector('button').addEventListener('click',()=>close(true));dialog.showModal();onOpen(info,kind,dialog);}
 app.addEventListener('pointerdown',event=>{cancel();suppressUntil=0;touch=event.pointerType==='touch'||event.pointerType==='pen';if((!touch&&event.button!==undefined&&event.button!==0)||!canInspect())return;const card=event.target.closest('[data-card],[data-precept]');if(!card)return;press={id:card.dataset.card||card.dataset.precept,kind:card.dataset.precept?'rule':'card',x:event.clientX,y:event.clientY,pointerId:event.pointerId};timer=setTimeout(()=>{const current=press,info=current&&(current.kind==='rule'?getRule(current.id):getCard(current.id));timer=null;if(info&&canInspect()){suppressUntil=Date.now()+1500;open(info,current.kind);}press=null;},holdMs);},{passive:true});
 app.addEventListener('pointermove',event=>{if(press&&(event.pointerId!==press.pointerId||Math.hypot(event.clientX-press.x,event.clientY-press.y)>10))cancel();},{passive:true});
 for(const type of ['pointerup','pointercancel','scroll'])app.addEventListener(type,cancel,{capture:true,passive:true});
 app.addEventListener('pointerleave',event=>{if(!touch&&event.target===app)cancel();},{passive:true});
 // Android may start its native drag/menu before our 550ms hold finishes.
 // Block native touch dragging without cancelling the pending detail display.
 app.addEventListener('contextmenu',event=>{
  const element=event.target.closest('[data-card],[data-precept]');
  if(!touch||!element)return;
  event.preventDefault();
  if(!canInspect()||dialog.open)return;
  const kind=element.dataset.precept?'rule':'card';
  const info=kind==='rule'?getRule(element.dataset.precept):getCard(element.dataset.card);
  if(info){cancel();suppressUntil=Date.now()+1500;open(info,kind);}
 });
 app.addEventListener('dragstart',event=>{if(touch||dialog.open){event.preventDefault();return;}cancel();},{capture:true});
 app.addEventListener('click',event=>{if(Date.now()<suppressUntil){event.preventDefault();event.stopImmediatePropagation();}},{capture:true});
 dialog.addEventListener('click',event=>{if(event.target===dialog)close(true);});
 dialog.addEventListener('cancel',event=>{event.preventDefault();close(true);});
 return {close};
}
