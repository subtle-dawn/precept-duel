import {captureGauges,restoreGauges} from './gauge-animation.js?v=20261221-18';
import {StoryAbilityDialogue} from './story-ability-dialogue.js?v=20261221-18';
import {storyChapter} from './story.js?v=20261221-18';
import {DEFAULT_FREE_OPTIONS,freeOptionsView,applyFreeOptions,normalizeFreeOptions} from './free-options.js?v=20261221-18';
import {SCENE_BACKGROUNDS} from './scenario.js?v=20261221-18';
import {storyOpponents,readProgress,unlockedOpponent,clearStory,canStartStory} from './story.js?v=20261221-18';
import {canContinueScenario} from './scenario.js?v=20261221-18';
import {DEFAULT_DIFFICULTY,applyDifficulty,actionWarnings,installDifficultyPicker} from './difficulty.js?v=20261221-18';
import {ruleLimit} from './rules.js?v=20261221-18';
import {loadStory} from './story.js?v=20261221-18';
import {renderRuby} from './text.js?v=20261221-18';
import {loadTutorial,TutorialGuide} from './tutorial.js?v=20261221-18';
import {installTutorialHints} from './tutorial-hints.js?v=20261221-18';
import {homeMenu,storySelection,dialogueView,tutorialPanel,markTutorial,updateStoryAvailability,opponentList,storyOpponentScreen} from './menu.js?v=20261221-18';
import {installOrientation} from './orientation.js?v=20261221-18';
import {installCardInspector} from './card-inspector.js?v=20261221-18';
import {resolveDrop} from './input.js?v=20261221-18';
import {CONFIG,COLORS} from './config.js?v=20261221-18';
import {createGame,playCard,ability,finish,log} from './game.js?v=20261221-18';
import {cpuTurn,evaluateActions} from './cpu.js?v=20261221-18';
import {makeCard} from './cards.js?v=20261221-18';
import {selection,updateSelection,battle,result,help} from './ui.js?v=20261221-18';
import {AudioManager} from './audio.js?v=20261221-18';
import {BattleEffects,initialFields} from './effects.js?v=20261221-18';
const app=document.querySelector('#app'),audio=new AudioManager();
const effects=new BattleEffects(audio);
const abilityDialogue=new StoryAbilityDialogue();
effects.beforeAbility=event=>abilityDialogue.beforeAbility(event,mode,storyContent?.abilityLines);
const tutorialHints=installTutorialHints();
let revision=0;let freeOptions={...DEFAULT_FREE_OPTIONS};
const storyProgress=readProgress();let storyOpponent='maki';
function syncStoryList(){const area=app.querySelector('.story-match-selection');if(!area)return;area.querySelector('.story-opponents-slot').innerHTML=opponentList(storyPlayer,storyProgress,storyOpponent);const button=area.querySelector('[data-action="story-start"]');button.disabled=!unlockedOpponent(storyPlayer,storyOpponent,storyProgress)||!canStartStory(storyPlayer,storyOpponent);const status=area.querySelector('.story-pending');if(status)status.textContent=button.disabled?'対戦相手を選択してください。未配信のシナリオは準備中です。':'選択した相手とのストーリーを始めます。';}

