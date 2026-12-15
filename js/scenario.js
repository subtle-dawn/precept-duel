export const SCENE_BACKGROUNDS={church:'assets/images/background/in_church.png'};
export function parseScenario(source){
 let background='church';const lines=[];
 for(const raw of source.split(/\r?\n/)){
  const text=raw.trim();if(!text)continue;
  if(text==='教会内'){background='church';continue;}
  const speech=text.match(/^([惡魔煙淫酔蔑])「(.*)」(.*)$/);
  const thought=text.match(/^([惡魔煙淫酔蔑])（(.*)）(.*)$/);
  const match=speech||thought;
  if(match)lines.push({speaker:match[1],text:match[2],expression:match[3].trim(),kind:thought?'thought':'speech',background});
  else if(text==='ガッ')lines.push({speaker:'',text,expression:'',kind:'sound',background});
 }
 return lines;
}
