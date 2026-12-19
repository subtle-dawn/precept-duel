import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {createGame,ability,playCard} from '../js/game.js';
import {FREE_BGM_LABELS,applyFreeOptions,normalizeFreeOptions,freeOptionsView,DEFAULT_FREE_OPTIONS} from '../js/free-options.js';
import {ruleLimit} from '../js/rules.js';
import {BGM_TRACKS} from '../js/audio.js';
import {battle} from '../js/ui.js';
test('free options set both LP maxima and rule cap without affecting another match',()=>{
 const state=createGame();applyFreeOptions(state,{...DEFAULT_FREE_OPTIONS,hp:333,maxRules:11});
 assert.deepEqual(state.players.map(p=>[p.hp,p.maxHp]),[[333,333],[333,333]]);
 assert.equal(ruleLimit(state),11);assert.equal(ruleLimit(createGame()),5);
 assert(battle(state,{}).includes('333 / 333'));
 const normalized=normalizeFreeOptions({...DEFAULT_FREE_OPTIONS,hp:-1,maxRules:99,bgm:'invalid',background:'invalid'});
 assert.equal(normalized.hp,1);assert.equal(normalized.maxRules,11);assert.equal(normalized.bgm,'auto');assert.equal(normalized.background,'none');
});
test('abilities OFF prevents both normal and forced activation and AP gain',()=>{
 const state=createGame('maki','maki');applyFreeOptions(state,{...DEFAULT_FREE_OPTIONS,abilities:false});
 for(const index of [0,1]){state.active=index;state.players[index].sp=100;assert(!ability(state,index));assert(!ability(state,index,{},true));state.players[index].sp=0;assert(playCard(state,index,state.players[index].hand[0].id,'place'));assert.equal(state.players[index].sp,0);}
});
test('BGM dropdown covers every configured asset and free options expose required controls',()=>{
 const html=freeOptionsView(DEFAULT_FREE_OPTIONS);
 for(const [id,path] of Object.entries(BGM_TRACKS)){assert(existsSync(path));assert.equal(html.includes(`value="${id}"`),!!FREE_BGM_LABELS[id]);}
 for(const name of ['bgm','background','hp','maxRules','abilities'])assert(html.includes(`name="${name}"`));
 assert(html.includes('max="11"'));
});