let screen='home',player='asin',cpu='asin',storyPlayer='asin',state=null,timer=null;
let mode='free',tutorial=null,tutorialContent=null,demoLines=[],demoIndex=0,demoEnding=false,loadError='',navigation=0,storyContent=null;
const view={difficulty:{...DEFAULT_DIFFICULTY},difficultyPending:false,card:null,role:null,target:null,color:'red',targeting:false,auto:false,debug:new URLSearchParams(location.search).get('debug')==='1',evaluations:[]};
const difficultyPicker=installDifficultyPicker(settings=>{if(screen!=='battle')return;applyDifficulty(state,settings);view.difficulty={...settings};view.difficultyPending=false;tutorial?.advance('difficulty');render();});
const inspector=installCardInspector(app,{getCard:id=>(!tutorial||tutorial.canInspect(state,id,'card'))?state?.players[0].hand.find(card=>card.id===id):null,getRule:id=>(!tutorial||tutorial.free)&&state&&!state.players[0].effects.smoke&&state.rules.includes(id)?id:null,canInspect:()=>!view.difficultyPending&&screen==='battle'&&state?.active===0&&!view.animating&&!view.auto,onOpen:(card,kind,dialog)=>{if(tutorial?.advance('inspect')){const note=document.createElement('p');note.className='tutorial-inspector-note';note.innerHTML=renderRuby(tutorial.step.text);dialog.querySelector('button').before(note);dialog.querySelector('button').setAttribute('data-tutorial-hint','▼押す');}},onClose:()=>{if(tutorial?.advance('close'))render();}});
const orientation=installOrientation({onChange:blocked=>{if(blocked)inspector.close(true);syncDifficulty(blocked);scheduleCpu();}});
function syncDifficulty(blocked=orientation.blocked){difficultyPicker.sync(screen==='battle'&&view.difficultyPending&&!blocked&&!view.animating,view.difficulty);}
document.querySelector('#rule-help').innerHTML=help();
function scheduleCpu(){clearTimeout(timer);timer=null;if(screen==='battle'&&!view.difficultyPending&&!orientation.blocked&&!view.animating&&(state.active===1||view.auto))timer=setTimeout(()=>{timer=null;view.evaluations=tutorial&&!tutorial.free?(tutorial.cpuTurn(state),[]):cpuTurn(state,state.active);view.card=null;view.role=null;render();},view.auto?250:CONFIG.cpuDelay);}
async function render(){
 abilityDialogue.cancel();
 inspector.close();clearTimeout(timer);const current=++revision;effects.cancel();effects.captureOrigins();
 const events=screen==='battle'?state.events.splice(0):[];
 view.abilityPlayers=events.find(e=>e.abilityBefore)?.abilityBefore||null;view.hands={};for(const event of events)if(event.handBefore&&!view.hands[event.index])view.hands[event.index]=event.handBefore;view.lp={};for(const event of events)if(event.lpBefore!==undefined){const target=event.type==='attack'?1-event.index:event.index;if(view.lp[target]===undefined)view.lp[target]=event.lpBefore;}view.counts=events.find(e=>e.countsBefore)?.countsBefore||null;view.pendingDraws=new Set(events.filter(e=>e.type==='turn'&&e.card).map(e=>e.card.id));view.animating=events.length>0;view.rules=events.find(e=>e.rulesBefore)?.rulesBefore||null;view.fields=initialFields(events);

 const paint=()=>{
 const previousGauges=captureGauges(app);
  document.body.classList.toggle('in-result',screen==='result');
  document.body.classList.toggle('in-battle',screen==='battle');
  document.body.classList.toggle('in-home',!['battle','result'].includes(screen));
  document.body.classList.toggle('in-menu',['home','free-options'].includes(screen));
  document.body.classList.toggle('in-story',['story','story-opponents'].includes(screen));
  document.body.classList.toggle('in-demo',screen==='demo');
  document.body.classList.toggle('with-scenario-background',screen==='battle'&&(['tutorial','story'].includes(mode)||mode==='free'&&freeOptions.background!=='none'));
  app.setAttribute('aria-label',({home:'ホーム',select:'フリー対戦 キャラクター選択',story:'ストーリー キャラクター選択','story-opponents':'ストーリー選択',demo:'シナリオ',battle:mode==='tutorial'?'チュートリアル対戦':mode==='story'?'ストーリー対戦':'フリー対戦',result:'リザルト'})[screen]||'シナリオ読み込み');
  orientation.setActive(screen==='battle');
  app.style.backgroundImage=screen==='battle'&&mode==='free'&&freeOptions.background!=='none'?"linear-gradient(#0d101655,#0d101655),url('"+SCENE_BACKGROUNDS[freeOptions.background]+"')":'';
  if(screen==='battle'&&mode==='story'){const background=SCENE_BACKGROUNDS[storyContent.opening[0].background];if(background)app.style.backgroundImage="linear-gradient(#0d101655,#0d101655),url('"+background+"')";}
  if(screen==='battle'&&tutorial&&!view.animating){tutorial.prepare(state);if(tutorial.step.action==='difficulty')view.difficultyPending=true;}
  if(state){effects.maxRules=ruleLimit(state);effects.hpLimits=state.players.map(player=>player.maxHp??CONFIG.hp);}
  app.innerHTML=screen==='home'?homeMenu():screen==='free-options'?freeOptionsView(freeOptions):screen==='select'?selection(player,cpu):screen==='story'?storySelection(storyPlayer,storyProgress):screen==='story-opponents'?storyOpponentScreen(storyPlayer,storyProgress,storyOpponent):screen==='demo'?dialogueView(demoLines[demoIndex],demoIndex,demoLines.length,{lines:demoLines,cast:mode==='story'?[storyContent.player,storyContent.opponent]:['asin']}):screen==='loading'?'<p class="mode-message" role="status">シナリオを読み込んでいます…</p>':screen==='load-error'?'<section class="mode-message"><p role="alert"></p><button data-action="retry-scenario">再試行</button><button class="quiet" data-action="home">ホームへ戻る</button></section>':screen==='result'?result(state,mode):battle(state,view)+(tutorial&&!view.animating&&state.active===0&&state.winner===null?tutorialPanel(tutorial):'');
  if(screen==='battle')restoreGauges(app,previousGauges);
  if(screen==='load-error')app.querySelector('p').textContent=loadError;
  if(screen==='battle'){syncTargets();if(tutorial&&!view.animating&&state.active===0)markTutorial(app,tutorial);}
  if(screen==='story-opponents')syncStoryList();
  tutorialHints.refresh();
  syncDifficulty();
 };
 paint();
 effects.afterAbility=async event=>{if(event.abilityAfter){view.abilityPlayers=event.abilityAfter;paint();const gauges=app.querySelectorAll('.profile-gauges');await Promise.all([...gauges].map(node=>effects.animate(node,[{opacity:1},{opacity:1}],500,{keepDuration:true})));}};
 if(events.length)await effects.run(events);
 if(current!==revision)return;
 view.abilityPlayers=null;view.animating=false;view.fields=null;view.rules=null;view.pendingDraws=null;view.counts=null;view.lp=null;view.hands=null;
 if(state&&screen==='battle'&&state.winner!==null){if(mode==='story'&&state.winner===0)clearStory(storyProgress,storyContent.player,storyContent.opponent);screen='result';audio.stopBGM();document.body.classList.remove('in-battle');}
 paint();
 scheduleCpu();
}
function start(){abilityDialogue.reset();state=createGame(mode==='tutorial'?'asin':mode==='story'?storyContent.player:player,mode==='tutorial'?'asin':mode==='story'?storyContent.opponent:cpu);if(mode==='free')applyFreeOptions(state,freeOptions);tutorial=mode==='tutorial'?new TutorialGuide(tutorialContent):null;if(tutorial)tutorial.initialize(state);screen='battle';view.difficultyPending=mode!=='tutorial';orientation.setActive(true);void orientation.enter();Object.assign(view,{card:null,role:null,target:null,targeting:false,auto:false,evaluations:[]});if(mode==='free'&&freeOptions.bgm==='none')audio.stop();else audio.play(mode==='free'&&freeOptions.bgm!=='auto'?freeOptions.bgm:mode==='tutorial'?'asin':mode==='story'?storyContent.opponent:cpu);render();}

