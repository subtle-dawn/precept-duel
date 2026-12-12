import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync,existsSync} from 'node:fs';
test('entry, styles and nested module imports use one release version',()=>{
 const html=readFileSync('index.html','utf8');
 const version=html.match(/js\/bootstrap\.js\?v=([^"']+)/)[1];
 for(const match of html.matchAll(/(?:css|js)\/[^"?]+\.(?:css|js)\?v=([^"']+)/g))assert.equal(match[1],version);
 for(const name of readdirSync('js').filter(name=>name.endsWith('.js'))){
  const source=readFileSync(`js/${name}`,'utf8');
  for(const match of source.matchAll(/['"]\.\/([^'"?]+\.js)(?:\?v=([^'"]+))?['"]/g)){
   assert.equal(match[2],version,`${name} must refresh ${match[1]}`);
   assert(existsSync(`js/${match[1]}`));
  }
 }
});
