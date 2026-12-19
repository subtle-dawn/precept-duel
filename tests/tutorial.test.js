import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {loadTutorial,parseDialogue,TutorialGuide,TUTORIAL_PATH,tutorialOutcome} from '../js/tutorial.js';
import {createGame,playCard,ability} from '../js/game.js';
import {applyDifficulty} from '../js/difficulty.js';
import {homeMenu,storySelection,dialogueView,scenarioArt} from '../js/menu.js';

const load=()=>loadTutorial(async path=>({ok:true,text:async()=>readFileSync(path,'utf8')}));
test('scenario loader reads the three supplied UTF-8 files and separates stage directions',async()=>{
 const content=await load();
 assert.equal(content.opening.length,10);assert.equal(content.ending.length,2);
 assert.deepEqual(content.opening.slice(0,6).map(line=>line.background),['earth','earth','outsideChurch','outsideChurch','outsideChurch','outsideChurch']);
 assert(content.opening.slice(0,6).every(line=>line.kind==='narration'));
 assert(content.opening.slice(6).every(line=>line.background==='church'&&line.speaker==='惡'));
 const openingHtml=dialogueView(content.opening[0],0,content.opening.length,{lines:content.opening,cast:['asin']});
 assert(openingHtml.includes('earth.png'));assert(!openingHtml.includes('class="demo-actor'));
 assert.equal(content.lesson.length,21);
 assert.deepEqual(parseDialogue('惡「ん？」はてな\nフィールドを押す'),[{speaker:'惡',text:'ん？',expression:'はてな'}]);
 assert.equal(content.ending[1].text,'それではうちの部下たちにもやり方を教えてあげましょう');
 assert.equal(content.ending[1].expression,'にっこり');
 assert(dialogueView(content.ending[1],1,2).includes('asin_nikkori.png'));
});
test('missing scenarios report a recoverable loading error',async()=>{
 await assert.rejects(loadTutorial(async()=>({ok:false})),/シナリオを読み込めません/);
});
test('guided tutorial reaches free play using real card, role, turn and ability rules',async()=>{
 const content=await load();
 for(let run=0;run<20;run++){
  const state=createGame('asin','asin'),guide=new TutorialGuide(content);
  guide.initialize(state);
  const count=()=>state.deck.length+state.discard.length+state.rules.length+state.players.reduce((sum,p)=>sum+p.hand.length+p.field.length,0);
  const initial=count();let actions=0,inspectCount=0,replaceCount=0;
  while(!guide.free){
   assert(++actions<60);assert.equal(state.active,0);guide.prepare(state);
   const action=guide.step.action,a=state.players[0],card=a.hand[0];
   assert.equal(guide.canPlay(state,card.id,'rule'),action==='rule');
   if(action==='next'||action==='close'){assert(guide.advance(action));}
   else if(action==='select'){assert(guide.canSelect(state,card.id));assert(!guide.canSelect(state,a.hand[1].id));guide.advance(action);}
   else if(action==='inspect'){assert(guide.canInspect(state,card.id,'card'));assert(!guide.canInspect(state,a.hand[1].id,'card'));inspectCount++;guide.advance(action);}
   else if(action==='ability'){assert.equal(a.sp,100);assert(ability(state,0));assert.equal(a.sp,0);assert(a.effects.immunity>0);guide.advance(action);}
   else if(action==='difficulty'){applyDifficulty(state,{reduceRules:true,warnViolations:true});guide.advance(action);assert.equal(state.difficulty.reduceRules,true);}
   else {
    const type=action==='rule'?'rule':'place',target=action==='replace'?a.field[5].id:null;
    assert(guide.canPlay(state,card.id,type,target));
    if(action==='replace'){assert.equal(a.field.length,6);assert.equal(card.color,'pink');assert(!guide.canPlay(state,card.id,'place',a.field[0].id));replaceCount++;}
    assert(playCard(state,0,card.id,type,target));guide.played();
    assert.equal(state.active,1);assert(guide.cpuTurn(state));assert.equal(state.active,0);
    if(action==='rule')assert(state.rules.includes('repeat-attack'));
    if(action==='replace'){assert.equal(a.stats.roles,1);assert.equal(state.players[1].hp,60);assert.equal(a.field.length,0);}
   }
   assert.equal(state.winner,null);assert.equal(count(),initial);
   const cards=[...state.deck,...state.discard,...Object.values(state.ruleCards),...state.players.flatMap(p=>[...p.hand,...p.field])];
   assert.equal(new Set(cards.map(card=>card.id)).size,cards.length);
   state.events=[];
  }
  assert.equal(inspectCount,1);assert.equal(replaceCount,1);
  assert(guide.canSelect(state,state.players[0].hand[2].id));assert(guide.canAbility());
 }
});
test('victory alone unlocks ending and a new guide restarts all tutorial instructions',async()=>{
 assert.equal(tutorialOutcome(0),'ending');assert.equal(tutorialOutcome(1),'result');assert.equal(tutorialOutcome('draw'),'result');
 const content=await load(),old=new TutorialGuide(content);old.advance('next');
 const retry=new TutorialGuide(content);assert.equal(retry.index,0);assert.equal(retry.step.text,content.lesson[0].text);
});
test('home has three mode buttons, story selects only the player, dialogue uses supplied art',()=>{
 const home=homeMenu();for(const name of ['チュートリアル','ストーリー','フリー対戦'])assert(home.includes(name));
 const story=storySelection('asin');assert.equal((story.match(/data-character=/g)||[]).length,6);assert(!story.includes('data-side="cpu"'));assert(story.includes('惡 VS 魔'));assert(storySelection('maki').includes('準備中'));
 assert(dialogueView({speaker:'惡',text:'<テスト>',expression:'はてな'},0,2).includes('&lt;テスト&gt;'));
 assert.equal(scenarioArt('asin','はてな'),'assets/images/temporary/asin_hatena.png');
 assert.equal(scenarioArt('asin','にっこり'),'assets/images/temporary/asin_nikkori.png');
 assert.equal(TUTORIAL_PATH,'scenario/00_チュートリアル/');
});