function goHome(){navigation++;screen='home';mode='free';tutorial=null;view.auto=false;audio.stop();render();}
async function enterTutorial(){
 const request=++navigation;mode='tutorial';tutorial=null;view.auto=false;audio.playDemo();screen='loading';render();
 try{const content=await loadTutorial();if(request!==navigation)return;tutorialContent=content;demoLines=content.opening;demoIndex=0;demoEnding=false;screen='demo';render();}
 catch(error){if(request!==navigation)return;audio.stopBGM();loadError=error.message;screen='load-error';render();}
}
async function enterStory(id=storyPlayer){
 const request=++navigation;mode='story';tutorial=null;view.auto=false;audio.play(storyChapter(id,storyOpponent)?.bgm||'demo');screen='loading';render();
 try{if(!unlockedOpponent(id,storyOpponent,storyProgress))throw Error('この対戦相手はまだ解禁されていません。');const content=await loadStory(id,fetch,storyOpponent);if(request!==navigation)return;storyContent=content;demoLines=content.opening;demoIndex=0;demoEnding=false;screen='demo';render();}
 catch(error){if(request!==navigation)return;audio.stopBGM();loadError=error.message;screen='load-error';render();}
}
function playPlayerCard(id,type,targetId=null){
 if(tutorial&&!tutorial.canPlay(state,id,type,targetId))return false;
 if(!playCard(state,0,id,type,targetId))return false;
 if(tutorial&&!tutorial.free)tutorial.played();
 return true;
}
function cast(force=false){const a=state.players[state.active];if(a.character==='mizumi'){if(!a.field.length){log(state,'色仕掛けには自分のフィールドのカードが必要です。');return;}if(force){ability(state,state.active,{cardId:a.field[0].id,color:COLORS[(COLORS.findIndex(c=>c.id===a.field[0].color)+1)%6].id},true);}else{view.target=null;view.targeting=true;}}else ability(state,state.active,{},force);}

