import test from 'node:test';
import assert from 'node:assert/strict';
import {createGame,playCard,ability} from '../js/game.js';
import {makeCard} from '../js/cards.js';
import {battle} from '../js/ui.js';
const cards=colors=>colors.map(c=>makeCard(c));
test('playing a card attacks automatically then ends the turn',()=>{
 const s=createGame(),a=s.players[0];a.field=cards(['red','red']);a.hand=cards(['red']);
 assert(playCard(s,0,a.hand[0].id,'place'));assert.equal(s.players[1].hp,90);assert.equal(a.field.length,0);assert.equal(s.active,1);assert.equal(a.sp,20);assert.equal(a.stats.roles,1);
});
test('automatic attack picks highest damage and stops on lethal damage',()=>{
 const s=createGame(),a=s.players[0];a.field=cards(['red','red','red','blue','green','yellow','purple','pink']);a.hand=[makeCard('red','same')];s.players[1].hp=40;
 playCard(s,0,a.hand[0].id,'rule');assert.equal(a.stats.damage,40);assert.equal(s.winner,0);assert.equal(s.active,0);assert.equal(s.turn,1);
});
test('invalid drops preserve hand and turn; fatal penalty prevents auto attack',()=>{
 const s=createGame(),a=s.players[0];s.rules=['same'];a.hand=[makeCard('red','same')];
 assert(!playCard(s,0,a.hand[0].id,'rule'));assert.equal(a.hand.length,1);assert.equal(s.active,0);
 s.rules=['ban-red'];a.hp=15;a.field=cards(['red','red']);playCard(s,0,a.hand[0].id,'place');assert.equal(s.winner,1);assert.equal(s.players[1].hp,100);assert.equal(s.turn,1);
});
test('color-changing ability triggers an immediate attack without ending turn',()=>{
 const s=createGame('mizumi'),a=s.players[0];a.field=cards(['red','blue','red']);a.sp=100;
 ability(s,0,{cardId:a.field[1].id,color:'red'});assert.equal(s.players[1].hp,90);assert.equal(s.active,0);assert(!a.turn.used);assert.equal(a.field.length,0);
});
test('battle has drop targets, simplified cards and LP with no manual action controls',()=>{
 const html=battle(createGame(),{});assert(html.includes('data-drop="place"'));assert(html.includes('data-drop="rule"'));assert(html.includes('draggable="true"'));assert(html.includes('>LP<'));
 for(const name of ['place','rule','attack','end'])assert(!html.includes(`data-action="${name}"`));
 assert(!html.includes('class="hint"'));assert(!html.includes('class="symbol"'));assert(!html.includes('class="rule-name"'));assert(html.includes('rule-description'));assert(html.indexOf('ability-button')<html.lastIndexOf('>LP<'));
});
