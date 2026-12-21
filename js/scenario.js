export const SCENE_BACKGROUNDS={church:'assets/images/background/in_church.png',earth:'assets/images/background/earth.png',outsideChurch:'assets/images/background/outside_church.png',monastery:'assets/images/background/monastery.png'};
export const canContinueScenario=(mode,winner)=>['tutorial','story'].includes(mode)&&winner===0;
export function parseScenario(source){
 let background='church';const lines=[];
 for(const raw of source.split(/\r?\n/)){
  const text=raw.trim();if(!text)continue;
  if(text==='教会内'||text==='背景：教会内'){background='church';continue;}
  if(text==='背景：教会の外観'){background='outsideChurch';continue;}
  if(text==='背景：修道院'){background='monastery';continue;}
  if(text.startsWith('BGM：'))continue;
  if(text.startsWith('地球が中央の縦線を隔てて')){background='earth';continue;}
  if(text==='惡の教会の外観'){background='outsideChurch';continue;}
  if(text.endsWith('画面に戻る'))continue;
  const speech=text.match(/^([惡魔煙淫酔蔑]|キット)「(.*)」(.*)$/);
  const thought=text.match(/^([惡魔煙淫酔蔑])（(.*)）(.*)$/);
  const match=speech||thought;
  if(match){const popup=match[3].includes('キットの画像がポップアップ表示');lines.push({speaker:match[1],text:match[2],expression:match[3].replace('キットの画像がポップアップ表示','').trim(),kind:thought?'thought':'speech',background,...(popup?{popup:'kit'}:{})});}
  else if(text==='ガッ'||text==='ジャン！'||text==='グビッ')lines.push({speaker:'',text,expression:'',kind:'sound',background});
  else lines.push({speaker:'',text,expression:'',kind:'narration',background});
 }
 return lines;
}
