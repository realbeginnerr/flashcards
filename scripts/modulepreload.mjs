// 앱이 쓰는 JS 파일을 첫 문서에 미리 적어 둔다. 적지 않으면 브라우저가 파일을 하나 열어 봐야
// 다음 파일을 알게 되어 차례차례 받는다. 목록은 import 문을 따라가 만들 때마다 새로 뽑는다.
import {readFile,writeFile,access} from 'node:fs/promises';
import {posix} from 'node:path';

const IMPORT=/\b(?:from|import)\s*['"](\.{1,2}\/[^'"\n]+\.js)['"]/g;

export async function addModulePreload(entry='src/app.js'){
 const files=[entry];
 for(let i=0;i<files.length;i++){
  const source=await readFile('dist/'+files[i],'utf8');
  for(const [,path] of source.matchAll(IMPORT)){
   const next=posix.join(posix.dirname(files[i]),path);
   // 글 속의 예시 코드처럼 없는 파일은 넘긴다.
   if(!files.includes(next)&&await access('dist/'+next).then(()=>true,()=>false))files.push(next);
  }
 }
 const html=await readFile('dist/index.html','utf8');
 if(!html.includes('</head>'))throw new Error('index.html에 </head>가 없습니다.');
 const links=files.map(file=>`<link rel="modulepreload" href="./${file}">`).join('');
 await writeFile('dist/index.html',html.replace('</head>',()=>links+'</head>'));
 return files.length;
}
