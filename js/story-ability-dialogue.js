import {speakerMarkup} from './menu.js?v=20261221-17';
import {renderRuby} from './text.js?v=20261221-17';

// Only the enemy's first activation in each story battle has scenario dialogue.
export class StoryAbilityDialogue {
 constructor(show=showDialogue){this.show=show;this.seen=new Set();this.close=null;this.generation=0;}
 cancel(){this.generation++;this.close?.();this.close=null;}
 reset(){this.cancel();this.seen.clear();}
 async beforeAbility(event,mode,lines=[]){
  if(mode!=='story'||event.index!==1||this.seen.has(event.index)||!lines.length)return;
  this.seen.add(event.index);
  const generation=this.generation;
  for(const line of lines){if(generation!==this.generation)return;await new Promise(resolve=>{
   this.close=this.show(line,()=>{this.close=null;resolve();});
  });}
 }
}

function showDialogue(line,done){
 const panel=document.createElement('aside');
 panel.className='tutorial-panel story-ability-dialogue';
 panel.setAttribute('aria-label','アビリティ発動時のセリフ');
 panel.setAttribute('aria-live','polite');
 panel.innerHTML=`<div class="tutorial-panel-heading"><strong>${speakerMarkup(line.speaker)}</strong></div><div class="tutorial-panel-body"><p>${renderRuby(line.text)}</p></div><button type="button">次へ</button>`;
 let closed=false;
 const close=()=>{if(closed)return;closed=true;panel.remove();done();};
 panel.querySelector('button').addEventListener('click',event=>{event.stopPropagation();close();});
 document.body.append(panel);
 panel.querySelector('button').focus({preventScroll:true});
 return close;
}
