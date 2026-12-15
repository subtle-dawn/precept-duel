import {COLORS} from './config.js?v=20261215-12';
export const escapeHTML=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function renderRuby(value){
 const source=String(value),pattern=/(?:[｜|]([^｜|《》\n]+)|([一-龯々〆ヵヶA-Za-zＡ-Ｚａ-ｚ0-9０-９]+))《([^《》\n]+)》/g;
 let html='',position=0;
 for(const match of source.matchAll(pattern)){
  html+=escapeHTML(source.slice(position,match.index));
  html+=`<ruby>${escapeHTML(match[1]||match[2])}<rp>（</rp><rt>${escapeHTML(match[3])}</rt><rp>）</rp></ruby>`;
  position=match.index+match[0].length;
 }
 return html+escapeHTML(source.slice(position));
}
export function colorizeRule(value){return escapeHTML(value).replace(/[赤青緑黄紫桃]/g,name=>{const color=COLORS.find(c=>c.name===name);return `<span class="rule-color" style="color:${color.hex}">${name}</span>`;}).replace(/同色|異なる色|2ターン連続で戒律を追加|2枚以下の場合、戒律を追加|5枚以上なら配置|2ターン連続で攻撃/g,phrase=>`<b class="rule-emphasis">${phrase}</b>`);}
