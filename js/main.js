import {installOrientation} from './orientation.js?v=20261212-15';
import {installCardInspector} from './card-inspector.js?v=20261212-15';
import {resolveDrop} from './input.js?v=20261212-15';
import {CONFIG,COLORS} from './config.js?v=20261212-15';
import {createGame,playCard,ability,finish,log} from './game.js?v=20261212-15';
import {cpuTurn,evaluateActions} from './cpu.js?v=20261212-15';
import {makeCard} from './cards.js?v=20261212-15';
import {selection,updateSelection,battle,result,help} from './ui.js?v=20261212-15';
import {AudioManager} from './audio.js?v=20261212-15';
import {BattleEffects} from './effects.js?v=20261212-15';
const app=document.querySelector('#app'),audio=new AudioManager();
const effects=new BattleEffects(audio);
let revision=0;
let screen='select',player='asin',cpu='asin',state=null,timer=null;
const view={card:null,role:null,target:null,color:'red',targeting:false,auto:false,debug:new URLSearchParams(location.search).get('debug')==='1',evaluations:[]};
const inspector=installCardInspector(app,{getCard:id=>state?.players[0].hand.find(card=>card.id===id),getRule:id=>state&&!state.players[0].effects.smoke&&state.rules.includes(id)?id:null,canInspect:()=>screen==='battle'&&state?.active===0&&!view.animating&&!view.auto});
const orientation=installOrientation({onChange:blocked=>{if(blocked)inspector.close();scheduleCpu();}});
document.querySelector('#rule-help').innerHTML=help();
function scheduleCpu(){clearTimeout(timer);timer=null;if(screen==='battle'&&!orientation.blocked&&!view.animating&&(state.active===1||view.auto))timer=setTimeout(()=>{timer=null;view.evaluations=cpuTurn(state,state.active);view.card=null;view.role=null;render();},view.auto?250:CONFIG.cpuDelay);}
async function render(){
 inspector.close();clearTimeout(timer);const current=++revision;effects.cancel();effects.captureOrigins();
 const events=screen==='battle'?state.events.splice(0):[];
 view.hands={};for(const event of events)if(event.handBefore&&!view.hands[event.index])view.hands[event.index]=event.handBefore;view.lp={};for(const event of events)if(event.lpBefore!==undefined){const target=event.type==='attack'?1-event.index:event.index;if(view.lp[target]===undefined)view.lp[target]=event.lpBefore;}view.counts=events.find(e=>e.countsBefore)?.countsBefore||null;view.pendingDraws=new Set(events.filter(e=>e.type==='turn'&&e.card).map(e=>e.card.id));view.animating=events.length>0;view.rules=events.find(e=>e.rulesBefore)?.rulesBefore||null;view.fields={};for(const event of events)if(event.field&&!view.fields[event.index])view.fields[event.index]=event.field;
 document.body.classList.toggle('in-battle',screen==='battle');
 document.body.classList.toggle('in-home',screen==='select');
 const paint=()=>{document.body.classList.toggle('in-result',screen==='result');orientation.setActive(screen==='battle');app.innerHTML=screen==='select'?selection(player,cpu):screen==='result'?result(state):battle(state,view);if(screen==='battle')syncTargets();};
 paint();
 if(events.length)await effects.run(events);
 if(current!==revision)return;
 view.animating=false;view.fields=null;view.rules=null;view.pendingDraws=null;view.counts=null;view.lp=null;view.hands=null;
 if(state&&screen==='battle'&&state.winner!==null){screen='result';audio.stopBGM();document.body.classList.remove('in-battle');}
 paint();
 scheduleCpu();
}
function start(){state=createGame(player,cpu);screen='battle';orientation.setActive(true);void orientation.enter();Object.assign(view,{card:null,role:null,target:null,targeting:false,auto:false,evaluations:[]});audio.play(cpu);render();}
function cast(force=false){const a=state.players[state.active];if(a.character==='mizumi'){if(!a.field.length){log(state,'色仕掛けには自分の場のカードが必要です。');return;}if(force){ability(state,state.active,{cardId:a.field[0].id,color:COLORS[(COLORS.findIndex(c=>c.id===a.field[0].color)+1)%6].id},true);}else{view.target=null;view.targeting=true;}}else ability(state,state.active,{},force);}

