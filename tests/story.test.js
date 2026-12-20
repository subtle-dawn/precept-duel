import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {loadStory,canStartStory} from '../js/story.js';
import {parseScenario,SCENE_BACKGROUNDS,canContinueScenario} from '../js/scenario.js';
import {result} from '../js/ui.js';
import {createGame} from '../js/game.js';
import {renderRuby} from '../js/text.js';
import {dialogueView,storySelection,scenarioArt,speakerMarkup,updateStoryAvailability} from '../js/menu.js';

test('scenario victories offer rematch and explicit progression, but losses and free matches do not',()=>{
 const state=createGame();
 for(const mode of ['tutorial','story','free'])for(const winner of [0,1,'draw']){
  state.winner=winner;const html=result(state,mode),next=winner===0&&mode!=='free';
  assert(html.includes('再戦する'));
  assert.equal(html.includes('data-action="result-next"'),next);
  assert.equal(html.includes('data-action="home"'),!next);
  assert.equal(canContinueScenario(mode,winner),next);
 }
});

test('supplied Asin vs Maki story retains background, internal thoughts, sound and every spoken line',async()=>{
 const chapter=await loadStory('asin',async path=>({ok:true,text:async()=>readFileSync(path,'utf8')}));
 assert.equal(chapter.player,'asin');assert.equal(chapter.opponent,'maki');
 assert(chapter.opening.length>25);assert.equal(chapter.ending.length,12);
 assert.equal(chapter.ending[10].speaker,'キット');
 assert.equal(chapter.ending[10].kind,'speech');
 assert.equal(chapter.ending[11].text,'おや、もう大会が始まっているようですね？');
 assert.equal(chapter.ending[11].expression,'はてな');
 assert(scenarioArt('asin',chapter.ending[11].expression).endsWith('question.png'));
 assert(chapter.opening.some(line=>line.kind==='thought'));
 assert(chapter.opening.some(line=>line.kind==='sound'&&line.text==='ガッ'));
 assert(chapter.opening.every(line=>line.background==='church'));
 assert(existsSync(SCENE_BACKGROUNDS.church));
 for(const line of [...chapter.opening,...chapter.ending]){
  if(line.speaker)assert(existsSync(scenarioArt(line.speaker==='惡'?'asin':'maki',line.expression)));
 }
 const html=dialogueView(chapter.opening[0],0,chapter.opening.length,{lines:chapter.opening,cast:['asin','maki']});
 assert(html.includes('in_church.png'));assert(html.includes('demo-stage--duo'));
 assert(html.includes('<rt>マキ</rt>'));assert(html.includes('<rt>アシン</rt>'));
 assert(html.includes('character/asin/normal.png'));assert(html.includes('character/maki/normal.png'));
});
test('ruby attaches to the intended kanji or Latin word and escapes all source HTML',()=>{
 const html=renderRuby('ゲーム・戒律決闘《プリセプト・デュエル》とLP《ライフポイント》');
 assert(html.includes('ゲーム・<ruby>戒律決闘<rp>'));
 assert(html.includes('<rt>プリセプト・デュエル</rt>'));assert(html.includes('<ruby>LP<rp>'));
 assert.equal((html.match(/<ruby>/g)||[]).length,2);
 const escaped=renderRuby('<script>alert(1)</script>｜惡《<img>》');
 assert(!escaped.includes('<script>'));assert(!escaped.includes('<img>'));assert(escaped.includes('&lt;img&gt;'));
 assert(speakerMarkup('魔').includes('<rt>マキ</rt>'));
});
test('only completed story chapter can start and character changes update the start button',async()=>{
 assert(canStartStory('asin'));assert(!canStartStory('hisado'));assert(!canStartStory('maki'));
 assert(!/data-action="story-start"[^>]*disabled/.test(storySelection('asin')));
 assert(storySelection('maki').includes('data-action="story-choose"'));assert(!storySelection('maki').includes('data-opponent='));
 const button={},status={},root={querySelector:selector=>selector.includes('story-start')?button:status};
 updateStoryAvailability(root,'maki');assert(button.disabled);assert(status.textContent.includes('準備中'));
 updateStoryAvailability(root,'asin');assert(!button.disabled);assert.equal(status.textContent,'惡 VS 魔');
 await assert.rejects(loadStory('maki'),/準備中/);
 await assert.rejects(loadStory('asin',async()=>({ok:false})),/読み込めません/);
});
test('expression assets, thoughts and dialogue background survive scene parsing',()=>{
 const lines=parseScenario('教会内\n惡（ああ）にっこり\nガッ\n魔「えっ」あせり');
 assert.equal(lines[0].kind,'thought');assert.equal(lines[1].kind,'sound');assert.equal(lines[2].expression,'あせり');
 assert(scenarioArt('asin','影').endsWith('shadow.png'));
 assert(scenarioArt('maki','おしとやか').endsWith('demure.png'));
 assert(dialogueView(lines[0],0,3).includes('（ああ）'));
});
