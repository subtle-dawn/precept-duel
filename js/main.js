import {CONFIG,COLORS} from './config.js';
import {createGame,playCard,ability,discardField,finish,log} from './game.js';
import {cpuTurn,evaluateActions} from './cpu.js';
import {makeCard} from './cards.js';
import {title,selection,battle,result,help} from './ui.js';
import {AudioManager} from './audio.js';
import {BattleEffects} from './effects.js';
const app=document.querySelector('#app'),audio=new AudioManager();
const effects=new BattleEffects(audio);
let revision=0;
let screen='title',player='mizumi',cpu='samina',state=null,timer=null;
const view={card:null,role:null,target:null,color:'red',targeting:false,auto:false,debug:new URLSearchParams(location.search).get('debug')==='1',evaluations:[]};
document.querySelector('#rule-help').innerHTML=help();
async function render(){
 clearTimeout(timer);const current=++revision;effects.cancel();effects.captureOrigins();
 const events=screen==='battle'?state.events.splice(0):[];
 view.counts=events.find(e=>e.countsBefore)?.countsBefore||null;view.pendingDraws=new Set(events.filter(e=>e.type==='turn'&&e.card).map(e=>e.card.id));view.animating=events.length>0;view.rules=events.find(e=>e.rulesBefore)?.rulesBefore||null;view.fields={};for(const event of events)if(event.field&&!view.fields[event.index])view.fields[event.index]=event.field;
 document.body.classList.toggle('in-battle',screen==='battle');
 const paint=()=>{app.innerHTML=screen==='title'?title():screen==='select'?selection(player,cpu):screen==='result'?result(state):battle(state,view);};
 paint();
 if(events.length)await effects.run(events);
 if(current!==revision)return;
 view.animating=false;view.fields=null;view.rules=null;view.pendingDraws=null;view.counts=null;
 if(state&&screen==='battle'&&state.winner!==null){screen='result';audio.stopBGM();document.body.classList.remove('in-battle');}
 paint();
 if(screen==='battle'&&(state.active===1||view.auto))timer=setTimeout(()=>{view.evaluations=cpuTurn(state,state.active);view.card=null;view.role=null;render();},view.auto?250:CONFIG.cpuDelay);
}
function start(){state=createGame(player,cpu);screen='battle';Object.assign(view,{card:null,role:null,target:null,targeting:false,auto:false,evaluations:[]});audio.play(cpu);render();}
function cast(force=false){const a=state.players[state.active];if(a.character==='mizumi'){if(!a.field.length){log(state,'色仕掛けには自分の場のカードが必要です。');return;}if(force){ability(state,state.active,{cardId:a.field[0].id,color:COLORS[(COLORS.findIndex(c=>c.id===a.field[0].color)+1)%6].id},true);}else view.targeting=true;}else ability(state,state.active,{},force);}
app.addEventListener('change',e=>{if(e.target.id==='target-color')view.color=e.target.value;});
app.addEventListener('click',e=>{const el=e.target.closest('button');if(!el||el.disabled||view.animating)return;
 if(el.dataset.character){if(el.dataset.side==='player')player=el.dataset.character;else cpu=el.dataset.character;render();return;}
 if(el.dataset.card&&screen==='battle'&&state.active===0&&!view.auto){view.card=el.dataset.card;render();return;}
 if(el.dataset.field&&screen==='battle'&&state.active===0&&!view.auto&&view.targeting&&state.players[0].field.some(c=>c.id===el.dataset.field)){view.target=el.dataset.field;render();return;}
 if(el.dataset.role){view.role=el.dataset.role;render();return;}
 const action=el.dataset.action;
 if(action==='help'){document.querySelector('#rules-dialog').showModal();return;}
 if(action==='title'){screen='title';view.auto=false;audio.stop();render();return;}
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



 if(action==='ability')cast();
 if(action==='confirm-ability'){if(ability(state,0,{cardId:view.target,color:view.color})){view.targeting=false;view.target=null;}}
 if(action==='cancel-ability')view.targeting=false;
 }if(view.debug&&state.winner===null)view.evaluations=evaluateActions(state,state.active);render();
});
document.querySelector('#brand').addEventListener('click',e=>{e.preventDefault();screen='title';view.auto=false;audio.stop();render();});
document.querySelector('#settings-open').addEventListener('click',()=>document.querySelector('#settings-dialog').showModal());
document.querySelectorAll('[data-close]').forEach(b=>b.addEventListener('click',()=>b.closest('dialog').close()));
document.querySelector('#volume').addEventListener('input',e=>audio.setVolume(e.target.value));
document.querySelector('#mute').addEventListener('change',e=>audio.mute(e.target.checked));
render();

let draggedCard=null,draggedFrom=null;
function canDrag(){return screen==='battle'&&state?.winner===null&&state.active===0&&!view.auto&&!view.animating&&!state.players[0].turn.used;}
function validDrop(type){if(!canDrag())return false;const a=state.players[0];if(draggedFrom==='field')return type==='discard'&&a.field.length===CONFIG.maxField&&a.field.some(c=>c.id===draggedCard);if(type==='discard')return false;const card=a.hand.find(c=>c.id===draggedCard);return !!card&&(type==='place'?a.field.length<CONFIG.maxField:type==='rule'&&!state.rules.includes(card.ruleId));}
function clearDrop(){app.querySelectorAll('.drop-active,.dragging').forEach(el=>el.classList.remove('drop-active','dragging'));}
app.addEventListener('dragstart',e=>{const card=e.target.closest('[data-card],.player-zone [data-field]');if(!card||!canDrag()){e.preventDefault();return;}draggedFrom=card.dataset.field?'field':'hand';if(draggedFrom==='field'&&state.players[0].field.length!==CONFIG.maxField){e.preventDefault();return;}draggedCard=card.dataset.card||card.dataset.field;e.dataTransfer.setData('text/plain',draggedCard);e.dataTransfer.effectAllowed='move';card.classList.add('dragging');});
app.addEventListener('dragover',e=>{const zone=e.target.closest('[data-drop]');if(zone&&validDrop(zone.dataset.drop)){e.preventDefault();e.dataTransfer.dropEffect='move';zone.classList.add('drop-active');}});
app.addEventListener('dragleave',e=>{const zone=e.target.closest('[data-drop]');if(zone&&!zone.contains(e.relatedTarget))zone.classList.remove('drop-active');});
app.addEventListener('dragend',()=>{draggedCard=null;draggedFrom=null;clearDrop();});
app.addEventListener('drop',e=>{const zone=e.target.closest('[data-drop]');if(!zone)return;e.preventDefault();const valid=validDrop(zone.dataset.drop),id=draggedCard;draggedCard=null;draggedFrom=null;clearDrop();if(valid&&e.dataTransfer.getData('text/plain')===id&&(zone.dataset.drop==='discard'?discardField(state,0,id):playCard(state,0,id,zone.dataset.drop))){Object.assign(view,{card:null,role:null,target:null,targeting:false});render();}});
