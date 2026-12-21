import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {loadStory,unlockedOpponent,canStartStory} from '../js/story.js';
import {scenarioArt} from '../js/menu.js';
test('Asin vs Hakuto loads monastery scenes, expressions, music and ability dialogue',async()=>{
 const chapter=await loadStory('asin',async path=>({ok:true,text:async()=>readFileSync(path,'utf8')}),'hakuto');
 assert(canStartStory('asin','hakuto'));
 assert(!unlockedOpponent('asin','hakuto',{}));
 assert(unlockedOpponent('asin','hakuto',{asin:['maki','hisado','mizumi']}));
 assert.equal(chapter.bgm,'carnival');
 assert.deepEqual(chapter.abilityLines,[{speaker:'酔',text:'かんぱ～い♡'}]);
 for(const line of [...chapter.opening,...chapter.ending])assert.equal(line.background,'monastery');
 assert(chapter.opening.some(line=>line.kind==='sound'&&line.text==='グビッ'));
 for(const [id,expression,file] of [['hakuto','汗','sweat'],['hakuto','悲しい','sad'],['asin','呆れ','disappointment']]){
  assert(scenarioArt(id,expression).endsWith(file+'.png'));assert(existsSync(scenarioArt(id,expression)));
 }
 assert.equal(chapter.ending.at(-1).text,'こら！！');
});
