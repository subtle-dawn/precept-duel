import { COLORS,CONFIG } from './config.js?v=20261212-13';
import { RULES } from './rules.js?v=20261212-13';
let serial=0;
export function makeCard(color,ruleId=RULES[0].id){return {id:`card-${++serial}`,color,ruleId};}
export function shuffle(list,random=Math.random){for(let i=list.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[list[i],list[j]]=[list[j],list[i]];}return list;}
export function createDeck(){return shuffle(Array.from({length:CONFIG.copies},()=>COLORS.flatMap(c=>RULES.map(r=>makeCard(c.id,r.id)))).flat());}
export function draw(state,actor){if(!state.deck.length&&state.discard.length)state.deck=shuffle(state.discard.splice(0));const card=state.deck.pop();if(card)actor.hand.push(card);return card??null;}