app.addEventListener('click',e=>{if(view.animating||view.difficultyPending||orientation.blocked)return;const zone=e.target.closest('[data-drop]');if(zone&&!view.targeting&&view.card&&canDrag()){const action=resolveDrop(state,view.card,zone.dataset.drop,zone.dataset.field);if(action&&playPlayerCard(view.card,action.type,action.targetId)){Object.assign(view,{card:null,target:null,targeting:false});render();return;}}const el=e.target.closest('button');if(!el||el.disabled||view.animating)return;
 if(el.dataset.character){if(el.dataset.side==='story')storyPlayer=el.dataset.character;else if(el.dataset.side==='player')player=el.dataset.character;else cpu=el.dataset.character;updateSelection(app,el.dataset.character,el.dataset.side);if(el.dataset.side==='story'){storyOpponent=storyOpponents(storyPlayer).find(id=>!storyProgress[storyPlayer]?.includes(id))||storyOpponents(storyPlayer)[0];updateStoryAvailability(app,storyPlayer);syncStoryList();}return;}
 if(el.dataset.card&&screen==='battle'&&state.active===0&&!view.auto){if(tutorial&&!tutorial.canSelect(state,el.dataset.card))return;const guided=!!tutorial&&!tutorial.free;view.card=view.card===el.dataset.card?null:el.dataset.card;app.querySelectorAll('[data-card]').forEach(card=>{const selected=card.dataset.card===view.card;card.classList.toggle('selected',selected);card.setAttribute('aria-pressed',String(selected));});syncTargets();if(guided){tutorial.advance('select');render();}return;}
 if(el.dataset.field&&screen==='battle'&&state.active===0&&!view.auto&&view.targeting&&state.players[0].field.some(c=>c.id===el.dataset.field)){view.target=view.target===el.dataset.field?null:el.dataset.field;render();return;}
 if(el.dataset.role){view.role=el.dataset.role;render();return;}
 if(el.dataset.opponent&&screen==='story-opponents'){if(unlockedOpponent(storyPlayer,el.dataset.opponent,storyProgress)){storyOpponent=el.dataset.opponent;syncStoryList();}return;}
 const action=el.dataset.action;
 if(action==='close-demo-item'&&screen==='demo'){el.closest('.demo-item-popup')?.remove();return;}
 if(action==='help'){document.querySelector('#rules-dialog').showModal();return;}
 if(action==='home'){goHome();return;}
 if(action==='free'||action==='select'){navigation++;mode='free';tutorial=null;screen='select';render();return;}
 if(action==='story'){navigation++;mode='story';tutorial=null;screen='story';render();return;}
 if(action==='tutorial'){void enterTutorial();return;}
 if(action==='story-choose'){storyOpponent=storyOpponents(storyPlayer).find(id=>!storyProgress[storyPlayer]?.includes(id))||storyOpponents(storyPlayer)[0];screen='story-opponents';render();return;}
 if(action==='story-back'){screen='story';render();return;}
 if(action==='story-start'&&screen==='story-opponents'){void enterStory();return;}
 if(action==='retry-scenario'){if(mode==='story')void enterStory();else void enterTutorial();return;}
 if((action==='demo-next'||action==='demo-skip')&&screen==='demo'){if(action!=='demo-skip'&&demoIndex<demoLines.length-1){demoIndex++;render();}else if(demoEnding){tutorial=null;storyPlayer=mode==='story'?storyContent.player:'asin';screen=mode==='story'?'story-opponents':'story';storyOpponent=storyOpponents(storyPlayer).find(id=>!storyProgress[storyPlayer]?.includes(id))||storyOpponents(storyPlayer)[0];mode='story';audio.stopBGM();render();}else start();return;}
 if(action==='tutorial-next'&&screen==='battle'&&tutorial){tutorial.advance('next');render();return;}
 if(action==='result-next'&&screen==='result'&&canContinueScenario(mode,state.winner)){demoLines=(mode==='story'?storyContent:tutorialContent).ending;demoIndex=0;demoEnding=true;screen='demo';audio.play(mode==='story'?(storyContent.bgm||'demo'):'demo');render();return;}
 if(action==='start'&&mode==='free'&&screen==='select'){screen='free-options';render();return;}
 if(action==='free-options-back'){screen='select';render();return;}
 if(action==='free-options-start'){const form=app.querySelector('#free-options-form');if(!form.reportValidity())return;const values=new FormData(form);freeOptions=normalizeFreeOptions({bgm:values.get('bgm'),background:values.get('background'),hp:values.get('hp'),maxRules:values.get('maxRules'),abilities:values.has('abilities'),warnViolations:values.has('warnViolations')});start();return;}
 if(action==='start'||action==='reset'){start();return;}
 if(screen!=='battle')return;
 if(action==='debug-win'&&view.debug){view.auto=false;state.players[1].hp=0;finish(state);render();return;}
 if(tutorial&&!tutorial.free&&action!=='ability')return;
 if(action?.startsWith('debug-')){const i=Number(document.querySelector('#debug-player').value),a=state.players[i],rule=document.querySelector('#debug-rule').value;
 if(action==='debug-stats'){a.hp=Math.max(0,Number(document.querySelector('#debug-hp').value)||0);a.sp=Math.max(0,Math.min(CONFIG.spMax,Number(document.querySelector('#debug-sp').value)||0));finish(state);}
 if(action==='debug-card')a.hand.push(makeCard(document.querySelector('#debug-color').value,rule));
 if(action==='debug-rule-add'&&!state.rules.includes(rule)){state.rules.push(rule);if(state.rules.length>ruleLimit(state)){const retired=state.rules.shift();if(state.ruleCards[retired])state.discard.push(state.ruleCards[retired]);delete state.ruleCards[retired];}}
 if(action==='debug-rule-remove'){state.rules=state.rules.filter(id=>id!==rule);if(state.ruleCards[rule])state.discard.push(state.ruleCards[rule]);delete state.ruleCards[rule];}
 if(action==='debug-ability')cast(true);
 }else if(action==='auto'){view.auto=!view.auto;}else if(state.active===0&&!view.auto){



 if(action==='ability'){if(tutorial&&!tutorial.canAbility())return;view.card=null;cast();if(tutorial&&!tutorial.free)tutorial.advance('ability');}
 if(action==='choose-ability-color'&&view.target){if(ability(state,0,{cardId:view.target,color:el.dataset.color})){view.targeting=false;view.target=null;}}
 if(action==='cancel-ability'){if(view.target)view.target=null;else view.targeting=false;}
 }if(view.debug&&state.winner===null)view.evaluations=evaluateActions(state,state.active);render();
});
document.querySelector('#brand').addEventListener('click',e=>{e.preventDefault();goHome();});
document.querySelector('#settings-open').addEventListener('click',()=>document.querySelector('#settings-dialog').showModal());
document.querySelectorAll('[data-close]').forEach(b=>b.addEventListener('click',()=>b.closest('dialog').close()));
document.querySelector('#volume').addEventListener('input',e=>audio.setVolume(e.target.value));
document.querySelector('#mute').addEventListener('change',e=>audio.mute(e.target.checked));
render();

