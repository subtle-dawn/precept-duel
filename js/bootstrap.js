// Report startup failures on the page, including rejected async initial renders.
// Mobile browsers often have no accessible developer console.
export function showStartupError(error,doc=document){
 const app=doc.querySelector('#app');
 if(!app||app.children.length)return;
 const panel=doc.createElement('section');
 panel.style.cssText='margin:24px auto;padding:20px;max-width:760px;border:1px solid #c5a76a;background:#171923;color:#eee9df;overflow-wrap:anywhere';
 panel.setAttribute('role','alert');
 const heading=doc.createElement('h2');heading.textContent='ホーム画面を読み込めませんでした';
 const message=doc.createElement('p');message.textContent='下のエラー内容をお知らせください。';
 const detail=doc.createElement('pre');detail.style.cssText='white-space:pre-wrap;font-size:14px';
 detail.textContent=String(error?.stack||error?.message||error||'Unknown startup error');
 panel.append(heading,message,detail);app.append(panel);
}

export function isIPhoneChrome(userAgent){return /iPhone/i.test(userAgent)&&/CriOS\//i.test(userAgent);}

if(typeof window!=='undefined'){
 document.documentElement.classList.toggle('iphone-chrome',isIPhoneChrome(window.navigator.userAgent));
 window.addEventListener('error',event=>showStartupError(event.error||event.message));
 window.addEventListener('unhandledrejection',event=>showStartupError(event.reason));
 import('./main.js?v=20261212-13').catch(showStartupError);
}
