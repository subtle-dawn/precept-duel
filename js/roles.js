export const ROLE_DEFS = [
 {id:'trinity',name:'三位一体',pattern:'AAA',damage:10},
 {id:'duality',name:'双対',pattern:'ABAB',damage:15},
 {id:'pairs',name:'三対',pattern:'AABBCC',damage:25},
 {id:'mirror',name:'鏡像',pattern:'ABCCBA',damage:30},
 {id:'angels',name:'六天使降臨',pattern:'ABCDEF',damage:40}
];
export function matches(colors,pattern){return colors.every((c,i)=>colors.every((d,j)=>(c===d)===(pattern[i]===pattern[j])));}
export function findRoles(field){const result=[];for(const role of ROLE_DEFS)for(let start=0;start+role.pattern.length<=field.length;start++){const cards=field.slice(start,start+role.pattern.length);if(matches(cards.map(c=>c.color),role.pattern))result.push({...role,start,length:cards.length,key:`${role.id}-${start}`,cardIds:cards.map(c=>c.id)});}return result;}
