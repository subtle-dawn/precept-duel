import test from 'node:test';
import assert from 'node:assert/strict';
import {createGame,ability} from '../js/game.js';
import {makeCard} from '../js/cards.js';
import {BattleEffects} from '../js/effects.js';
test('ability reveal precedes ability-created role attack',()=>{const s=createGame('mizumi'),a=s.players[0];a.sp=100;a.field=['red','blue','red'].map(c=>makeCard(c));ability(s,0,{cardId:a.field[1].id,color:'red'});assert.deepEqual(s.events.map(e=>e.type),['ability','color-change','attack']);assert.equal(s.events[0].name,'色仕掛け');});
test('unavailable ability emits no magic; debug force emits it',()=>{const s=createGame('maki');assert(!ability(s,0));assert.deepEqual(s.events,[]);assert(ability(s,0,{},true));assert.equal(s.events[0].name,'怪力');});
test('magic plays and finishes before following role reveal',async()=>{const calls=[];let finish;const gate=new Promise(resolve=>finish=resolve);const fx=new BattleEffects({playSE:name=>calls.push(name)});fx.ability=async e=>{calls.push(`${e.name}発動`);await gate;};fx.stageField=()=>{};fx.attack=async()=>calls.push('role');fx.bury=async()=>{};const task=fx.run([{type:'ability',name:'怪力'},{type:'attack'}]);assert.deepEqual(calls,['magic','怪力発動']);finish();await task;assert.deepEqual(calls,['magic','怪力発動','attack','role']);});
