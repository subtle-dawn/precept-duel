import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {loadStory,unlockedOpponent} from '../js/story.js';
import {scenarioArt} from '../js/menu.js';
import {SCENE_BACKGROUNDS} from '../js/scenario.js';
test('Asin vs Mizumi unlocks after both church matches and loads monastery, carnival and expressions',async()=>{
 const chapter=await loadStory('asin',async path=>({ok:true,text:async()=>readFileSync(path,'utf8')}),'mizumi');
 assert.equal(chapter.opponent,'mizumi');assert.equal(chapter.bgm,'carnival');assert.equal(chapter.opening.length,18);assert.equal(chapter.ending.length,7);
 assert(!unlockedOpponent('asin','mizumi',{asin:['maki']}));assert(unlockedOpponent('asin','mizumi',{asin:['maki','hisado']}));
 assert(existsSync(SCENE_BACKGROUNDS.monastery));
 for(const line of [...chapter.opening,...chapter.ending]){assert.equal(line.background,'monastery');if(line.speaker==='淫')assert(existsSync(scenarioArt('mizumi',line.expression)));}
});
