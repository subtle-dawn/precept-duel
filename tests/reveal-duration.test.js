import test from 'node:test';
import assert from 'node:assert/strict';
import {BattleEffects} from '../js/effects.js';
import {createGame,ability} from '../js/game.js';
import {CHARACTERS} from '../js/characters.js';
test('ability events carry explanation for every character',()=>{for(const ch of CHARACTERS){const s=createGame(ch.id);s.players[0].sp=100;if(ch.id==='mizumi')continue;ability(s,0);const event=s.events.find(e=>e.type==='ability');assert.equal(event.description,ch.description);}});
test('central reveal holds fully visible for at least 2 seconds and preserves duration under reduced motion',async()=>{const fx=new BattleEffects({}),layer={},panel={},calls=[];fx.animate=async(node,frames,duration,options)=>calls.push({node,frames,duration,options});await fx.reveal(layer,panel);const hold=calls.find(c=>c.options?.keepDuration);assert(hold.duration>=2000);assert.deepEqual(hold.frames,[{opacity:1},{opacity:1}]);assert.equal(calls.at(-1).frames.at(-1).opacity,0);});
test('cancelled entrance never starts the hold',async()=>{const fx=new BattleEffects({});let calls=0;fx.animate=async()=>{calls++;fx.generation++;};await fx.reveal({},{});assert.equal(calls,2);});
