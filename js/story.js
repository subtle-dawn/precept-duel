import {parseScenario} from './scenario.js?v=20261222-1';
import {CHARACTERS} from './characters.js?v=20261222-1';
export function storyOpponents(id){const church=id=>['asin','maki','hisado'].includes(id)?0:1;return CHARACTERS.filter(ch=>ch.id!==id).sort((a,b)=>(church(a.id)!==church(id))-(church(b.id)!==church(id))).map(ch=>ch.id).concat('rehashir');}
export function readProgress(storage=globalThis.localStorage){try{return JSON.parse(storage?.getItem('precept-duel-story-progress')||'{}')||{};}catch{return {};}}
export function unlockedOpponent(id,opponent,progress){const order=storyOpponents(id),index=order.indexOf(opponent);return index>=0&&order.slice(0,index).every(other=>progress[id]?.includes(other));}
export function clearStory(progress,id,opponent,storage=globalThis.localStorage){if(!unlockedOpponent(id,opponent,progress))return false;progress[id]=[...new Set([...(progress[id]||[]),opponent])];try{storage?.setItem('precept-duel-story-progress',JSON.stringify(progress));}catch{}return true;}

export const STORY_CHAPTERS={asin:{player:'asin',opponent:'maki',title:'惡 VS 魔',path:'scenario/01_惡/01_VS魔/'}};
export const ADDITIONAL_STORY_CHAPTERS=[{player:'asin',opponent:'hisado',title:'惡 VS 煙',path:'scenario/01_惡/02_VS煙/'},{player:'asin',opponent:'mizumi',title:'惡 VS 淫',path:'scenario/01_惡/03_VS淫/',bgm:'carnival'},{player:'asin',opponent:'hakuto',title:'惡 VS 酔',path:'scenario/01_惡/04_VS酔/',bgm:'carnival'}];
export const storyChapter=(id,opponent)=>[...Object.values(STORY_CHAPTERS),...ADDITIONAL_STORY_CHAPTERS].find(ch=>ch.player===id&&ch.opponent===opponent);
export const canStartStory=(id,opponent=storyOpponents(id)[0])=>!!storyChapter(id,opponent);
export function parseAbilityDialogue(source){
 return source.split(/\r?\n/).flatMap(raw=>{
  const match=raw.trim().match(/^([惡魔煙淫酔蔑])のアビリティ発動前セリフ「(.*)」$/);
  return match?[{speaker:match[1],text:match[2]}]:[];
 });
}
export const STORY_DESCRIPTIONS={
 asin:'聖ラファエル教会の神父。普段は穏やかだが、怒ると怖い。',
 maki:'聖ラファエル教会の助祭。問題児だが惡のことが大好き。',
 hisado:'聖ラファエル教会の助祭。人間界に煙草を広めた罪を償うために聖職者になった。',
 mizumi:'聖マリア・マグダラ教会の神父。男性の時と女性の時がある。',
 hakuto:'聖マリア・マグダラ教会の助祭。人間界で数々の人々をアルコール依存症にした罪を償うために聖職者になった。',
 samina:'聖マリア・マグダラ教会の助祭。とても真面目だが、不良にとても厳しい。'
};
export async function loadStory(id,fetcher=fetch,opponent=storyOpponents(id)[0]){
 const chapter=storyChapter(id,opponent);if(!chapter)throw Error('このキャラクターのストーリーは準備中です。');
 const [opening,abilityLines,ending]=await Promise.all(['01_開始','02_対戦中','03_終了'].map(async name=>{
  const response=await fetcher(chapter.path+name,{cache:'no-cache'});
  if(!response.ok)throw Error(`ストーリーを読み込めません：${chapter.title} ${name}`);
  const source=await response.text();
  if(name==='02_対戦中')return parseAbilityDialogue(source);
  const lines=parseScenario(source);
  if(!lines.length)throw Error(`ストーリーにセリフがありません：${name}`);
  return lines;
 }));
 return {...chapter,opening,abilityLines,ending};
}
