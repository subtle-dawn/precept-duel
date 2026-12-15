import {parseScenario} from './scenario.js?v=20261215-12';

export const STORY_CHAPTERS={asin:{player:'asin',opponent:'maki',title:'惡 VS 魔',path:'scenario/01_惡/01_VS魔/'}};
export const canStartStory=id=>!!STORY_CHAPTERS[id];
export async function loadStory(id,fetcher=fetch){
 const chapter=STORY_CHAPTERS[id];if(!chapter)throw Error('このキャラクターのストーリーは準備中です。');
 const [opening,ending]=await Promise.all(['01_開始','02_終了'].map(async name=>{
  const response=await fetcher(chapter.path+name,{cache:'no-cache'});
  if(!response.ok)throw Error(`ストーリーを読み込めません：${chapter.title} ${name}`);
  const lines=parseScenario(await response.text());
  if(!lines.length)throw Error(`ストーリーにセリフがありません：${name}`);
  return lines;
 }));
 return {...chapter,opening,ending};
}
