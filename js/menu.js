import {canStartStory,STORY_CHAPTERS} from './story.js?v=20261215-12';
import {SCENE_BACKGROUNDS} from './scenario.js?v=20261215-12';
import {CHARACTERS,character} from './characters.js?v=20261215-12';
import {escapeHTML,renderRuby} from './text.js?v=20261215-12';
import {ROLE_DEFS} from './roles.js?v=20261215-12';

export function scenarioArt(id,expression){const variants={asin:{'はてな':'asin_hatena','にっこり':'asin_nikkori','影':'asin_kage'},maki:{'あせり':'maki_aseri','おしとやか':'maki_oshitoyaka'}};const file=variants[id]?.[expression];return file?'assets/images/temporary/'+file+'.png':character(id).image;}

export function speakerMarkup(mark){const ch=CHARACTERS.find(ch=>ch.mark===mark);return ch?renderRuby(ch.mark+'《'+ch.name+'》'):escapeHTML(mark);}
export function updateStoryAvailability(root,id){const ready=canStartStory(id),button=root.querySelector('[data-action="story-start"]');if(button){button.disabled=!ready;button.title=ready?'':'ストーリー本編は準備中です';}const status=root.querySelector('.story-pending');if(status)status.textContent=ready?STORY_CHAPTERS[id].title:'このキャラクターのストーリーは準備中です。';}
export function homeMenu(){return `<section class="home-menu"><img class="home-emblem" src="assets/images/inverted-cross.svg" alt="六天使教の逆十字"><h1>戒律決闘</h1><nav class="mode-buttons" aria-label="ゲームモード"><button data-action="tutorial">チュートリアル</button><button data-action="story">ストーリー</button><button data-action="free">フリー対戦</button></nav></section>`;}
export function storySelection(id){const selected=character(id);return `<section class="story-selection"><h2>ストーリー キャラクター選択</h2><div class="selection-side"><div class="selection-preview"><img src="${selected.image}" alt="${selected.mark}の仮立ち絵"><div><h3>${selected.mark} <small>${selected.name}</small></h3><p class="ability-description"><b>${selected.ability}</b><br>${selected.description}</p></div></div><div class="characters">${CHARACTERS.map(ch=>`<button class="character ${ch.id===id?'selected':''}" data-character="${ch.id}" data-side="story" aria-pressed="${ch.id===id}"><img class="character-thumb" src="${ch.image}" alt=""><span><strong>${ch.mark}</strong>${ch.name}<small>${ch.ability}</small></span></button>`).join('')}</div></div><p class="story-pending" role="status">${canStartStory(id)?STORY_CHAPTERS[id].title:'このキャラクターのストーリーは準備中です。'}</p><div class="selection-footer"><button class="quiet" data-action="home">戻る</button><button data-action="story-start" ${canStartStory(id)?'':'disabled title="ストーリー本編は準備中です"'}>ストーリーを始める</button></div></section>`;}
export function dialogueView(line,index,total,{lines=[line],cast=[]}={}){
 const ids=cast.length?cast:[...new Set(lines.map(item=>CHARACTERS.find(ch=>ch.mark===item.speaker)?.id).filter(Boolean))];
 const actors=ids.map(id=>{const ch=character(id),last=lines.slice(0,index+1).filter(item=>item.speaker===ch.mark).slice(-1)[0];return {ch,expression:last?.expression||'',active:line.speaker===ch.mark};});
 const background=SCENE_BACKGROUNDS[line.background||'church'];
 return `<section class="scenario-demo" style="background-image:linear-gradient(#0d101622,#0d101644),url('${background}')"><div class="demo-stage ${actors.length>1?'demo-stage--duo':''}">${actors.map(({ch,expression,active})=>`<img class="demo-actor ${active?'is-speaking':''}" src="${scenarioArt(ch.id,expression)}" alt="${ch.mark}の立ち絵">`).join('')}</div><div class="demo-dialogue"><div class="demo-speaker">${speakerMarkup(line.speaker)}</div><p class="${line.kind==='thought'?'demo-thought':line.kind==='sound'?'demo-sound':''}">${line.kind==='thought'?'（':''}${renderRuby(line.text)}${line.kind==='thought'?'）':''}</p><div class="demo-controls"><small>${index+1} / ${total}</small><button data-action="demo-next">${index===total-1?'進む':'次へ'}</button></div></div></section>`;
}
export function tutorialPanel(guide){const step=guide.step;if(guide.free)return '';return `<aside class="tutorial-panel${step.roles?' tutorial-panel--roles':''}" aria-label="チュートリアル" aria-live="polite"><div class="tutorial-panel-heading"><strong>${step.speaker?speakerMarkup(step.speaker):'チュートリアル'}</strong><span>${guide.index+1} / ${guide.steps.length-1}</span></div><div class="tutorial-panel-body"${step.roles?' tabindex="0" role="region" aria-label="役一覧（スクロールできます）"':''}><p>${renderRuby(step.text)}</p>${step.roles?`<table><thead><tr><th>役</th><th>配列</th><th>ダメージ</th></tr></thead><tbody>${ROLE_DEFS.map(role=>`<tr><td>${role.name}</td><td>${role.pattern}</td><td>${role.damage}</td></tr>`).join('')}</tbody></table>`:''}</div>${step.action==='next'?'<button data-action="tutorial-next">次へ</button>':''}</aside>`;}
export function markTutorial(root,guide){
 const portrait=root.querySelector('.player-art img');
 if(portrait)portrait.src=scenarioArt('asin',guide.step.expression);
 root.querySelectorAll('[data-tutorial-hint]').forEach(node=>node.removeAttribute('data-tutorial-hint'));
 const target=guide.step.target;
 const selector={hand:'.player-zone .hand',left:'.player-zone [data-card]',field:'.player-zone .field-track',rules:'.precepts-sidebar',replace:'.player-zone .field .card:last-child',ability:'.player-zone .ability-button'}[target];
 const node=selector&&root.querySelector(selector);
 if(node)node.setAttribute('data-tutorial-hint',target==='hand'?'▼手札':guide.step.action==='inspect'?'▼長押し':target==='field'&&guide.step.action==='next'?'▼フィールド':'▼押す');
}
