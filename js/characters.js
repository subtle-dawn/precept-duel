import { CONFIG,COLORS } from './config.js?v=20261220-29';
export const CHARACTERS = [
 {id:'asin',image:'assets/images/temporary/asin.png',mark:'惡',name:'アシン',ability:'免罪',description:'自分の次の3ターン、違反ダメージを無効化する。',weights:{role:1,future:1,rule:1}},
 {id:'maki',image:'assets/images/temporary/maki.png',mark:'魔',name:'マキ',ability:'怪力',description:`次の役による攻撃ダメージを＋${CONFIG.powerBonus}する。`,weights:{role:1.6,future:1.15}},
 {id:'hisado',image:'assets/images/temporary/hisado.png',mark:'煙',name:'ヒサド',ability:'煙幕',description:'相手の次の3ターン、戒律一覧を隠す。',weights:{rule:1.4}},
 {id:'mizumi',image:'assets/images/temporary/mizumi.png',mark:'淫',name:'ミズミ',ability:'色仕掛け',description:'自分の場の1枚を好きな色へ変更する。',weights:{role:1.35,future:1.3,rule:.7}},
 {id:'hakuto',image:'assets/images/temporary/hakuto.png',mark:'酔',name:'ハクト',ability:'酩酊',description:'相手の手札の色をランダムに変える。',weights:{random:9}},
 {id:'samina',image:'assets/images/temporary/samina.png',mark:'蔑',name:'サミナ',ability:'断罪',description:'相手の次の3ターン、違反ダメージを2倍にする。',weights:{rule:1.5}}
];
export const character=id=>CHARACTERS.find(c=>c.id===id);
export function hasActiveAbility(actor,opponent){switch(actor.character){case 'samina':return (opponent?.effects.judgment??0)>0;case 'hisado':return (opponent?.effects.smoke??0)>0;case 'maki':return !!actor.effects.power;case 'asin':return actor.effects.immunity>0;default:return false;}}
export function activeAbilityLabel(actor,opponent){if(!hasActiveAbility(actor,opponent))return '';switch(actor.character){case 'samina':return `残り${opponent.effects.judgment}ターン`;case 'hisado':return `残り${opponent.effects.smoke}ターン`;case 'asin':return `残り${actor.effects.immunity}ターン`;case 'maki':return '次の攻撃まで';default:return '';}}
export function applyAbility(state,index,target={}){const a=state.players[index],b=state.players[1-index];switch(a.character){case 'mizumi':{const card=a.field.find(c=>c.id===target.cardId);if(!card||!COLORS.some(c=>c.id===target.color))return false;card.color=target.color;break;}case 'samina':b.effects.judgment=CONFIG.duration;break;case 'hakuto':b.hand.forEach(c=>c.color=COLORS[Math.floor(Math.random()*COLORS.length)].id);break;case 'hisado':b.effects.smoke=CONFIG.duration;break;case 'maki':a.effects.power=true;break;case 'asin':a.effects.immunity=CONFIG.duration+1;break;default:return false;}return true;}
