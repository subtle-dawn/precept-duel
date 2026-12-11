import test from 'node:test';
import assert from 'node:assert/strict';
import {resolveDrop} from '../js/input.js';
import {createGame,playCard} from '../js/game.js';
import {makeCard} from '../js/cards.js';
test('tap selection resolves placement and precept addition through common rules',()=>{const s=createGame(),card=s.players[0].hand[0];assert.deepEqual(resolveDrop(s,card.id,'place'),{type:'place',targetId:null});assert.deepEqual(resolveDrop(s,card.id,'rule'),{type:'rule',targetId:null});s.rules=[card.ruleId];assert.equal(resolveDrop(s,card.id,'rule'),null);assert.equal(resolveDrop(s,'missing','place'),null);});
test('full-field tap can target own replacement card but never CPU field or grave',()=>{const s=createGame(),a=s.players[0];a.field=['red','blue','green','yellow','purple','red'].map(c=>makeCard(c));s.players[1].field=[makeCard('blue')];const id=a.hand[0].id;assert.equal(resolveDrop(s,id,'place'),null);assert.equal(resolveDrop(s,id,'discard'),null);assert.equal(resolveDrop(s,id,'replace',s.players[1].field[0].id),null);const move=resolveDrop(s,id,'replace',a.field[2].id);assert(move);assert(playCard(s,0,id,move.type,move.targetId));assert.equal(s.active,1);});
test('tap actions lock during CPU turn or after match',()=>{const s=createGame(),id=s.players[0].hand[0].id;s.active=1;assert.equal(resolveDrop(s,id,'place'),null);s.active=0;s.winner=1;assert.equal(resolveDrop(s,id,'place'),null);s.winner=null;s.players[0].turn.used=true;assert.equal(resolveDrop(s,id,'place'),null);});
