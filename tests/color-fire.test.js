import test from 'node:test';
import assert from 'node:assert/strict';
import {createGame,ability} from '../js/game.js';
import {makeCard} from '../js/cards.js';
import {BattleEffects} from '../js/effects.js';
test('color-change snapshots preserve old/new card and precede resulting role',()=>{const s=createGame(),a=s.players[0];a.sp=100;a.field=['red','blue','red'].map(c=>makeCard(c));const id=a.field[1].id;ability(s,0,{cardId:id,color:'red'});assert.deepEqual(s.events.map(e=>e.type),['ability','color-change','attack']);const event=s.events[1];assert.equal(event.cardId,id);assert.equal(event.field[1].color,'blue');assert.equal(event.fieldAfter[1].color,'red');assert.equal(a.field.length,0);assert.equal(a.sp,0);});
test('fire SE and burn finish before role reveal',async()=>{const calls=[];let finish;const gate=new Promise(resolve=>finish=resolve);const fx=new BattleEffects({playSE:name=>calls.push(name)});fx.ability=async()=>{};fx.stageField=()=>{};fx.colorChange=async()=>{calls.push('burn-start');await gate;calls.push('burn-end');};fx.attack=async()=>calls.push('role');fx.bury=async()=>{};const task=fx.run([{type:'ability'},{type:'color-change'},{type:'attack'}]);await Promise.resolve();assert(!calls.includes('role'));finish();await task;assert.deepEqual(calls,['magic','fire','burn-start','burn-end','attack','role']);});
