import test from 'node:test';
import assert from 'node:assert/strict';
import {createGame,playCard,ability} from '../js/game.js';
import {makeCard} from '../js/cards.js';
import {BattleEffects} from '../js/effects.js';
test('lethal role emits KO snapshot and does not emit another turn',()=>{const s=createGame('maki'),a=s.players[0];s.events=[];s.players[1].hp=20;a.sp=100;ability(s,0);a.field=[makeCard('red'),makeCard('red')];a.hand=[makeCard('red')];playCard(s,0,a.hand[0].id,'place');assert.equal(s.winner,0);assert.deepEqual(s.events.map(e=>e.type),['ability','place','attack']);const hit=s.events.find(e=>e.type==='attack');assert.equal(hit.damage,20);assert.equal(hit.knockout,true);assert.equal(hit.cards.length,3);});
test('lethal attack precept penalty never emits successful attack or KO',()=>{const s=createGame(),a=s.players[0];s.events=[];a.hp=15;a.previous.attacked=true;s.rules=['repeat-attack'];a.field=[makeCard('red'),makeCard('red')];a.hand=[makeCard('red')];playCard(s,0,a.hand[0].id,'place');assert.equal(s.winner,1);assert.deepEqual(s.events.map(e=>e.type),['place','damage']);});
test('normal attacks use attack sound and final strikes use KO sound',async()=>{const sounds=[],shown=[];const effects=new BattleEffects({playSE:name=>sounds.push(name)});effects.attack=async event=>shown.push(event.knockout);await effects.run([{type:'attack',knockout:false},{type:'attack',knockout:true},{type:'turn'}]);assert.deepEqual(sounds,['attack','ko','draw']);assert.deepEqual(shown,[false,true]);});
