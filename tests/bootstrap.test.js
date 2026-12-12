import test from 'node:test';
import assert from 'node:assert/strict';
import {showStartupError,isIPhoneChrome} from '../js/bootstrap.js';

test('only iPhone Chrome gets the side-inset exception',()=>{
 assert(isIPhoneChrome('Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 CriOS/143.0 Mobile/15E148 Safari/604.1'));
 for(const ua of ['iPhone Version/18.0 Mobile Safari/604.1','iPhone FxiOS/143.0','iPad CriOS/143.0','Android Chrome/143.0','Windows Chrome/143.0',''])assert(!isIPhoneChrome(ua));
});
test('startup errors become readable text on an otherwise empty home',()=>{
 const node=()=>({children:[],style:{},setAttribute(){},append(...items){this.children.push(...items);}});
 const app=node(),doc={querySelector:()=>app,createElement:node};
 showStartupError(new Error('mobile startup failed'),doc);
 assert.equal(app.children.length,1);
 assert.match(app.children[0].children[2].textContent,/mobile startup failed/);
 showStartupError(new Error('another failure'),doc);
 assert.equal(app.children.length,1);
});
test('startup reporting never replaces a rendered home or match',()=>{
 const app={children:[{}]};
 showStartupError(new Error('unrelated'),{querySelector:()=>app,createElement(){throw Error('must not render');}});
});
