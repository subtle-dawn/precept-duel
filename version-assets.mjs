import {readFileSync,writeFileSync,readdirSync} from 'node:fs';
const version='20261212-13';
for(const name of readdirSync('js').filter(name=>name.endsWith('.js'))){
 const path=`js/${name}`,source=readFileSync(path,'utf8');
 const updated=source.replace(/(['"])(\.\/[^'"?]+\.js)(?:\?v=[^'"]*)?\1/g,(_,quote,path)=>`${quote}${path}?v=${version}${quote}`);
 if(source!==updated)writeFileSync(path,updated);
}
const html=readFileSync('index.html','utf8').replace(/((?:css|js)\/[^"?]+\.(?:css|js))(?:\?v=[^"]*)?(?=")/g,`$1?v=${version}`);
writeFileSync('index.html',html);
