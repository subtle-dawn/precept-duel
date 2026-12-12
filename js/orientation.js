export const MIN_GAME_VIEWPORT={width:640,height:260};
export function isStandaloneDisplay(win){return !!win.navigator?.standalone||win.matchMedia('(display-mode:standalone)').matches||win.matchMedia('(display-mode:fullscreen)').matches;}
export function viewportSize(win){return {width:win.visualViewport?.width||win.innerWidth||win.screen.width,height:win.visualViewport?.height||win.innerHeight||win.screen.height};}
export function isPhoneViewport(win){const {width,height}=viewportSize(win),touch=win.matchMedia('(pointer:coarse)').matches||win.matchMedia('(any-pointer:coarse)').matches||win.navigator.maxTouchPoints>0;const shortSide=Math.min(win.screen.width||width,win.screen.height||height,width,height);return (touch&&shortSide<=600)||(isStandaloneDisplay(win)&&Math.min(width,height)<=600);}
export function needsOrientationPrompt(win){if(!isPhoneViewport(win))return false;const {width,height}=viewportSize(win);return width<height||width<MIN_GAME_VIEWPORT.width||height<MIN_GAME_VIEWPORT.height;}

export async function requestLandscapeMode(doc,screen,{standalone=false}={}){
 const result={locked:false,enteredFullscreen:false};
 if(typeof screen.orientation?.lock!=='function')return result;
 if(standalone||doc.fullscreenElement){try{await screen.orientation.lock('landscape');result.locked=true;return result;}catch{}}
 if(typeof doc.documentElement.requestFullscreen!=='function'||doc.fullscreenEnabled===false)return result;
 try{if(!doc.fullscreenElement){await doc.documentElement.requestFullscreen();result.enteredFullscreen=true;}await screen.orientation.lock('landscape');result.locked=true;}catch{/* Unsupported or rejected requests fall back to the rotation prompt. */}
 return result;
}

export function installOrientation({onChange=()=>{},onReturn=()=>{}}={}){
 const prompt=document.createElement('section');prompt.id='orientation-prompt';prompt.hidden=true;prompt.setAttribute('role','status');prompt.setAttribute('aria-live','polite');
 prompt.innerHTML='<div class="rotate-phone" aria-hidden="true">↻</div><h2>端末を横向きにしてください</h2><p>横向きにすると対戦画面が表示されます。</p><div class="orientation-actions"><button data-rotate-retry>横向き表示を試す</button><button class="quiet" data-rotate-title>タイトルへ戻る</button></div>';
 document.body.append(prompt);
 let active=false,blocked=false,ownsFullscreen=false,ownsLock=false,revision=0;
 const controller={get blocked(){return blocked;},setActive,enter};
 function update(){const next=active&&needsOrientationPrompt(window);prompt.hidden=!next;document.body.classList.toggle('orientation-blocked',next);const size=viewportSize(window);prompt.querySelector('p').textContent=size.width>=size.height?'表示領域が足りません。端末を横向きにするか、全画面表示をお試しください。':'横向きにすると対戦画面が表示されます。';prompt.querySelector('[data-rotate-retry]').hidden=typeof screen.orientation?.lock!=='function';if(next!==blocked){blocked=next;onChange(next);}}
 function release(){if(ownsLock){try{screen.orientation.unlock();}catch{}ownsLock=false;}if(ownsFullscreen){ownsFullscreen=false;if(document.fullscreenElement)try{Promise.resolve(document.exitFullscreen()).catch(()=>{});}catch{}}}
 function setActive(value){if(active!==value){active=value;revision++;if(!active)release();}update();}
 async function enter(){if(!active||!isPhoneViewport(window))return false;const current=revision;const result=await requestLandscapeMode(document,screen,{standalone:isStandaloneDisplay(window)});ownsFullscreen||=result.enteredFullscreen;ownsLock||=result.locked;if(current!==revision||!active){release();return false;}update();return result.locked;}
 prompt.querySelector('[data-rotate-retry]').addEventListener('click',()=>{void enter();});
 prompt.querySelector('[data-rotate-title]').addEventListener('click',onReturn);
 window.addEventListener('resize',update);window.addEventListener('orientationchange',update);window.visualViewport?.addEventListener('resize',update);screen.orientation?.addEventListener?.('change',update);document.addEventListener('fullscreenchange',update);document.addEventListener('visibilitychange',update);
 return controller;
}
