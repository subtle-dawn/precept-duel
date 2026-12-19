import {CONFIG,COLORS} from './config.js?v=20261220-29';
import {findRoles} from './roles.js?v=20261220-29';
import {violations,ruleById} from './rules.js?v=20261220-29';
import {character} from './characters.js?v=20261220-29';
import {playCard,ability,endTurn} from './game.js?v=20261220-29';
function cost(s,a,type,card,active,position){return a.effects.immunity?0:violations(s,a,type,card,active,position).length*CONFIG.penalty*(a.effects.judgment?2:1);}
export function evaluateActions(s,index,random=Math.random){
 const a=s.players[index],b=s.players[1-index],w={role:1,future:1,rule:1,random:0,...character(a.character).weights};
 const known=a.effects.smoke?s.rules.filter(()=>random()>.55):s.rules,actions=[];
 for(const card of a.hand)for(const type of ['place','rule']){
  if(type==='rule'&&s.rules.includes(card.ruleId))continue;
  const targets=type==='place'&&a.field.length===CONFIG.maxField?a.field:[null];
  for(const target of targets){
   const position=target?a.field.indexOf(target):undefined;
   const loss=cost(s,a,type,card,known,position);let score=-loss*(a.hp<40?1.8:1.1);
   if(loss>=a.hp)score-=10000;
   if(type==='place'){
    const field=target?a.field.map(c=>c.id===target.id?card:c):[...a.field,card];
    let best=0,remainingLP=a.hp-loss,targetLP=b.hp,hit=0;const simulated=[...field];
    while(remainingLP>0){
     const role=findRoles(simulated).sort((x,y)=>y.damage-x.damage||x.start-y.start)[0];if(!role)break;
     const attackCost=cost(s,a,'attack',undefined,known);remainingLP-=attackCost;best-=attackCost;
     if(remainingLP<=0){best-=10000;break;}
     const damage=role.damage+(a.effects.power&&hit===0?CONFIG.powerBonus:0);hit++;targetLP-=damage;best+=damage*w.role;
     simulated.splice(role.start,role.length);
     if(targetLP<=0){best+=5000;break;}
    }
    score+=best;const tail=field.slice(-6).map(c=>c.color);
    score+=w.future*(new Set(tail).size*1.2+tail.filter(c=>c===card.color).length*1.8);
   }else{
    const r=ruleById(card.ruleId),pressure=p=>COLORS.reduce((n,c)=>n+(r.check({type:'place',actor:p,card:{color:c.id}})?1:0),0)/6;
    score+=w.rule*(pressure(b)*17-pressure(a)*12+2);
    if(card.ruleId==='repeat-attack'&&b.field.length>a.field.length)score+=4;
    if(card.ruleId==='repeat-rule')score+=2;
   }
   score+=(random()-.5)*w.random;actions.push({id:card.id,type,targetId:target?.id??null,score:Number(score.toFixed(2)),penalty:loss});
  }
 }
 return actions.sort((x,y)=>y.score-x.score);
}
export function cpuAbility(s,index){if(s.options?.abilities===false)return;const a=s.players[index];if(a.sp<CONFIG.spMax)return;if(a.character==='mizumi'){let best=null;for(const card of a.field)for(const color of COLORS){const field=a.field.map(c=>c.id===card.id?{...c,color:color.id}:c);const score=Math.max(0,...findRoles(field).map(r=>r.damage));if(!best||score>best.score)best={cardId:card.id,color:color.id,score};}if(best)ability(s,index,best);}else ability(s,index);}
export function cpuTurn(s,index){if(s.winner!==null||s.active!==index)return [];cpuAbility(s,index);if(s.winner!==null)return [];const evaluations=evaluateActions(s,index);if(evaluations[0])playCard(s,index,evaluations[0].id,evaluations[0].type,evaluations[0].targetId);else endTurn(s,index);return evaluations;}
