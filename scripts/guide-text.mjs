import {readdir,readFile,writeFile} from 'node:fs/promises';

// The words of every step page, for the search screen: {'./page.html':'the text of the article'}.
const ENTITIES={'&amp;':'&','&lt;':'<','&gt;':'>','&quot;':'"','&#39;':"'",'&nbsp;':' '};
export const articleText=html=>{
 const body=html.match(/<article class="article-body">([\s\S]*?)<\/article>/)?.[1];
 return body?body.replace(/<(script|style|svg)[\s\S]*?<\/\1>/g,' ').replace(/<\/?(p|li|h\d|div|pre|tr|td|th|br|blockquote|ul|ol)\b[^>]*>/g,' ').replace(/<[^>]+>/g,'').replace(/&(amp|lt|gt|quot|#39|nbsp);/g,found=>ENTITIES[found]).replace(/\s+/g,' ').trim():'';
};
export async function buildGuideText(){
 const pages={};
 for(const file of (await readdir('dist')).filter(name=>name.endsWith('.html'))){
  const text=articleText(await readFile(`dist/${file}`,'utf8'));
  if(text)pages[`./${file}`]=text;
 }
 await writeFile('dist/guide-text.json',JSON.stringify(pages));
}
