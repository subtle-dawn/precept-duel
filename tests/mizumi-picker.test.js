import test from 'node:test';
import assert from 'node:assert/strict';
import {battle,abilityTargetView} from '../js/ui.js';
import {createGame} from '../js/game.js';
import {makeCard} from '../js/cards.js';
test('first phase instructs target selection and keeps hand overlay cancellable',()=>{const s=createGame(),a=s.players[0];a.sp=100;a.field=[makeCard('red'),makeCard('blue')];const html=battle(s,{targeting:true,target:null});assert(html.includes('色を変えるフィールドのカードを選んでください'));assert(html.includes('class="hand-area"'));assert(html.includes('data-action="cancel-ability"'));assert(!html.includes('data-action="choose-ability-color"'));const cards=[...html.matchAll(/<button class="card ([^"]*)"[^>]*data-field=/g)];assert.equal(cards.length,2);for(const card of cards)assert(card[1].includes('highlight'));assert.equal(a.sp,100);});
test('second phase offers exactly six named color circles without old confirm or select controls',()=>{const html=abilityTargetView({target:'chosen'});assert(html.includes('変える色を選んでください'));assert.equal((html.match(/data-action="choose-ability-color"/g)||[]).length,6);for(const id of ['red','blue','green','yellow','purple','pink'])assert(html.includes(`data-color="${id}"`));assert(!html.includes('<select'));assert(!html.includes('confirm-ability'));const cleared=abilityTargetView({target:null});assert(!cleared.includes('ability-color-options'));});
