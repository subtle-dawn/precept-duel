import test from 'node:test';
import assert from 'node:assert/strict';
import {createGame,ability,attack,endTurn} from '../js/game.js';
import {hasActiveAbility} from '../js/characters.js';
import {battle} from '../js/ui.js';
import {makeCard} from '../js/cards.js';
test('lasting effects keep status but spending SP removes charge glow',()=>{for(const id of ['samina','hisado','maki','asin'])for(const index of [0,1]){const s=createGame(id,id);s.active=index;const a=s.players[index],b=s.players[1-index];assert(!hasActiveAbility(a,b));a.sp=100;assert(ability(s,index));assert(hasActiveAbility(a,b),id);assert(!hasActiveAbility(b,a),id);const buttons=[...battle(s,{}).matchAll(/<button class="quiet ability-button"([^>]+)>/g)];const active=buttons[index][1];assert(active.includes('data-active="true"'));assert(active.includes('data-charged="false"'));if(index===1)assert(active.includes('disabled'));}});
test('instant abilities have no ongoing glow',()=>{for(const id of ['mizumi','hakuto']){const s=createGame(id),a=s.players[0];a.sp=100;a.field=[makeCard('red')];ability(s,0,{cardId:a.field[0].id,color:'blue'});assert(!hasActiveAbility(a,s.players[1]));}});
test('power glow ends on consumption and timed glow ends on expiry',()=>{const s=createGame('maki'),a=s.players[0],b=s.players[1];a.sp=100;ability(s,0);a.field=[makeCard('red'),makeCard('red'),makeCard('red')];attack(s,0,'trinity-0');assert(!hasActiveAbility(a,b));const t=createGame('samina');t.players[0].sp=100;ability(t,0);for(let i=0;i<6;i++){t.players[t.active].turn.used=true;endTurn(t,t.active);}assert(!hasActiveAbility(t.players[0],t.players[1]));});
