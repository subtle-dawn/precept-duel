import test from 'node:test';
import assert from 'node:assert/strict';
import {installDifficultyPicker,DEFAULT_DIFFICULTY} from '../js/difficulty.js';
test('pending settings can open after rotation, close for portrait, and reopen without confirming',()=>{
 let shown=0,confirmed=0;
 const dialog={open:false,setAttribute(){},addEventListener(){},showModal(){this.open=true;shown++;},close(){this.open=false;}};
 const picker=installDifficultyPicker(()=>confirmed++,{createElement:()=>dialog,body:{append(){}}});
 const sync=blocked=>picker.sync(!blocked,DEFAULT_DIFFICULTY);
 sync(true);assert(!dialog.open);
 sync(false);assert(dialog.open);assert.equal(shown,1);
 sync(false);assert.equal(shown,1);
 sync(true);assert(!dialog.open);
 sync(false);assert(dialog.open);assert.equal(shown,2);assert.equal(confirmed,0);
});
