import test from 'node:test';
import assert from 'node:assert/strict';
import {createGame,ability,playCard} from '../js/game.js';
import {makeCard} from '../js/cards.js';
import {initialFields,BattleEffects} from '../js/effects.js';
import {battle} from '../js/ui.js';

test('CPU ability reveal starts with the field before its following placement, including empty fields',()=>{
 for(const id of ['asin','maki','samina','hisado','hakuto','mizumi']){
  const state=createGame('asin',id),cpu=state.players[1];state.active=1;state.events=[];cpu.sp=100;
  cpu.field=id==='mizumi'?[makeCard('blue')]:[];
  const previous=cpu.field.map(c=>({...c})),card=makeCard('red','repeat-attack');cpu.hand=[card];
  assert(ability(state,1,id==='mizumi'?{cardId:cpu.field[0].id,color:'green'}:{}));
  assert(playCard(state,1,card.id,'place'));
  const placement=state.events.find(e=>e.type==='place');
  assert(!placement.fieldBefore.some(c=>c.id===card.id));
  assert(placement.field.some(c=>c.id===card.id));
  const fields=initialFields(state.events);
  assert.deepEqual(fields[1],previous);
  const html=battle(state,{fields});
  assert(!html.includes(`data-field="${card.id}"`));
  assert(cpu.field.some(c=>c.id===card.id));
 }
});

test('placement that immediately makes a role still starts before the new card is on the field',()=>{
 const state=createGame('asin','maki');state.active=1;state.events=[];
 const cpu=state.players[1];cpu.sp=100;cpu.field=[makeCard('red'),makeCard('red')];
 const before=cpu.field.map(c=>({...c})),card=makeCard('red');cpu.hand=[card];
 ability(state,1);playCard(state,1,card.id,'place');
 assert.deepEqual(initialFields(state.events)[1],before);
 assert.deepEqual(state.events.filter(e=>['ability','place','attack'].includes(e.type)).map(e=>e.type),['ability','place','attack']);
 assert.equal(cpu.field.length,0);
});

test('ability reveal completes before staging the placed card and starting its move',async()=>{
 let finishAbility;const wait=new Promise(resolve=>finishAbility=resolve),calls=[];
 const effects=new BattleEffects({playSE(){}});
 effects.ability=async()=>{calls.push('ability');await wait;calls.push('ability-end');};
 effects.stageField=()=>calls.push('stage');effects.place=async()=>calls.push('move');
 const running=effects.run([{type:'ability'},{type:'place',index:1}]);
 assert.deepEqual(calls,['ability']);finishAbility();await running;
 assert.deepEqual(calls,['ability','ability-end','stage','move']);
});

test('CPU field card stays hidden until its flight finishes',async()=>{
 const saved=globalThis.document;
 const card={style:{},scrollIntoView(){},getBoundingClientRect:()=>({left:0,top:0,width:60,height:90})};
 const field={querySelector:()=>card};
 globalThis.document={querySelector:selector=>selector==='.opponent-zone .field'?field:null};
 let finishFlight;const wait=new Promise(resolve=>finishFlight=resolve);
 const effects=new BattleEffects({});effects.fly=()=>wait;effects.animate=async()=>{};
 try{
  const running=effects.place({index:1,card:{id:'new'}});
  assert.equal(card.style.visibility,'hidden');finishFlight();await running;
  assert.equal(card.style.visibility,'');
 }finally{if(saved===undefined)delete globalThis.document;else globalThis.document=saved;}
});

test('CPU placement markup is hidden from its first DOM insertion; existing cards and player placement stay visible',()=>{
 const saved=globalThis.document,field={innerHTML:''};
 globalThis.document={querySelector:()=>field};
 try{
  const old=makeCard('blue'),arriving=makeCard('red'),effects=new BattleEffects({});
  effects.stageField({type:'place',index:1,card:arriving,field:[old,arriving]});
  const buttons=field.innerHTML.match(/<button[^>]+>/g);
  assert(!buttons[0].includes('visibility:hidden'));
  assert(buttons[1].includes('visibility:hidden'));
  effects.stageField({type:'place',index:0,card:arriving,field:[old,arriving]});
  assert(!field.innerHTML.includes('visibility:hidden'));
 }finally{if(saved===undefined)delete globalThis.document;else globalThis.document=saved;}
});

test('CPU precept is added to the list only after its movement completes',async()=>{
 let finishFlight;const gate=new Promise(resolve=>finishFlight=resolve),calls=[];
 const effects=new BattleEffects({playSE(){}});
 effects.moveRestriction=async()=>{calls.push('move');await gate;calls.push('arrived');};
 effects.stageRules=()=>calls.push('list');effects.restrict=async()=>calls.push('reveal');
 const running=effects.run([{type:'restrict',index:1,card:{}}]);
 assert.deepEqual(calls,['move']);finishFlight();await running;
 assert.deepEqual(calls,['move','arrived','list','reveal']);
});
