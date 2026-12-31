import {readFile,writeFile} from 'node:fs/promises';
import {linkArticleTerms} from './article-term-links.mjs';
import {CHIPS} from '../src/grapes.js';

// The user-supplied Markdown is the sole content source; never execute its examples.
export const articleSource='AI_native_system_구축하기_실제사례_보완본 (1).md';
// Shared closing section for every step page: edit it once here. renderGuidePage always appends it last, after any page-specific content.
export const commonClosingSource='step페이지_공통_기타.md';
const escape=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function inline(value){
 const tokens=[];
 const token=html=>`\u0000${tokens.push(html)-1}\u0000`;
 let text=value.replace(/`([^`]+)`/g,(_,code)=>token(`<code>${escape(code)}</code>`));
 text=text.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g,(_,label,url)=>token(`<a href="${escape(url)}" target="_blank" rel="noopener noreferrer">${escape(label)}</a>`));
 text=text.replace(/\[([^\]]+)\]\((\.\/[a-z0-9-]+\.html(?:#[a-z0-9-]+)?)\)/g,(_,label,url)=>token(`<a href="${escape(url)}">${escape(label)}</a>`));
 // ==text== marks one of the page's few key sentences (max 5 per page) with a highlighter.
 return escape(text).replace(/==([^=]+)==/g,'<mark class="key-point">$1</mark>').replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>').replace(/\u0000(\d+)\u0000/g,(_,index)=>tokens[Number(index)]);
}
function quiz(rows,name){
 const [question,...rest]=rows.filter(row=>row.trim());
 const options=rest.filter(row=>/^[-*] /.test(row)),answer=options.findIndex(row=>row.startsWith('*'));
 const explain=rest.find(row=>row.startsWith('> '))?.slice(2)??'';
 if(options.filter(row=>row.startsWith('*')).length!==1)throw new Error('A quiz needs exactly one right answer: '+question);
 const choices=options.map((row,i)=>`<label class="quiz-option"><input type="radio" name="${name}" value="${i}"><span>${escape(row.slice(2))}</span></label>`).join('');
 return `<fieldset class="quiz" data-answer="${answer}" data-explain="${escape(explain)}"><legend><span aria-hidden="true">💡 </span>퀴즈&nbsp; · &nbsp;${escape(question)}</legend>${choices}<p class="quiz-result" role="status"></p></fieldset>`;
}
export function renderArticle(markdown,{idPrefix='section'}={}){
 const headings=[];
 let headingIndex=0,quizIndex=0;
 function blocks(input){
  const lines=input.split(/\r?\n/),out=[];
  const special=line=>/^(?:#{1,6} |```|>\s?|\s*(?:[-*] |\d+\. )|\|)/.test(line);
  for(let i=0;i<lines.length;){
   const line=lines[i];
   if(!line.trim()){i++;continue;}
   if(line==='```quiz'){
    const rows=[];i++;
    while(i<lines.length&&!lines[i].startsWith('```'))rows.push(lines[i++]);
    i++;out.push(quiz(rows,`${idPrefix}-quiz-${++quizIndex}`));continue;
   }
   if(line.startsWith('```')){
    const code=[];i++;
    while(i<lines.length&&!lines[i].startsWith('```'))code.push(lines[i++]);
    i++;out.push(`<div class="code-block"><button class="code-copy" type="button" aria-label="박스 내용 복사" title="복사"><svg class="copy-symbol" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 7V4h12v13h-3M4 8h12v12H4z"/></svg><svg class="copied-symbol" viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 4 4L19 6"/></svg></button><span class="code-copy-status" role="status"></span><pre><code>${escape(code.join('\n'))}</code></pre></div>`);continue;
   }
   const heading=line.match(/^(#{1,6}) (.+)$/);
   if(heading){
    const level=heading[1].length,title=heading[2],id=`${idPrefix}-${++headingIndex}`;
    if(level===2)headings.push({id,title,children:[]});
    else if(level===3&&headings.length)headings.at(-1).children.push({id,title});
    const cleanTitle=title.replace(/^📌\s*/,'');
    const icon=level===2&&/^Step\s+\d+\./.test(cleanTitle)?'<span aria-hidden="true">📌 </span>':'';
    out.push(`<h${level} id="${id}">${icon}${inline(cleanTitle)}</h${level}>`);i++;continue;
   }
   if(line.startsWith('|')){
    const rows=[];
    while(i<lines.length&&lines[i].startsWith('|'))rows.push(lines[i++].trim().replace(/^\||\|$/g,'').split('|').map(cell=>cell.trim()));
    const [header,...body]=rows.filter(row=>!row.every(cell=>/^:?-+:?$/.test(cell)));
    out.push(`<div class="table-scroll" role="region" aria-label="본문 표" tabindex="0"><table><thead><tr>${header.map(cell=>`<th scope="col">${inline(cell)}</th>`).join('')}</tr></thead><tbody>${body.map(row=>`<tr>${row.map(cell=>`<td>${inline(cell)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`);continue;
   }
   if(line.startsWith('>')){
    const quote=[];while(i<lines.length&&lines[i].startsWith('>'))quote.push(lines[i++].replace(/^> ?/,''));
    out.push(`<blockquote>${blocks(quote.join('\n'))}</blockquote>`);continue;
   }
   const list=line.match(/^(\s*)([-*]|\d+\.) (.*)$/);
   if(list){
    const ordered=/\d/.test(list[2]),items=[];
    while(i<lines.length){
     const item=lines[i].match(/^(\s*)([-*]|\d+\.) (.*)$/);
     if(!item||/\d/.test(item[2])!==ordered)break;
     items.push(`<li>${inline(item[3])}</li>`);i++;
    }
    const tag=ordered?'ol':'ul';out.push(`<${tag}>${items.join('')}</${tag}>`);continue;
   }
   const paragraph=[line];i++;
   while(i<lines.length&&lines[i].trim()&&!special(lines[i]))paragraph.push(lines[i++]);
   out.push(`<p>${inline(paragraph.join(' '))}</p>`);
  }
  return out.join('\n');
 }
 const body=blocks(markdown);
 return {body,headings};
}
export async function renderGuidePage({body:pageBody,headings:pageHeadings,title,description,subtitle:subtitleText}){
 const closing=renderArticle(await readFile(new URL('../'+commonClosingSource,import.meta.url),'utf8'),{idPrefix:'common'});
 // Every step page shows "<card title> 가이드 세팅하는 방법" right under its title (the card/H1 title names only the task).
 const subtitle=`<p class="article-subtitle">${escape(subtitleText??`${title} 가이드 세팅하는 방법`)}</p>`;
 const body=pageBody.replace('</h1>','</h1>'+subtitle)+closing.body,headings=[...pageHeadings,...closing.headings];
 const index=await readFile(new URL('../public/index.html',import.meta.url),'utf8');
 const header=index.match(/<header class="site-header">[\s\S]*?<\/header>/)[0].replace(/href="#\//g,'href="./#/');
 const footer=index.match(/<footer class="site-footer">[\s\S]*?<\/footer>/)[0];
 const fonts=index.match(/<link rel="(?:preconnect|stylesheet)"[^>]+>/g).filter(link=>!link.includes('./src/')).join('');
 // Two levels: each Step (h2) with its sub-sections (h3) underneath, so a reader can guess the content from the list.
 const toc=headings.map(({id,title,children=[]})=>{
  const cleanTitle=title.replace(/^📌\s*/,'');
  const sub=children.length?`<ol class="toc-sub">${children.map(child=>`<li><a href="#${child.id}">${escape(child.title.replace(/^📌\s*/,''))}</a></li>`).join('')}</ol>`:'';
  return `<li><a href="#${id}">${escape(cleanTitle)}</a>${sub}</li>`;
 }).join('');
 const html=`<!doctype html>
<html lang="ko"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#454556"><meta name="description" content="${escape(description)}"><title>${escape(title)} — JarvisT</title><link rel="icon" href="./favicon.svg" type="image/svg+xml">${fonts}<link rel="stylesheet" href="./src/article.css"><link rel="stylesheet" href="./src/header.css"><script type="module" src="./src/article.js"></script></head>
<body><a class="skip" href="#article">본문 바로가기</a>${header}<div class="reading-bar" aria-hidden="true"><a class="reading-bar-link" href="#article" tabindex="-1"><span class="reading-title">${escape(title)}</span><span class="reading-separator" hidden>›</span><span class="reading-step"></span></a></div>
<div class="blog-layout"><aside class="blog-toc"><nav aria-label="글 목차"><span class="toc-label">이 글의 순서</span><ol>${toc}</ol></nav></aside><main id="article"><nav class="article-kicker" aria-label="브레드크럼"><a href="./">홈</a><span aria-hidden="true">/</span><span aria-current="page">${escape(title)}</span></nav><article class="article-body">${body}</article><footer class="article-footer"><a href="./">← 다른 AI 직원 살펴보기</a><a href="#article">맨 위로 ↑</a></footer></main></div></body></html>`;
 const terms=JSON.parse(await readFile(new URL('../public/terms.json',import.meta.url),'utf8'));
 const linked=linkArticleTerms(html.replace('</body>',`${footer}</body>`),terms);
 return addStepAnchors(addPageStudyLinks(linked),title);
}
// Each Step gets an anchor (#step-N) so the 과제 menu and the guide cards can link to it.
export function addStepAnchors(html,title){
 const found=CHIPS.find(chip=>chip.page&&chip.title===title);
 if(!found)return html;
 return html.split(/(?=<h2 )|(?=<\/article>)/).map(part=>{
  const step=part.match(/^<h2 [^>]*>(?:<span aria-hidden="true">📌 <\/span>)?Step (\d+)\./)?.[1];
  if(!step)return part;
  return `<span class="step-anchor" id="step-${step}"></span>${part}`;
 }).join('');
}
// "이 페이지에 나오는 단어 학습하기": opens a flashcard session (new tab) with only the terms linked in this page, in reading order.
// Added after term linking so the button text itself is never linked.
export function addPageStudyLinks(html){
 const ids=[...new Set([...html.matchAll(/<a class="article-term-link" href="\.\/#\/term\/([^"]+)"/g)].map(match=>decodeURIComponent(match[1])))];
 if(!ids.length)return html;
 const link=place=>`<p class="page-study page-study-${place}"><a class="page-study-link" href="./#/study/terms/${ids.map(encodeURIComponent).join(',')}" target="_blank" rel="noopener noreferrer">이 페이지에 나오는 단어 학습하기<span aria-hidden="true">↗</span></a></p>`;
 // Only one study button, at the end: the page's job is to explain the work quickly, not to push study first.
 return html.replace(/<\/article>/,link('end')+'</article>');
}
export async function renderThreadPage(){
 const markdown=await readFile(new URL('../'+articleSource,import.meta.url),'utf8');
 const pageMarkdown=markdown
  .replace(/^# AI Native System 구축하기\r?$/m,'# Threads 마케팅')
  .replace(/^이 챕터에서는 반복하는 업무 하나를 골라 AI에게 맡길 수 있는 형태로 만들었다\. 직접 일하면서 판단 기준을 기록했다\. 그 기록으로 작업 순서와 가이드를 만들었다\. 이후 AI가 초안을 만드는 단계부터 시험했다\.\r?\n?/m,'')
  .replace(/^실제 사례로는 Threads 게시물 작성과 성과 평가를 사용했다\. 작성, 게시, 성과 확인을 한 번씩 따라가면 AI에게 무엇을 맡기고 어디에서 사람이 개입할지 정할 수 있다\.\r?\n?/m,'');
 const prerequisites=`### 1-1. Threads·Notion 계정 만들고 Codex 앱 설치하기

시작하기 전에 계정 세 개와 앱 하나를 준비해요. 모두 한 번만 하면 돼요.

1. **Threads 계정 만들기:** 휴대폰에 Threads 앱을 설치하고 안내에 따라 가입해요. Instagram 계정이 있으면 그 계정으로 바로 시작할 수 있어요. 글을 올리고 반응을 확인할 계정이에요.
2. **Notion 계정 만들기:** [notion.com](https://www.notion.com)에서 가입해요. Notion은 메모와 표를 정리하는 앱이에요. 나중에 AI가 쓴 초안을 모아 두고 내가 검토하는 곳(승인 대기함, 5-4)으로 써요.
3. **ChatGPT 계정 만들기:** [chatgpt.com](https://chatgpt.com)에서 가입해요. Codex는 ChatGPT 계정으로 로그인해서 써요. 공식 안내 기준으로 Codex는 ChatGPT의 Plus·Pro·Business 요금제에 포함되어 있어요(2026년 12월 확인).
4. **Codex 앱 설치하기:** Codex는 ChatGPT를 만든 OpenAI의 AI 작업 앱이에요. 채팅으로 부탁하면 내 컴퓨터 폴더 안에서 직접 문서를 만들고 프로그램을 실행해요. [공식 안내 페이지](https://learn.chatgpt.com/docs/app)에서 내 컴퓨터에 맞는 앱을 내려받아 설치하고, ChatGPT 계정으로 로그인해요.

다른 AI를 써도 괜찮아요. 다만, 내 컴퓨터의 폴더에서 파일을 만들고 실행할 수 있는 데스크톱 앱이 있는 AI여야 해요. 예를 들어 Claude 앱의 Code 탭도 같은 일을 할 수 있어요.

`;
 const rendered=renderArticle(pageMarkdown.replace(/^(## Step 1\.[^\r\n]*\r?\n)/m,'$1\n'+prerequisites)),headings=rendered.headings;
 const body=rendered.body.replace('</h1>','</h1><figure class="article-hero"><img src="./guides/threads-approval-inbox.png" width="1280" height="462" alt="Notion AI 승인 대기함 화면. 주제 선택, 게시 승인, 성과 보고 요청이 AI 권장안·상태와 함께 목록으로 정리되어 있어요."></figure>');
 const page=await renderGuidePage({body,headings,title:'Threads 마케팅',description:'Threads 콘텐츠 작성과 성과 평가를 사례로 배우는 AI 직원 구축 7단계 가이드'});
 return page.replaceAll('Threads 마케팅 만들기','Threads 마케팅');
}
export async function buildThreadArticle(){
 await writeFile('dist/thread-marketer.html',await renderThreadPage());
}
