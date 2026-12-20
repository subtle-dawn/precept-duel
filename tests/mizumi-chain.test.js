import test from 'node:test';
import assert from 'node:assert/strict';
import {createGame,ability,playCard} from '../js/game.js';
import {makeCard} from '../js/cards.js';
test('Mizumi color change attacks both links and a following placement can still attack',()=>{
 const s=createGame('mizumi'),a=s.players[0];a.sp=100;
 a.field=['red','red','blue','green','blue','red'].map(c=>makeCard(c));
 ability(s,0,{cardId:a.field[3].id,color:'blue'});
 assert.deepEqual(s.events.filter(e=>e.type==='attack').map(e=>e.damage),[10,10]);
 assert.equal(s.players[1].hp,80);
 a.field=['green','green'].map(c=>makeCard(c));a.hand=[makeCard('green')];
 playCard(s,0,a.hand[0].id,'place');
 assert.equal(s.players[1].hp,70);
 assert.equal(s.events.filter(e=>e.type==='attack').length,3);
});