app.addEventListener('click',e=>{if(view.animating||orientation.blocked)return;const zone=e.target.closest('[data-drop]');if(zone&&!view.targeting&&view.card&&canDrag()){const action=resolveDrop(state,view.card,zone.dataset.drop,zone.dataset.field);if(action&&playCard(state,0,view.card,action.type,action.targetId)){Object.assign(view,{card:null,target:null,targeting:false});render();return;}}const el=e.target.closest('button');if(!el||el.disabled||view.animating)return;
 if(el.dataset.character){if(el.dataset.side==='player')player=el.dataset.character;else cpu=el.dataset.character;updateSelection(app,el.dataset.character,el.dataset.side);return;}
 if(el.dataset.card&&screen==='battle'&&state.active===0&&!view.auto){view.card=view.card===el.dataset.card?null:el.dataset.card;app.querySelectorAll('[data-card]').forEach(card=>{const selected=card.dataset.card===view.card;card.classList.toggle('selected',selected);card.setAttribute('aria-pressed',String(selected));});syncTargets();return;}
 if(el.dataset.field&&screen==='battle'&&state.active===0&&!view.auto&&view.targeting&&state.players[0].field.some(c=>c.id===el.dataset.field)){view.target=view.target===el.dataset.field?null:el.dataset.field;render();return;}
 if(el.dataset.role){view.role=el.dataset.role;render();return;}
 const action=el.dataset.action;
 if(action==='help'){document.querySelector('#rules-dialog').showModal();return;}
 if(action==='home'){screen='select';view.auto=false;audio.stop();render();return;}
 if(action==='select'){screen='select';render();return;}
 if(action==='start'||action==='reset'){start();return;}
 if(screen!=='battle')return;
 if(action?.startsWith('debug-')){const i=Number(document.querySelector('#debug-player').value),a=state.players[i],rule=document.querySelector('#debug-rule').value;
 if(action==='debug-stats'){a.hp=Math.max(0,Number(document.querySelector('#debug-hp').value)||0);a.sp=Math.max(0,Math.min(CONFIG.spMax,Number(document.querySelector('#debug-sp').value)||0));finish(state);}
 if(action==='debug-card')a.hand.push(makeCard(document.querySelector('#debug-color').value,rule));
 if(action==='debug-rule-add'&&!state.rules.includes(rule)){state.rules.push(rule);if(state.rules.length>CONFIG.maxRules){const retired=state.rules.shift();if(state.ruleCards[retired])state.discard.push(state.ruleCards[retired]);delete state.ruleCards[retired];}}
 if(action==='debug-rule-remove'){state.rules=state.rules.filter(id=>id!==rule);if(state.ruleCards[rule])state.discard.push(state.ruleCards[rule]);delete state.ruleCards[rule];}
 if(action==='debug-ability')cast(true);
 }else if(action==='auto'){view.auto=!view.auto;}else if(state.active===0&&!view.auto){



 if(action==='ability'){view.card=null;cast();}
 if(action==='choose-ability-color'&&view.target){if(ability(state,0,{cardId:view.target,color:el.dataset.color})){view.targeting=false;view.target=null;}}
 if(action==='cancel-ability'){if(view.target)view.target=null;else view.targeting=false;}
 }if(view.debug&&state.winner===null)view.evaluations=evaluateActions(state,state.active);render();
});
document.querySelector('#brand').addEventListener('click',e=>{e.preventDefault();screen='select';view.auto=false;audio.stop();render();});
document.querySelector('#settings-open').addEventListener('click',()=>document.querySelector('#settings-dialog').showModal());
document.querySelectorAll('[data-close]').forEach(b=>b.addEventListener('click',()=>b.closest('dialog').close()));
document.querySelector('#volume').addEventListener('input',e=>audio.setVolume(e.target.value));
document.querySelector('#mute').addEventListener('change',e=>audio.mute(e.target.checked));
render();

let draggedCard=null,draggedFrom=null;
function canDrag(){return !view.targeting&&!orientation.blocked&&screen==='battle'&&state?.winner===null&&state.active===0&&!view.auto&&!view.animating&&!state.players[0].turn.used;}
function validDrop(type,zone){return canDrag()&&!!resolveDrop(state,draggedCard||view.card,type,zone?.dataset.field);}
function syncTargets(){if(screen!=='battle')return;app.querySelectorAll('[data-drop]').forEach(zone=>zone.classList.toggle('drop-available',validDrop(zone.dataset.drop,zone)));}
function clearDrop(){app.querySelectorAll('.drop-active,.drop-available,.dragging').forEach(el=>el.classList.remove('drop-active','drop-available','dragging'));}
app.addEventListener('dragstart',e=>{if(e.defaultPrevented)return;const card=e.target.closest('[data-card]');if(!card||!canDrag()){e.preventDefault();return;}draggedFrom='hand';draggedCard=card.dataset.card;e.dataTransfer.setData('text/plain',draggedCard);e.dataTransfer.effectAllowed='move';card.classList.add('dragging');app.querySelectorAll('[data-drop]').forEach(zone=>zone.classList.toggle('drop-available',validDrop(zone.dataset.drop,zone)));});
app.addEventListener('dragover',e=>{const zone=e.target.closest('[data-drop]');if(zone&&validDrop(zone.dataset.drop,zone)){e.preventDefault();e.dataTransfer.dropEffect='move';zone.classList.add('drop-active');}});
app.addEventListener('dragleave',e=>{const zone=e.target.closest('[data-drop]');if(zone&&!zone.contains(e.relatedTarget))zone.classList.remove('drop-active');});
app.addEventListener('dragend',()=>{draggedCard=null;draggedFrom=null;clearDrop();syncTargets();});
app.addEventListener('drop',e=>{const zone=e.target.closest('[data-drop]');if(!zone)return;e.preventDefault();const valid=validDrop(zone.dataset.drop,zone),id=draggedCard;draggedCard=null;draggedFrom=null;clearDrop();if(valid&&e.dataTransfer.getData('text/plain')===id&&playCard(state,0,id,zone.dataset.drop==='replace'?'place':zone.dataset.drop,zone.dataset.drop==='replace'?zone.dataset.field:null)){Object.assign(view,{card:null,role:null,target:null,targeting:false});render();}});

document.querySelector('#header-help').addEventListener('click',()=>document.querySelector('#rules-dialog').showModal());
document.querySelector('#header-title').addEventListener('click',()=>{screen='select';view.auto=false;audio.stop();render();});
