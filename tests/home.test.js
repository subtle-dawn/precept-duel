import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {selection,battle,result,title} from '../js/ui.js';
import {CHARACTERS} from '../js/characters.js';
import {createGame} from '../js/game.js';
test('cached entry modules can still import title and render the new home',()=>{assert.equal(title(),selection('asin','asin'));});
test('home selection uses requested labels and all character image assets',()=>{const html=selection('mizumi','hisado');assert(!html.includes('キャラクターを選んでください'));assert(html.includes('<h3>YOU</h3>'));assert(html.includes('<h3>CPU</h3>'));assert(!html.includes('CHOOSE YOUR ANGEL'));for(const ch of CHARACTERS){assert(existsSync(ch.image));assert(html.includes(`src="${ch.image}"`));}assert.equal((html.match(/data-character=/g)||[]).length,12);});
test('battle uses selected character images and result returns home',()=>{const s=createGame('mizumi','hisado'),html=battle(s,{});assert(html.includes('src="assets/images/character/mizumi/normal.png"'));assert(html.includes('src="assets/images/character/hisado/normal.png"'));assert(!html.includes('angel-silhouette'));s.winner=0;assert(result(s).includes('data-action="home">ホームへ戻る'));});
