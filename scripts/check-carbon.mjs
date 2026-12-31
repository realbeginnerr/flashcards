// Fails when the styles drift from docs/Carbon-checklist.md. Known gaps live in carbon-baseline.json.
// Usage: node scripts/check-carbon.mjs [--write-baseline]
import {readFileSync,writeFileSync,readdirSync,existsSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';

const root=fileURLToPath(new URL('..',import.meta.url));
const baselineFile=join(root,'scripts','carbon-baseline.json');
const read=path=>readFileSync(join(root,path),'utf8').replace(/\/\*[\s\S]*?\*\//g,'');
const files=dir=>readdirSync(join(root,dir)).map(name=>`${dir}/${name}`);
const found=[];
const report=id=>found.push(id);

const allowed={
 'control-height':['24px','32px','40px','48px','64px','80px'],
 weight:['300','400','600'],
 space:['2px','4px','8px','12px','16px','24px','32px','40px','48px','64px','80px','96px','160px'],
 duration:['70ms','110ms','150ms','240ms','400ms','700ms','.07s','.11s','.15s','.24s','.4s','.7s'],
 // Carbon type scale, 16px and up. 14px is the agreed exception for code and phone tables.
 size:['16px','18px','20px','24px','28px','32px','36px','42px','48px','54px','60px']
};
const tokens=read('src/tokens.css');
for(const [,name,value] of tokens.matchAll(/--((?:control-height|weight|space|duration)-[a-z0-9-]+):([^;}]+)/g)){
 const group=name.replace(/-[a-z0-9]+$/,'');
 if(name==='duration-spin'||name==='duration-skeleton'||name==='duration-loading-delay')continue;
 if(allowed[group]&&!allowed[group].includes(value.trim()))report(`토큰 --${name}:${value.trim()} 은 Carbon 값이 아님`);
}
for(const [,name,value] of tokens.matchAll(/--(type-[a-z0-9-]+-size):([^;}]+)/g)){
 // type-tag is Carbon’s label-01 (12px), used by tags only.
 if(name!=='type-small-size'&&name!=='type-tag-size'&&!allowed.size.includes(value.trim()))report(`토큰 --${name}:${value.trim()} 은 Carbon 글자 크기가 아님`);
}

// Stylesheets use tokens only, and never the two weights Carbon does not have.
const counts={};
const count=id=>counts[id]=(counts[id]||0)+1;
for(const path of files('src').filter(path=>path.endsWith('.css')&&!path.endsWith('tokens.css'))){
 const css=read(path);
 for(const [,value] of css.matchAll(/font-size:\s*([^;}]+)/g))if(!/var\(|inherit/.test(value))count(`${path} 토큰 없는 글자 크기 ${value.trim()}`);
 for(const [,value] of css.matchAll(/font-weight:\s*([^;}]+)/g))if(!/^(var\(|inherit)/.test(value.trim()))count(`${path} 토큰 없는 굵기 ${value.trim()}`);
 for(const [,weight] of css.matchAll(/var\(--weight-(bold|medium)\)/g))count(`${path} Carbon에 없는 굵기 --weight-${weight}`);
}
for(const [id,total] of Object.entries(counts))report(`${id} (${total}곳)`);

// Without an explicit weight a heading falls back to the browser's 700.
const css=files('src').filter(path=>path.endsWith('.css')).map(read).join('\n');
if(!/(^|[}\n])h1,h2,h3(,h4)?\{[^}]*font-weight:/.test(css))report('제목(h1~h3) 공통 굵기가 정해져 있지 않아 브라우저 기본 700이 됨');

// Every kind of control in the markup has a row in the checklist. A new one stops the push.
const known=['button','a','input:checkbox','input:text','input:search','input:email','input:number','input:password','input:url','textarea','details','dialog','table','progress','nav','role:alert','role:combobox','role:group','role:img','role:listbox','role:menu','role:menuitem','role:menuitemcheckbox','role:none','role:option','role:progressbar','role:region','role:search','role:status','role:switch','role:tab','role:tablist','role:tabpanel'];
const markup=[...files('src').filter(path=>path.endsWith('.js')),'public/index.html'].map(path=>readFileSync(join(root,path),'utf8')).join('\n');
const used=new Set();
for(const [,tag,rest] of markup.matchAll(/<(button|a|input|textarea|select|details|dialog|table|progress|nav)\b([^>]*)/g))used.add(tag==='input'?`input:${/type="([a-z]+)"/.exec(rest)?.[1]||'text'}`:tag);
for(const [,role] of markup.matchAll(/role="([a-z]+)"/g))used.add(`role:${role}`);
for(const kind of used)if(!known.includes(kind))report(`대조표에 없는 새 부품: ${kind}`);

if(process.argv.includes('--write-baseline')){
 writeFileSync(baselineFile,JSON.stringify(found.sort(),null,1)+'\n');
 console.log(`기준선 저장: 아직 안 고친 것 ${found.length}건`);
}else{
 const baseline=existsSync(baselineFile)?JSON.parse(readFileSync(baselineFile,'utf8')):[];
 const added=found.filter(id=>!baseline.includes(id));
 const fixed=baseline.filter(id=>!found.includes(id));
 if(added.length){
  console.error(`Carbon 대조 검사 실패: 새로 어긋난 것 ${added.length}건\n- ${added.join('\n- ')}`);
  process.exit(1);
 }
 console.log(`Carbon 대조 검사 통과 (아직 안 고친 것 ${found.length}건${fixed.length?`, 고쳐져서 기준선에서 지울 것 ${fixed.length}건`:''})`);
}
