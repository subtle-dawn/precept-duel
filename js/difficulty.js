import {CONFIG} from './config.js?v=20261221-17';
import {ruleLimit,violations} from './rules.js?v=20261221-17';
import {findRoles} from './roles.js?v=20261221-17';
import {resolveDrop} from './input.js?v=20261221-17';

export const DEFAULT_DIFFICULTY={reduceRules:true,warnViolations:true,boostLp:true};
export function applyDifficulty(state,settings){
 state.difficulty={reduceRules:!!settings.reduceRules,warnViolations:!!settings.warnViolations,boostLp:!!settings.boostLp};
 const player=state.players[0],maxHp=settings.boostLp?CONFIG.easyHp:(state.options?.hp??CONFIG.hp);
 player.hp=Math.max(0,player.hp+maxHp-(player.maxHp??CONFIG.hp));player.maxHp=maxHp;
 while(state.rules.length>ruleLimit(state)){
  const retired=state.rules.shift();if(state.ruleCards[retired])state.discard.push(state.ruleCards[retired]);delete state.ruleCards[retired];
 }
}
// Preview the selected action and its automatic role chain using public state only.
// Immunity still marks a violation, even when its damage is zero.
export function actionWarnings(state,id,type,targetId=null){
 if(!state.difficulty?.warnViolations||state.players[0].effects.smoke)return [];
 const drop=resolveDrop(state,id,type,targetId);if(!drop)return [];
 const actor=state.players[0],card=actor.hand.find(card=>card.id===id),warnings=new Map();
 const position=drop.targetId?actor.field.findIndex(card=>card.id===drop.targetId):undefined;
 let hp=actor.hp,opponentHP=state.players[1].hp;
 const check=(candidate,action,active)=>{
  const broken=violations(state,candidate,action,action==='attack'?undefined:card,active,position);
  for(const rule of broken)warnings.set(rule.id,rule.name);
  if(!actor.effects.immunity)hp-=broken.length*CONFIG.penalty*(actor.effects.judgment?2:1);
 };
 check(actor,drop.type,state.rules);
 if(hp<=0||actor.turn.attacked)return [...warnings.values()];
 const field=drop.type==='rule'?[...actor.field]:drop.targetId?actor.field.map(item=>item.id===drop.targetId?card:item):[...actor.field,card];
 const rules=drop.type==='rule'?[...state.rules,card.ruleId].slice(-ruleLimit(state)):state.rules;
 let power=actor.effects.power;
 while(hp>0&&opponentHP>0){
  const role=findRoles(field).sort((a,b)=>b.damage-a.damage||a.start-b.start)[0];if(!role)break;
  check({...actor,field},'attack',rules);if(hp<=0)break;
  opponentHP-=role.damage+(power?CONFIG.powerBonus:0);power=false;field.splice(role.start,role.length);
 }
 return [...warnings.values()];
}

export function difficultyMarkup(settings=DEFAULT_DIFFICULTY){return `<h2 id="difficulty-title">難易度設定</h2><div class="difficulty-options"><label><input type="checkbox" name="reduceRules" ${settings.reduceRules?'checked':''}>有効な戒律の数を３つに減らす</label><label><input type="checkbox" name="warnViolations" ${settings.warnViolations?'checked':''}>戒律違反になる行動を赤で示す</label><label><input type="checkbox" name="boostLp" ${settings.boostLp?'checked':''}>自分のLPを150にする</label></div><button data-confirm-difficulty>これで対戦する</button>`;}

export function installDifficultyPicker(onConfirm,doc=document){
 const dialog=doc.createElement('dialog');dialog.className='difficulty-dialog';dialog.setAttribute('aria-labelledby','difficulty-title');doc.body.append(dialog);
 dialog.addEventListener('cancel',event=>event.preventDefault());
 dialog.addEventListener('click',event=>{
  if(!event.target.closest('[data-confirm-difficulty]'))return;
  const settings={reduceRules:dialog.querySelector('[name="reduceRules"]').checked,warnViolations:dialog.querySelector('[name="warnViolations"]').checked,boostLp:dialog.querySelector('[name="boostLp"]').checked};
  dialog.close();onConfirm(settings);
 });
 return {sync(required,settings){if(!required){if(dialog.open)dialog.close();return;}if(!dialog.open){dialog.innerHTML=difficultyMarkup(settings);dialog.showModal();}}};
}