let draggedCard=null,draggedFrom=null;
function canDrag(){return !view.difficultyPending&&(!tutorial||tutorial.free||['place','rule','replace'].includes(tutorial.step.action))&&!view.targeting&&!orientation.blocked&&screen==='battle'&&state?.winner===null&&state.active===0&&!view.auto&&!view.animating&&!state.players[0].turn.used;}
function validDrop(type,zone){const id=draggedCard||view.card;return canDrag()&&!!resolveDrop(state,id,type,zone?.dataset.field)&&(!tutorial||tutorial.canPlay(state,id,type==='replace'?'place':type,type==='replace'?zone?.dataset.field:null));}
function syncTargets(){if(screen!=='battle')return;app.querySelectorAll('[data-drop]').forEach(zone=>{
 const available=validDrop(zone.dataset.drop,zone);zone.classList.toggle('drop-available',available);
 const warnings=available?actionWarnings(state,draggedCard||view.card,zone.dataset.drop,zone.dataset.field):[];
 zone.classList.toggle('drop-violation',warnings.length>0);
 if(warnings.length)zone.setAttribute('aria-description','戒律違反：'+warnings.join('・'));else zone.removeAttribute('aria-description');
 });}
function clearDrop(){app.querySelectorAll('.drop-active,.drop-available,.drop-violation,.dragging').forEach(el=>el.classList.remove('drop-active','drop-available','drop-violation','dragging'));}
app.addEventListener('dragstart',e=>{if(e.defaultPrevented)return;const card=e.target.closest('[data-card]');if(!card||!canDrag()){e.preventDefault();return;}draggedFrom='hand';draggedCard=card.dataset.card;e.dataTransfer.setData('text/plain',draggedCard);e.dataTransfer.effectAllowed='move';card.classList.add('dragging');syncTargets();});
app.addEventListener('dragover',e=>{const zone=e.target.closest('[data-drop]');if(zone&&validDrop(zone.dataset.drop,zone)){e.preventDefault();e.dataTransfer.dropEffect='move';zone.classList.add('drop-active');}});
app.addEventListener('dragleave',e=>{const zone=e.target.closest('[data-drop]');if(zone&&!zone.contains(e.relatedTarget))zone.classList.remove('drop-active');});
app.addEventListener('dragend',()=>{draggedCard=null;draggedFrom=null;clearDrop();syncTargets();});
app.addEventListener('drop',e=>{const zone=e.target.closest('[data-drop]');if(!zone)return;e.preventDefault();const valid=validDrop(zone.dataset.drop,zone),id=draggedCard;draggedCard=null;draggedFrom=null;clearDrop();if(valid&&e.dataTransfer.getData('text/plain')===id&&playPlayerCard(id,zone.dataset.drop==='replace'?'place':zone.dataset.drop,zone.dataset.drop==='replace'?zone.dataset.field:null)){Object.assign(view,{card:null,role:null,target:null,targeting:false});render();}});

document.querySelector('#header-help').addEventListener('click',()=>document.querySelector('#rules-dialog').showModal());
document.querySelector('#header-title').addEventListener('click',goHome);
