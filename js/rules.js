import { COLORS,CONFIG } from './config.js?v=20261221-18';
export const ruleLimit=state=>state.difficulty?.reduceRules?Math.min(CONFIG.easyMaxRules,state.options?.maxRules??CONFIG.maxRules):(state.options?.maxRules??CONFIG.maxRules);
export const RULES = [
 ...COLORS.map((c,i)=>({id:`ban-${c.id}`,name:`${c.name}の禁戒`,description:`${c.name}色のカードを配置してはならない。`,check:ctx=>ctx.type==='place'&&ctx.card.color===c.id})),
 {id:'same',name:'反復の禁戒',description:'同色を連続して配置してはならない。',check:c=>c.type==='place'&&c.actor.field[c.position===undefined?c.actor.field.length-1:c.position-1]?.color===c.card.color},
 {id:'different',name:'変転の禁戒',description:'異なる色を連続して配置してはならない。',check:c=>c.type==='place'&&(c.position===undefined?c.actor.field.length>0:c.position>0)&&c.actor.field[c.position===undefined?c.actor.field.length-1:c.position-1].color!==c.card.color},
 {id:'repeat-rule',name:'連託の禁戒',description:'自分の2ターン連続で戒律を追加してはならない。',check:c=>c.type==='rule'&&c.actor.previous.addedRule},
 {id:'small-hand',name:'欠乏の禁戒',description:'自分のフィールドが2枚以下の場合、戒律を追加してはならない。',check:c=>c.type==='rule'&&c.actor.field.length<=2},
 {id:'crowded',name:'群集の禁戒',description:'配置前のフィールドが5枚以上なら配置してはならない。',check:c=>c.type==='place'&&c.actor.field.length>=5},
 {id:'repeat-attack',name:'連撃の禁戒',description:'自分の2ターン連続で攻撃してはならない。',check:c=>c.type==='attack'&&c.actor.previous.attacked}
];
export const ruleById=id=>RULES.find(r=>r.id===id);
export function violations(state,actor,type,card,active=state.rules,position){return active.map(ruleById).filter(r=>r?.check({state,actor,type,card,position}));}
