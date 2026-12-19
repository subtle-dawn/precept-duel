import {CONFIG} from './config.js?v=20261220-29';
import {playCard} from './game.js?v=20261220-29';
import {parseScenario} from './scenario.js?v=20261220-29';

export const TUTORIAL_PATH='scenario/00_チュートリアル/';
export function parseDialogue(source){return source.split(/\r?\n/).map(line=>line.trim()).filter(Boolean).flatMap(line=>{
 const match=line.match(/^([惡魔煙淫酔蔑])「(.*)」(.*)$/);
 return match?[{speaker:match[1],text:match[2],expression:match[3].trim()}]:[];
});}
export async function loadTutorial(fetcher=fetch){
 const names=['01_開始','02_チュートリアル内容','03_終了'];
 const files=await Promise.all(names.map(async name=>{const response=await fetcher(TUTORIAL_PATH+name,{cache:'no-cache'});if(!response.ok)throw Error(`シナリオを読み込めません：${name}`);return response.text();}));
 const content={opening:parseScenario(files[0]),lesson:parseDialogue(files[1]),ending:parseScenario(files[2])};
 if(!content.opening.length||!content.ending.length)throw Error('開始・終了シナリオにセリフがありません。');
 tutorialSteps(content.lesson);
 return content;
}

// Tutorial instructions are explicit actions, never inferred from rendered text.
export function tutorialSteps(lines){
 const speech=(prefix,extra={})=>{const line=lines.find(line=>line.text.startsWith(prefix));if(!line)throw Error(`チュートリアルのセリフがありません：${prefix}`);return {...line,action:'next',...extra};};
 const action=(type,text,target)=>({action:type,text,target});
 return [
  speech('ふむ、カードは'),speech('手札は',{target:'hand'}),speech('フィールドには',{target:'field'}),
  speech('ふむ、フィールドに',{roles:true}),
  action('select','一番左の手札を押してください。','left'),action('place','自分のフィールドを押して配置してください。','field'),
  speech('ん？　なにやら'),action('inspect','一番左の手札を長押ししてください。','left'),
  speech('ふむ、戒律が',{action:'close',target:'close'}),
  speech('なるほど。カードに'),action('select','一番左の手札を押してください。','left'),
  action('rule','戒律一覧を押して追加してください。','rules'),
  speech('どれどれ、'),speech('戒律は５つ'),speech('６つ目が追加されたら'),speech('なるほど。ではフィールドは'),
  speech('ああ、好きなカードで',{setup:'overwrite'}),
  action('select','桃の手札を押してください。','left'),
  action('replace','右端の赤いフィールドカードを押して、桃で上書きしてください。','replace'),
  speech('役が完成すると'),speech('ん？　LP'),speech('ふむふむ、'),speech('100ポイントで'),speech('私のアビリティは'),
  action('ability','APを100にしました。免罪のアビリティボタンを押してください。','ability'),
  speech('おお、３ターン'),speech('これなら'),speech('それでは、実践練習'),
  speech('……おっと、難易度設定'),
  {action:'difficulty',text:'難易度を選んで「これで対戦する」を押してください。'},
  {action:'free',text:'ここからは自由に決闘してください。'}
 ];
}

function take(state,predicate){const position=state.deck.findIndex(predicate);if(position<0)throw Error('チュートリアル用カードが不足しています。');return state.deck.splice(position,1)[0];}
function swapHand(state,actor,index,predicate){if(predicate(actor.hand[index]))return;const match=actor.hand.findIndex((card,i)=>i!==index&&predicate(card));if(match>=0){[actor.hand[index],actor.hand[match]]=[actor.hand[match],actor.hand[index]];return;}const replacement=take(state,predicate);state.deck.push(actor.hand[index]);actor.hand[index]=replacement;}

export class TutorialGuide {
 constructor(content){this.steps=tutorialSteps(content.lesson);this.index=0;this.prepared=-1;}
 get step(){return this.steps[this.index];}
 get free(){return this.step.action==='free';}
 initialize(state){
  swapHand(state,state.players[0],0,card=>card.color==='red');
  swapHand(state,state.players[0],1,card=>card.ruleId==='repeat-attack');
  swapHand(state,state.players[1],0,card=>card.color==='blue');
  swapHand(state,state.players[1],1,card=>card.color==='green');
 }
 prepare(state){
  if(state.active!==0||state.winner!==null||this.prepared===this.index)return;
  this.prepared=this.index;
  if(this.step.setup==='overwrite'){
   const actor=state.players[0];state.discard.push(...actor.field.splice(0));
   actor.field=['red','blue','green','yellow','purple','red'].map(color=>take(state,card=>card.color===color));
   swapHand(state,actor,0,card=>card.color==='pink');
  }
  if(this.step.action==='ability')state.players[0].sp=CONFIG.spMax;
 }
 advance(action){if(this.step.action!==action||this.free)return false;this.index++;return true;}
 canSelect(state,id){return this.free||this.step.action==='select'&&state.players[0].hand[0]?.id===id;}
 canInspect(state,id,kind){return this.free||kind==='card'&&this.step.action==='inspect'&&state.players[0].hand[0]?.id===id;}
 canPlay(state,id,type,targetId){
  if(this.free)return true;
  if(id!==state.players[0].hand[0]?.id)return false;
  if(this.step.action==='place')return type==='place'&&!targetId;
  if(this.step.action==='rule')return type==='rule';
  return this.step.action==='replace'&&type==='place'&&targetId===state.players[0].field[5]?.id;
 }
 played(){return this.advance(this.step.action);}
 canAbility(){return this.free||this.step.action==='ability';}
 cpuTurn(state){const actor=state.players[1];return playCard(state,1,actor.hand[0].id,'place',actor.field.length===CONFIG.maxField?actor.field[0].id:null);}
}

export function tutorialOutcome(winner){return winner===0?'ending':'result';}
