import test from 'node:test';
import assert from 'node:assert/strict';
import {createGame,ability,attack} from '../js/game.js';
import {makeCard} from '../js/cards.js';
import {ROLE_DEFS,findRoles} from '../js/roles.js';
import {CONFIG} from '../js/config.js';
import {character} from '../js/characters.js';

test('Maki adds 10 to every role for either player, and consumes the effect once',()=>{
 for(const index of [0,1])for(const role of ROLE_DEFS){
  const state=createGame('maki','maki');state.active=index;
  const actor=state.players[index],opponent=state.players[1-index];
  actor.sp=100;assert(ability(state,index));
  const colors={A:'red',B:'blue',C:'green',D:'yellow',E:'purple',F:'pink'};
  actor.field=[...role.pattern].map(letter=>makeCard(colors[letter]));
  assert(attack(state,index,findRoles(actor.field).find(item=>item.id===role.id).key));
  const hit=state.events.find(event=>event.type==='attack');
  assert.equal(hit.damage,role.damage+10);assert.equal(opponent.hp,100-role.damage-10);
  assert(!actor.effects.power);assert.equal(actor.stats.damage,role.damage+10);
 }
 assert.equal(CONFIG.powerBonus,10);
 assert(character('maki').description.includes('＋10'));
 assert(!character('maki').description.includes('2倍'));
});
