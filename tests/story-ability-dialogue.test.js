import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {StoryAbilityDialogue} from '../js/story-ability-dialogue.js';
import {BattleEffects} from '../js/effects.js';
import {loadStory} from '../js/story.js';
const lines=[{speaker:'魔',text:'シナリオのセリフ'}];
test('only first enemy activation speaks in story; rematches reset it',async()=>{
 const shown=[];
 const dialogue=new StoryAbilityDialogue((line,done)=>{shown.push(line);queueMicrotask(done);return done;});
 await dialogue.beforeAbility({index:1},'free',lines);
 await dialogue.beforeAbility({index:1},'tutorial',lines);
 await dialogue.beforeAbility({index:0},'story',lines);
 assert.deepEqual(shown,[]);
 await dialogue.beforeAbility({index:1},'story',lines);
 await dialogue.beforeAbility({index:1},'story',lines);
 assert.deepEqual(shown,lines);
 dialogue.reset();await dialogue.beforeAbility({index:1},'story',lines);
 assert.equal(shown.length,2);
});
test('dialogue precedes magic and reveal; cancellation stops pending events',async()=>{
 const calls=[];let next;
 const dialogue=new StoryAbilityDialogue((line,done)=>{calls.push('dialogue');next=done;return done;});
 const effects=new BattleEffects({playSE:name=>calls.push(name)});
 effects.beforeAbility=event=>dialogue.beforeAbility(event,'story',lines);
 effects.ability=async()=>calls.push('reveal');
 const task=effects.run([{type:'ability',index:1}]);
 assert.deepEqual(calls,['dialogue']);next();await task;
 assert.deepEqual(calls,['dialogue','magic','reveal']);
 dialogue.reset();calls.length=0;
 const cancelled=effects.run([{type:'ability',index:1}]);
 effects.cancel();dialogue.cancel();await cancelled;
 assert.deepEqual(calls,['dialogue']);
});
test('cancelling multiline dialogue does not open another panel',async()=>{
 const shown=[];
 const dialogue=new StoryAbilityDialogue((line,done)=>{shown.push(line);return done;});
 const task=dialogue.beforeAbility({index:1},'story',[...lines,...lines]);
 dialogue.cancel();await task;assert.equal(shown.length,1);
});
test('battle scenario files supply enemy quotes separately from ending',async()=>{
 for(const [id,speaker,text] of [['maki','魔','ヤッちゃうわよ～♡'],['hisado','煙','これに耐えられるかな？'],['mizumi','淫','ふふっ♡　私から目を離しちゃダメですよ♡']]){
  const chapter=await loadStory('asin',async path=>({ok:true,text:async()=>readFileSync(path,'utf8')}),id);
  assert.deepEqual(chapter.abilityLines,[{speaker,text}]);assert(chapter.ending.length>0);
 }
});
