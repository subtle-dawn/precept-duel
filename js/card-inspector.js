import {COLORS} from './config.js';
import {ruleById} from './rules.js';
import {colorizeRule} from './text.js';

export function inspectCardMarkup(card){const color=COLORS.find(c=>c.id===card.color),rule=ruleById(card.ruleId);return `<article class="inspected-card" style="--card:${color.hex}"><div class="inspector-color">${color.name}</div><div class="inspector-rule"><h2>${colorizeRule(rule.name)}</h2><p>${colorizeRule(rule.description)}</p></div><div class="inspector-ids">CARD ${card.id}<br>PRECEPT ${card.ruleId}</div></article>`;}

export function inspectRuleMarkup(ruleId){const rule=ruleById(ruleId);return `<article class="inspected-rule"><div class="eyebrow">有効な戒律</div><h2>${colorizeRule(rule.name)}</h2><p>${colorizeRule(rule.description)}</p></article>`;}

export function installCardInspector(app,{getCard,getRule=()=>null,canInspect,holdMs=550}){
 const dialog=document.createElement('dialog');dialog.className='card-inspector';dialog.setAttribute('aria-label','カード詳細');document.body.append(dialog);
 let timer=null,press=null,suppressUntil=0,touch=false;
 function cancel(){clearTimeout(timer);timer=null;press=null;}
 function close(){cancel();if(dialog.open)dialog.close();}
 function open(info,kind){dialog.setAttribute('aria-label',kind==='rule'?'戒律詳細':'カード詳細');dialog.innerHTML=(kind==='rule'?inspectRuleMarkup(info):inspectCardMarkup(info))+'<button class="inspector-close" aria-label="詳細を閉じる">閉じる</button>';dialog.querySelector('button').addEventListener('click',close);dialog.showModal();}
 app.addEventListener('pointerdown',event=>{cancel();suppressUntil=0;touch=event.pointerType==='touch'||event.pointerType==='pen';if(!touch||!canInspect())return;const card=event.target.closest('[data-card],[data-precept]');if(!card)return;press={id:card.dataset.card||card.dataset.precept,kind:card.dataset.precept?'rule':'card',x:event.clientX,y:event.clientY,pointerId:event.pointerId};timer=setTimeout(()=>{const current=press,info=current&&(current.kind==='rule'?getRule(current.id):getCard(current.id));timer=null;if(info&&canInspect()){suppressUntil=Date.now()+1500;open(info,current.kind);}press=null;},holdMs);},{passive:true});
 app.addEventListener('pointermove',event=>{if(press&&(event.pointerId!==press.pointerId||Math.hypot(event.clientX-press.x,event.clientY-press.y)>10))cancel();},{passive:true});
 for(const type of ['pointerup','pointercancel','scroll'])app.addEventListener(type,cancel,{capture:true,passive:true});
 app.addEventListener('contextmenu',event=>{if(touch&&event.target.closest('[data-card],[data-precept]'))event.preventDefault();});
 app.addEventListener('dragstart',event=>{if(touch)event.preventDefault();},{capture:true});
 app.addEventListener('click',event=>{if(Date.now()<suppressUntil){event.preventDefault();event.stopImmediatePropagation();}},{capture:true});
 dialog.addEventListener('click',event=>{if(event.target===dialog)close();});
 return {close};
}
