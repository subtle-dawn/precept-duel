const running=new WeakMap();
export function animateGauge(number,bar,value,max){
 if(!number)return;
 const start=Number(number.textContent.split('/')[0].trim());
 const previous=running.get(number);if(previous)cancelAnimationFrame(previous);
 const finish=()=>{number.textContent=`${value} / ${max}`;if(bar)bar.style.width=`${Math.max(0,Math.min(100,value/max*100))}%`;};
 if(!Number.isFinite(start)||start===value||typeof requestAnimationFrame!=='function'||globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches){finish();return;}
 const startTime=performance.now();
 if(bar){bar.style.transition='none';bar.style.width=`${Math.max(0,Math.min(100,start/max*100))}%`;}
 const frame=now=>{
  if(!number.isConnected){running.delete(number);return;}
  const progress=Math.min(1,(now-startTime)/500),current=Math.round(start+(value-start)*(1-(1-progress)**3));
  number.textContent=`${current} / ${max}`;
  if(bar)bar.style.width=`${Math.max(0,Math.min(100,current/max*100))}%`;
  if(progress<1)running.set(number,requestAnimationFrame(frame));else{finish();running.delete(number);}
 };
 running.set(number,requestAnimationFrame(frame));
}
export function captureGauges(root){return [...root.querySelectorAll('[data-gauge]')].map(node=>({key:node.dataset.gauge,text:node.textContent}));}
export function restoreGauges(root,previous){
 for(const {key,text} of previous){
  const number=root.querySelector(`[data-gauge="${key}"]`);if(!number)continue;
  const [value,max]=number.textContent.split('/').map(Number);
  number.textContent=text;
  animateGauge(number,root.querySelector(`[data-gauge-bar="${key}"]`),value,max);
 }
}
