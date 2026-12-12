import test from 'node:test';
import assert from 'node:assert/strict';
import {createGame,ability} from '../js/game.js';
import {BattleEffects} from '../js/effects.js';
test('inebriation emits opponent-hand snapshots with same card IDs and precepts',()=>{for(const index of [0,1]){const s=createGame('hakuto','hakuto');s.active=index;s.players[index].sp=100;const before=s.players[1-index].hand.map(c=>({...c}));assert(ability(s,index));const event=s.events.find(e=>e.type==='hand-change');assert.equal(event.index,1-index);assert.deepEqual(event.handBefore,before);assert.deepEqual(event.handAfter.map(c=>[c.id,c.ruleId]),before.map(c=>[c.id,c.ruleId]));assert.notEqual(event.handBefore[0],s.players[1-index].hand[0]);}});
test('inebriation burns the hand after magic reveal using fire sound once',async()=>{const calls=[];const fx=new BattleEffects({playSE:name=>calls.push(name)});fx.ability=async()=>calls.push('ability');fx.stageHand=()=>calls.push('old-hand');fx.handChange=async()=>calls.push('burn-hand');await fx.run([{type:'ability'},{type:'hand-change',index:0,handBefore:[]}]);assert.deepEqual(calls,['magic','ability','fire','old-hand','burn-hand']);});
