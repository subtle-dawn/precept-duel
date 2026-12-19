import test from 'node:test';
import assert from 'node:assert/strict';
import {storyOpponents,unlockedOpponent,clearStory,readProgress} from '../js/story.js';
test('opponents follow church then character order and exclude the player',()=>{
 assert.deepEqual(storyOpponents('asin'),['maki','hisado','mizumi','hakuto','samina','rehashir']);
 assert.deepEqual(storyOpponents('hakuto'),['mizumi','samina','asin','maki','hisado','rehashir']);
});
test('winning unlocks exactly the next opponent, progress is independent and persists',()=>{
 const progress={};let saved;const storage={setItem(key,value){saved=value;},getItem(){return saved;}};
 assert(unlockedOpponent('asin','maki',progress));assert(!unlockedOpponent('asin','hisado',progress));
 assert(!clearStory(progress,'asin','hisado',storage));
 assert(clearStory(progress,'asin','maki',storage));
 assert(unlockedOpponent('asin','hisado',progress));assert(!unlockedOpponent('asin','mizumi',progress));
 assert(!unlockedOpponent('maki','hisado',progress));
 assert.deepEqual(readProgress(storage),progress);
 clearStory(progress,'asin','maki',storage);assert.equal(progress.asin.length,1);
});
