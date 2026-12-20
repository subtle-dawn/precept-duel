import test from 'node:test';
import assert from 'node:assert/strict';
import {opponentList,storySelection} from '../js/menu.js';
import {storyOpponents} from '../js/story.js';
const badges=html=>(html.match(/class="story-clear-check"/g)||[]).length;
test('cleared stories get badges; character badge requires all six opponents',()=>{
 const progress={asin:['maki']};
 assert.equal(badges(opponentList('asin',progress,'maki')),1);
 assert.equal(badges(storySelection('asin',progress)),0);
 progress.asin=storyOpponents('asin');
 assert.equal(badges(opponentList('asin',progress,'maki')),6);
 assert.equal(badges(storySelection('asin',progress)),1);
 assert.equal(badges(storySelection('asin',{})),0);
});
