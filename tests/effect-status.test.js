import test from 'node:test';
import assert from 'node:assert/strict';
import {createGame,ability,endTurn} from '../js/game.js';
import {activeAbilityLabel} from '../js/characters.js';
import {battle} from '../js/ui.js';
test('timed effects count down on caster button and omit target-side badges',()=>{for(const id of ['samina','hisado','asin']){const s=createGame(id),a=s.players[0],b=s.players[1];a.sp=100;ability(s,0);assert.equal(activeAbilityLabel(a,b),id==='asin'?'残り4ターン':'残り3ターン');const html=battle(s,{});assert(!html.includes('status-effects'));assert(html.includes(`<span class="ability-active-label">${activeAbilityLabel(a,b)}</span>`));a.turn.used=true;endTurn(s,0);b.turn.used=true;endTurn(s,1);assert.equal(activeAbilityLabel(a,b),id==='asin'?'残り3ターン':'残り2ターン');}});
test('power has an attack condition rather than invented turn count',()=>{const s=createGame('maki'),a=s.players[0];assert.equal(activeAbilityLabel(a,s.players[1]),'');a.sp=100;ability(s,0);assert.equal(activeAbilityLabel(a,s.players[1]),'次の攻撃まで');});
