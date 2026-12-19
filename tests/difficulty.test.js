import test from 'node:test';
import assert from 'node:assert/strict';
import {createGame,playCard} from '../js/game.js';
import {makeCard} from '../js/cards.js';
import {applyDifficulty,actionWarnings,difficultyMarkup} from '../js/difficulty.js';
import {ruleLimit} from '../js/rules.js';
import {battle} from '../js/ui.js';

test('LP assist grants only the player 150 LP and retains the correct maximum after damage',()=>{
 const s=createGame();applyDifficulty(s,{boostLp:true});
 assert.equal(s.players[0].hp,150);assert.equal(s.players[0].maxHp,150);assert.equal(s.players[1].hp,100);
 s.players[0].hp-=15;
 assert(battle(s,{}).includes('135 / 150'));assert(battle(s,{}).includes('width:90%'));
 applyDifficulty(s,{boostLp:true});assert.equal(s.players[0].hp,135);
 const retry=createGame();applyDifficulty(retry,{boostLp:true});assert.equal(retry.players[0].hp,150);
 const normal=createGame();applyDifficulty(normal,{boostLp:false});assert.equal(normal.players[0].hp,100);
 assert(difficultyMarkup({boostLp:true}).includes('name="boostLp" checked'));
});

test('three-precept setting applies to both players and retires the oldest real card on fourth addition',()=>{
 const s=createGame(),rules=['ban-red','ban-blue','ban-green','ban-yellow'];
 applyDifficulty(s,{reduceRules:true,warnViolations:true});
 for(const id of rules){const actor=s.players[s.active],card=makeCard('purple',id);actor.hand=[card];assert(playCard(s,s.active,card.id,'rule'));}
 assert.equal(ruleLimit(s),3);assert.deepEqual(s.rules,rules.slice(1));
 assert.equal(s.discard.length,1);assert.equal(s.discard[0].ruleId,'ban-red');
 assert.equal(Object.keys(s.ruleCards).length,3);
 assert(battle(s,{}).includes('3 / 3'));
 s.players[0].effects.smoke=3;assert(battle(s,{}).includes('?/3'));
});
test('unchecked rule limit keeps normal five-precept behavior and settings stay local to each match',()=>{
 const s=createGame(),other=createGame();applyDifficulty(s,{reduceRules:true,warnViolations:false});
 assert.equal(ruleLimit(s),3);assert.equal(ruleLimit(other),5);
 applyDifficulty(s,{reduceRules:false,warnViolations:false});assert.equal(ruleLimit(s),5);
});
test('placement, precept addition and overwrite warnings use their own rule conditions and never mutate state',()=>{
 const s=createGame(),actor=s.players[0];applyDifficulty(s,{reduceRules:true,warnViolations:true});
 s.rules=['ban-red','small-hand'];const card=makeCard('red','same');actor.hand=[card];
 const before=JSON.stringify(s);
 assert.deepEqual(actionWarnings(s,card.id,'place'),['赤の禁戒']);
 assert.deepEqual(actionWarnings(s,card.id,'rule'),['欠乏の禁戒']);
 assert.equal(JSON.stringify(s),before);
 actor.field=['blue','green','yellow','purple','pink','blue'].map(color=>makeCard(color));
 s.rules=['same'];
 const blue=makeCard('blue','same');actor.hand=[blue];
 assert.deepEqual(actionWarnings(s,blue.id,'replace',actor.field[1].id),['反復の禁戒']);
 assert.deepEqual(actionWarnings(s,blue.id,'replace',actor.field[2].id),[]);
});
test('automatic attack violations are warned, immunity preserves warning, smoke and disabled hints hide it',()=>{
 const s=createGame(),actor=s.players[0];applyDifficulty(s,{reduceRules:false,warnViolations:true});
 const card=makeCard('red');actor.field=[makeCard('red'),makeCard('red')];actor.hand=[card];actor.previous.attacked=true;s.rules=['repeat-attack'];
 assert.deepEqual(actionWarnings(s,card.id,'place'),['連撃の禁戒']);
 actor.effects.immunity=2;assert.deepEqual(actionWarnings(s,card.id,'place'),['連撃の禁戒']);
 actor.effects.smoke=2;assert.deepEqual(actionWarnings(s,card.id,'place'),[]);
 actor.effects.smoke=0;s.difficulty.warnViolations=false;assert.deepEqual(actionWarnings(s,card.id,'place'),[]);
});
test('warning preview never inspects the opponent hand or deck',()=>{
 const s=createGame();applyDifficulty(s,{reduceRules:false,warnViolations:true});
 const card=s.players[0].hand[0];
 Object.defineProperty(s,'deck',{get(){throw Error('hidden deck');}});
 Object.defineProperty(s.players[1],'hand',{get(){throw Error('hidden hand');}});
 assert.doesNotThrow(()=>actionWarnings(s,card.id,'place'));
});
test('difficulty form exposes both requested checkboxes and explicit confirmation',()=>{
 const html=difficultyMarkup();assert(html.includes('これで対戦する'));assert(html.includes('有効な戒律の数を３つに減らす'));assert(html.includes('戒律違反になる行動を赤で示す'));
 assert.equal((html.match(/checked/g)||[]).length,3);
 assert(!difficultyMarkup({reduceRules:false,warnViolations:false}).includes('checked'));
});
