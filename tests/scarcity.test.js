import test from 'node:test';
import assert from 'node:assert/strict';
import {createGame,playCard} from '../js/game.js';
import {makeCard} from '../js/cards.js';
test('scarcity checks field threshold regardless of hand size',()=>{for(const count of [0,1,2,3])for(const handSize of [1,5]){const s=createGame(),a=s.players[0];s.rules=['small-hand'];a.field=['red','blue','green'].slice(0,count).map(c=>makeCard(c));a.hand=Array.from({length:handSize},()=>makeCard('pink','ban-pink'));playCard(s,0,a.hand[0].id,'rule');assert.equal(a.hp,count<=2?85:100);assert(s.rules.includes('ban-pink'));assert.equal(a.stats.violations,count<=2?1:0);}});
