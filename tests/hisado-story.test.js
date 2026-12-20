import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {loadStory,canStartStory,unlockedOpponent} from '../js/story.js';
import {dialogueView,scenarioArt} from '../js/menu.js';
test('Asin vs Hisado loads the second chapter with exterior, expressions and kit dialogue',async()=>{
 const chapter=await loadStory('asin',async path=>({ok:true,text:async()=>readFileSync(path,'utf8')}),'hisado');
 assert.equal(chapter.opponent,'hisado');assert(canStartStory('asin','hisado'));
 assert(!unlockedOpponent('asin','hisado',{}));assert(unlockedOpponent('asin','hisado',{asin:['maki']}));
 assert.equal(chapter.ending.length,10);assert(chapter.opening.length>30);
 for(const line of [...chapter.opening,...chapter.ending]){assert.equal(line.background,'outsideChurch');assert(!line.text.startsWith('BGM：'));}
 assert(existsSync(scenarioArt('hisado','あせり')));
 const kit=chapter.ending.find(line=>line.speaker==='キット');
 assert(dialogueView(kit,0,1).includes('items/kit.png'));
 assert(chapter.opening.some(line=>line.kind==='sound'&&line.text==='ジャン！'));
});
