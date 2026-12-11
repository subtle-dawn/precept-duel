import test from 'node:test';
import assert from 'node:assert/strict';
import {createGame,playCard} from '../js/game.js';
import {makeCard} from '../js/cards.js';
import {BattleEffects} from '../js/effects.js';
import {battle} from '../js/ui.js';
const colors=['red','blue','red','green','yellow','purple'];
test('presentation snapshot shows role cards before they are buried',()=>{const s=createGame(),a=s.players[0];a.field=[makeCard('red'),makeCard('red')];a.hand=[makeCard('red')];playCard(s,0,a.hand[0].id,'place');const event=s.events.find(e=>e.type==='attack');assert.equal(a.field.length,0);const html=battle(s,{animating:true,fields:{0:event.field}});assert.equal((html.match(/data-field=/g)||[]).length,3);assert.equal(event.field.length,3);});
test('placement completes, then role reveal completes, then cards move to grave',async()=>{const calls=[];let completeReveal;const gate=new Promise(resolve=>completeReveal=resolve);const fx=new BattleEffects({playSE(){}});fx.stageField=()=>calls.push('assembled');fx.place=async()=>calls.push('placed');fx.attack=async()=>{calls.push('reveal-start');await gate;calls.push('reveal-end');};fx.bury=async()=>calls.push('grave');const running=fx.run([{type:'place'},{type:'attack'}]);await Promise.resolve();assert(!calls.includes('grave'));completeReveal();await running;assert.deepEqual(calls,['assembled','placed','assembled','reveal-start','reveal-end','grave']);});
