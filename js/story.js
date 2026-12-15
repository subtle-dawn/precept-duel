import {parseScenario} from './scenario.js?v=20261215-21';

export const STORY_CHAPTERS={asin:{player:'asin',opponent:'maki',title:'惡 VS 魔',path:'scenario/01_惡/01_VS魔/'}};
export const canStartStory=id=>!!STORY_CHAPTERS[id];
export const STORY_DESCRIPTIONS={
 asin:'聖ラファエル教会の神父。普段は穏やかだが、怒ると怖い。',
 maki:'聖ラファエル教会の助祭。問題児だが惡のことが大好き。',
 hisado:'聖ラファエル教会の助祭。人間界に煙草を広めた罪を償うために聖職者になった。',
 mizumi:'聖マリア・マグダラ教会の神父。男性の時と女性の時がある。',
 hakuto:'聖マリア・マグダラ教会の助祭。人間界で数々の人々をアルコール依存症にした罪を償うために聖職者になった。',
 samina:'聖マリア・マグダラ教会の助祭。とても真面目だが、不良にとても厳しい。'
};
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
