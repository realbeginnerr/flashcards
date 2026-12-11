import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {Window} from 'happy-dom';
import * as core from '../src/core.js';
import {initHeader,setHeaderAccount} from '../src/header.js';
const html=await readFile(new URL('../public/index.html',import.meta.url),'utf8');
const source=await readFile(new URL('../src/app.js',import.meta.url),'utf8');
const styles=await readFile(new URL('../src/style.css',import.meta.url),'utf8');
const terms=core.normalizeCatalog(JSON.parse(await readFile(new URL('../public/terms.json',import.meta.url),'utf8')));
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
async function setup({cards=terms,state,hash='',motion=false,mobile=false,authenticated=true,cloudState,prioritized=false,manualClock=false,preloadStudy=true,catalogLoader}={}){
 const win=new Window({url:'http://localhost:5174/'+hash,settings:{disableCSSFileLoading:true,disableJavaScriptFileLoading:true}});
 const animations=[];
 win.matchMedia=query=>({matches:query.includes('max-width')?mobile:!motion});
 const clock={now:1000,intervals:new Map(),nextId:0};
 if(manualClock){
  win.__testClock=clock;
  win.setInterval=callback=>{const id=++clock.nextId;clock.intervals.set(id,callback);return id;};
  win.clearInterval=id=>clock.intervals.delete(id);
 }
 if(motion)win.HTMLElement.prototype.animate=function(keyframes,options){let resolve;const finished=new Promise(r=>resolve=r);animations.push({keyframes,options,finish:resolve});return {finished};};
 win.document.write(html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g,'').replace(/<link\b[^>]*>/g,''));
 if(state!==undefined)win.localStorage.setItem(core.STORE_KEY,typeof state==='string'?state:JSON.stringify(state));
 win.scrollTo=()=>{};win.confirm=()=>true;win.alert=()=>{};let admin=false,saved=null,clipboardText='';
 Object.defineProperty(win.navigator,'clipboard',{configurable:true,value:{writeText:async text=>{clipboardText=text;}}});
 let user=authenticated?{uid:'approved-user',email:'approved@example.com',emailVerified:true}:null,passwordSetupEmail=null,savedCloudState=cloudState===undefined?(state&&typeof state!=='string'?state:null):cloudState,deletionRequested=false;
 const testNextBatch=prioritized
  ? (items,currentState,currentScope)=>core.nextBatch(items,currentState,currentScope,()=>0.999999)
  : (items,currentState,currentScope='전체')=>{const done=new Set(currentState.completed[currentScope]||[]);return core.eligible(items,currentScope).filter(card=>!done.has(card.id)).slice(0,10);};
 const calls={catalog:0,user:0,state:0};
 win.__tracked=[];win.__replayRoutes=[];win.__deps={...core,initHeader,setHeaderAccount,initAnalytics:()=>Promise.resolve(null),track:(name,properties)=>win.__tracked.push([name,properties]),updateReplayForRoute:hash=>win.__replayRoutes.push(hash),nextBatch:testNextBatch,e:core.escapeHtml,configured:true,loadCatalog:async()=>{calls.catalog++;return catalogLoader?catalogLoader():cards;},currentAdmin:async()=>admin,login:async()=>{admin=true;},logout:async()=>{admin=false;},currentUser:async()=>{calls.user++;return user;},userLogin:async email=>{user={uid:'approved-user',email,emailVerified:true};},requestPasswordSetup:async email=>{passwordSetupEmail=email;},userLogout:async()=>{user=null;},loadStudyState:async()=>{calls.state++;return savedCloudState;},saveStudyState:async value=>{savedCloudState=value;},requestAccountDeletion:async()=>{deletionRequested=true;},writeTerm:async value=>{saved=value;},deleteTerm:async()=>{},seedCatalog:async()=>{}};
 const body=source.replace(/^import .*;\r?\n/gm,'');
 const bindings=Object.keys(win.__deps).join(',');
 win.eval(`{ ${manualClock?'const Date=class extends window.Date {static now(){return window.__testClock.now;}};':''} const {${bindings}} = window.__deps; ${body} window.__prepareStudy=async()=>{await ensureStudyData();if(!location.hash||location.hash==='#/')home();}; }`);
 await wait(35);
 if(preloadStudy)await win.__prepareStudy();
 return {win,doc:win.document,animations,calls,advanceTime(ms){assert.ok(manualClock);clock.now+=ms;for(const callback of [...clock.intervals.values()])callback();},timerCount:()=>clock.intervals.size,click(action){const el=win.document.querySelector(`[data-action="${action}"]`) || (action==='flip'?win.document.querySelector('.flashcard'):null);assert.ok(el,`button ${action}`);el.click();},saved:()=>saved,passwordSetupEmail:()=>passwordSetupEmail,cloudState:()=>savedCloudState,deletionRequested:()=>deletionRequested,clipboardText:()=>clipboardText,close(){win.dispatchEvent(new win.Event('pagehide'));win.close();}};
}
test('direct term link opens its definition without authentication or a study timer',async()=>{
 const term=terms[0],ui=await setup({hash:'#/term/'+encodeURIComponent(term.id),preloadStudy:false,authenticated:false});
 try{
  assert.equal(ui.doc.querySelector('.term-detail h1').textContent,term.term);
  assert.equal(ui.doc.querySelector('.term-detail .definition>.preserve').textContent,term.definition);
  assert.equal(ui.doc.querySelector('.recall-timer'),null);
  assert.equal(ui.calls.user,0);
  assert.equal(ui.doc.querySelector('.site-footer').hidden,false);
 }finally{ui.close();}
});
test('deleted term links show a useful empty state',async()=>{
 const ui=await setup({hash:'#/term/missing-term',preloadStudy:false});
 try{assert.equal(ui.doc.querySelector('h1').textContent,'이 단어를 찾을 수 없어요.');}
 finally{ui.close();}
});
test('cold home never requests terminology, authentication or study records',async()=>{
 const ui=await setup({preloadStudy:false,catalogLoader:()=>{throw new Error('Home must not fetch');}});try{
  assert.deepEqual(ui.calls,{catalog:0,user:0,state:0});
  assert.ok(ui.doc.querySelector('.ai-task-link'));
  assert.equal(ui.doc.querySelector('.loading'),null);
  ui.doc.querySelector('.brand').click();
  assert.deepEqual(ui.calls,{catalog:0,user:0,state:0});
 }finally{ui.close();}
});

test('단어장 loads once, shows the category screen and restores saved progress',async()=>{
 let resolve;
 const pending=new Promise(done=>{resolve=done;});
 const saved=core.rate(core.emptyState(),terms[0].id,'unknown');
 const ui=await setup({hash:'#/study',preloadStudy:false,cloudState:saved,catalogLoader:()=>pending});try{
  assert.equal(ui.calls.catalog,1);
  assert.ok(ui.doc.querySelector('.study-entry'));
  assert.equal(ui.doc.querySelector('.study-load-status').textContent,'단어를 불러오는 중이에요.');
  resolve(terms);await wait(5);
  const field=ui.doc.querySelector('.wordbook .study-field-section[aria-labelledby="start-title"]');
  assert.ok(field);assert.equal(field.hidden,false);
  assert.equal(ui.doc.querySelector('main h1').textContent,'단어장');
  assert.equal(field.querySelectorAll('.category-group').length,5);
  assert.match(field.querySelector('[data-action="review"] .count').textContent,/^1$/);
  assert.equal(ui.doc.querySelector('.header-menu-link[aria-current="page"]').textContent,'단어장');
  ui.click('start');
  assert.ok(ui.doc.querySelector('.flashcard'));
  assert.equal(ui.calls.state,1);
  ui.click('exit');await wait(5);
  assert.ok(ui.doc.querySelector('.wordbook .study-field-section'));
  ui.click('start');
  assert.ok(ui.doc.querySelector('.flashcard'));
  assert.equal(ui.calls.catalog,1);
 }finally{ui.close();}
});

test('a failed request on 단어장 can be retried',async()=>{
 let fail=true;
 const ui=await setup({hash:'#/study',preloadStudy:false,catalogLoader:()=>{if(fail)throw new Error('Offline');return terms;}});try{
  await wait(5);
  const retry=ui.doc.querySelector('.study-entry [data-action="retry"]');
  assert.ok(retry);
  assert.equal(ui.doc.querySelector('.study-load-status').textContent,'Offline');
  fail=false;retry.click();await wait(5);
  assert.ok(ui.doc.querySelector('.wordbook .study-field-section'));
  assert.equal(ui.calls.catalog,2);
 }finally{ui.close();}
});

test('search lazily requests only the catalog and leaving during study loading never starts a session',async()=>{
 let resolve;
 const pending=new Promise(done=>{resolve=done;});
 const ui=await setup({preloadStudy:false,catalogLoader:()=>pending});try{
  const input=ui.doc.querySelector('#home-term-search');
  input.focus();assert.equal(ui.calls.catalog,0);
  input.value=terms[0].term;input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
  assert.deepEqual(ui.calls,{catalog:1,user:0,state:0});
  resolve(terms);await wait(5);
  assert.ok(ui.doc.querySelector('.home-search-result'));
  assert.equal(ui.calls.user,0);
 }finally{ui.close();}
 let finish;
 const loading=new Promise(done=>{finish=done;});
 const other=await setup({hash:'#/study',preloadStudy:false,catalogLoader:()=>loading});try{
  other.doc.querySelector('.brand').click();
  finish(terms);await wait(5);
  assert.equal(other.doc.querySelector('.flashcard'),null);
  assert.ok(other.doc.querySelector('.ai-task-link'));
 }finally{other.close();}
});

test('homepage shows actual category counts and 10-card session with bilingual term',async()=>{
 const ui=await setup();try{
 assert.match(ui.doc.body.textContent,/239/);assert.match(ui.doc.body.textContent,/140/);
 ui.click('start');assert.match(ui.doc.querySelector('.numeric').textContent,/1.*10/);
 assert.equal(ui.doc.querySelector('h1').textContent,terms[0].term);assert.equal(ui.doc.querySelector('.english').textContent,terms[0].englishTerm);
 assert.equal(ui.doc.querySelector('.mention-frequency').getAttribute('aria-label'),`회의와 프로젝트 문서 언급 빈도 ${terms[0].importance}점`);
 assert.equal(ui.doc.querySelector('.mention-frequency').textContent,'★'.repeat(terms[0].importance)+'☆'.repeat(5-terms[0].importance));
 assert.equal(ui.doc.querySelectorAll('[data-action=known]').length,1);
 ui.click('flip');assert.equal(ui.doc.querySelector('.definition>p').textContent,terms[0].definition);
 ui.click('unknown');await wait(270);assert.equal(ui.doc.querySelector('h1').textContent,terms[1].term);
 assert.equal(ui.cloudState().ratings[terms[0].id],'unknown');
 }finally{ui.close();}
});
test('homepage category counts show progress for every category including UXUI and Figma',async()=>{
 let progress=core.rate(core.emptyState(),terms[0].id,'known');
 progress=core.rate(progress,terms[1].id,'unknown');
 const ui=await setup({cloudState:progress});try{
  for(const category of ['전체',...core.CATEGORIES]){
   const option=ui.doc.querySelector(`input[value="${category}"]`).closest('.category-option');
   const categoryTerms=core.eligible(terms,category);
   const known=categoryTerms.filter(term=>progress.ratings[term.id]==='known').length;
   const count=option.querySelector('.category-count');
   assert.equal(count.textContent,`${known}/${categoryTerms.length}개`);
  }
 }finally{ui.close();}
});
test('study step controls undo and redo the previous card rating',async()=>{
 let previous=core.rate(core.emptyState(),terms[0].id,'unknown');
 const ui=await setup({cloudState:previous});try{
  ui.click('start');
  assert.equal(ui.doc.querySelector('[data-action="undo-rating"]').disabled,true);
  assert.equal(ui.doc.querySelector('[data-action="redo-rating"]').disabled,true);
  ui.click('known');await wait(5);
  assert.equal(ui.doc.querySelector('h1').textContent,terms[1].term);
  assert.equal(ui.cloudState().ratings[terms[0].id],'known');
  assert.equal(ui.doc.querySelector('[data-action="undo-rating"]').disabled,false);
  ui.click('undo-rating');await wait(5);
  assert.equal(ui.doc.querySelector('h1').textContent,terms[0].term);
  assert.equal(ui.cloudState().ratings[terms[0].id],'unknown');
  assert.ok(ui.doc.querySelector('.flashcard.front'));
  assert.equal(ui.doc.querySelector('[data-action="undo-rating"]').disabled,true);
  assert.equal(ui.doc.querySelector('[data-action="redo-rating"]').disabled,false);
  ui.click('redo-rating');await wait(5);
  assert.equal(ui.doc.querySelector('h1').textContent,terms[1].term);
  assert.equal(ui.cloudState().ratings[terms[0].id],'known');
  ui.click('undo-rating');await wait(5);
  ui.click('unknown');await wait(5);
  assert.equal(ui.doc.querySelector('h1').textContent,terms[1].term);
  assert.equal(ui.doc.querySelector('[data-action="redo-rating"]').disabled,true);
 }finally{ui.close();}
});
test('study start shows highest mention-frequency cards first',async()=>{
 const ui=await setup({prioritized:true});try{
  ui.click('start');
  const shown=terms.find(term=>term.term===ui.doc.querySelector('h1').textContent);
  assert.equal(shown.importance,5);
 }finally{ui.close();}
});
test('study toolbar describes the selected category as terminology in progress',async()=>{
 const ui=await setup();try{
  const marketing=ui.doc.querySelector('input[name="scope"][value="마케팅"]');
  marketing.checked=true;marketing.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
  ui.click('start');
  assert.equal(ui.doc.querySelector('.session-name').textContent,'마케팅 단어 학습 중');
 }finally{ui.close();}
});
test('study position stays left while the elapsed-time bar stays right and reveals after ten seconds',async()=>{
 const ui=await setup({cards:[terms[0]],manualClock:true});try{
  ui.click('start');
  const toolbar=ui.doc.querySelector('.study-toolbar');
  assert.equal(toolbar.children[0].className,'study-position');
  assert.equal(toolbar.children[1].className,'recall-clock');
  const position=toolbar.querySelector('.study-position');
  assert.equal(position.children[0].className,'session-name');
  assert.match(position.children[1].className,/study-previous/);
  assert.match(position.children[2].className,/numeric/);
  assert.match(position.children[3].className,/study-next/);
  assert.equal(position.querySelector('.study-previous').disabled,true);
  assert.equal(position.querySelector('.study-next').disabled,true);
  assert.match(toolbar.querySelector('.recall-clock').children[0].className,/recall-timer/);
  assert.match(toolbar.querySelector('.recall-clock').children[1].className,/timer-text/);
  const timer=ui.doc.querySelector('.recall-timer');
  assert.equal(timer.getAttribute('aria-label'),'뜻을 떠올린 경과 시간');
  assert.equal(timer.getAttribute('aria-valuemax'),'10');
  assert.equal(ui.doc.querySelector('.timer-text').textContent,'0 / 10초');
  assert.ok(ui.doc.querySelector('.flashcard.front'));
  ui.advanceTime(1000);
  assert.equal(ui.doc.querySelector('.timer-text').textContent,'1 / 10초');
  ui.advanceTime(8999);
  assert.ok(ui.doc.querySelector('.flashcard.front'));
  assert.equal(ui.doc.querySelector('.timer-text').textContent,'9 / 10초');
  ui.advanceTime(1);
  assert.ok(ui.doc.querySelector('.flashcard.back'));
  assert.equal(ui.doc.querySelector('.recall-timer').getAttribute('aria-valuenow'),'10');
  assert.equal(ui.doc.querySelector('.timer-text').textContent,'10 / 10초');
  assert.equal(ui.timerCount(),0);
  assert.match(styles,/\.session-name\{flex:none\}/);
  assert.match(styles,/\.recall-clock\{[^}]*margin-left:auto/);
 }finally{ui.close();}
});
test('elapsed-time display keeps running after the card is manually flipped',async()=>{
 const ui=await setup({cards:[terms[0]],manualClock:true});try{
  ui.click('start');ui.advanceTime(2000);
  const before=Number.parseInt(ui.doc.querySelector('.timer-text').textContent,10);
  const beforeWidth=Number.parseFloat(ui.doc.querySelector('.recall-timer>span').style.width);
  ui.click('flip');assert.ok(ui.doc.querySelector('.flashcard.back'));
  ui.advanceTime(3000);
  const after=Number.parseInt(ui.doc.querySelector('.timer-text').textContent,10);
  const afterWidth=Number.parseFloat(ui.doc.querySelector('.recall-timer>span').style.width);
  assert.ok(after>before,`${before} -> ${after}`);
  assert.ok(afterWidth<beforeWidth,`${beforeWidth}% -> ${afterWidth}%`);
  assert.ok(ui.doc.querySelector('.flashcard.back'));
 }finally{ui.close();}
});
test('card front shows a subtle tap hint that disappears on the back',async()=>{
 const ui=await setup();try{
  ui.click('start');const hint=ui.doc.querySelector('.flashcard.front>.tap-hint');
  assert.ok(hint?.querySelector('svg'));assert.equal(hint.getAttribute('aria-hidden'),'true');
  ui.click('flip');assert.ok(ui.doc.querySelector('.flashcard.back'));assert.equal(ui.doc.querySelector('.tap-hint'),null);
  assert.match(styles,/\.tap-hint\{[^}]*right:20px;bottom:20px;[^}]*opacity:\.28;pointer-events:none/);
 }finally{ui.close();}
});
test('card back renders example labels as same-size bold subheadings above their copy',async()=>{
 const structured=terms.find(term=>term.explanation&&term.example);
 const ui=await setup({cards:[structured]});
 try{
  ui.click('start');
  ui.click('flip');
  assert.equal(ui.doc.querySelector('.definition>p').textContent,structured.definition);
  const examples=[...ui.doc.querySelectorAll('.definition-example')];
  assert.deepEqual(examples.map(node=>node.querySelector('h2').textContent),['업무 관련 예시','상황 예시']);
  assert.deepEqual(examples.map(node=>node.querySelector('p').textContent),[structured.explanation.replace(/^\(업무 관련 예시\)\s*/,''),structured.example.replace(/^\(상황 예시\)\s*/,'')]);
  assert.equal(ui.doc.querySelector('.example'),null);
  assert.match(styles,/\.back \.term-heading\{border-bottom:0;padding-bottom:0;margin-bottom:var\(--space-06\)\}/);
  assert.match(styles,/\.definition-example h2\{[^}]*font-size:inherit;[^}]*font-weight:var\(--weight-semibold\)/);
 }finally{ui.close();}
});
test('card back shows only populated synonym and antonym sections after examples',async()=>{
 const base=terms.find(term=>term.explanation&&term.example),related={...base,synonyms:'유사 개념 A, 유사 개념 B',antonyms:'반대 개념'};
 const ui=await setup({cards:[related]});try{
  ui.click('start');ui.click('flip');const sections=[...ui.doc.querySelectorAll('.term-relation')];
  assert.deepEqual(sections.map(section=>section.querySelector('h2').textContent),['유의어','반의어']);
  assert.deepEqual(sections.map(section=>section.querySelector('p').textContent),[related.synonyms,related.antonyms]);
  assert.equal(sections[0].previousElementSibling.className,'definition-example');
  assert.match(styles,/\.term-relation h2\{[^}]*font-size:inherit;[^}]*font-weight:var\(--weight-semibold\)/);
 }finally{ui.close();}
 const empty=await setup({cards:[base]});try{empty.click('start');empty.click('flip');assert.equal(empty.doc.querySelector('.term-relation'),null);}finally{empty.close();}
});
test('card back places workbook reference media between English label and definition',async()=>{
 for(const [term,selector] of [[terms.find(item=>item.imageUrl&&!/\.mp4(?:[?#]|$)/i.test(item.imageUrl)),'img.term-reference-media'],[terms.find(item=>/\.mp4(?:[?#]|$)/i.test(item.imageUrl)),'video.term-reference-media']]){
  const ui=await setup({cards:[term]});try{
   ui.click('start');assert.equal(ui.doc.querySelector('.term-reference-media'),null);
   ui.click('flip');const media=ui.doc.querySelector(selector);
   assert.ok(media);assert.equal(media.previousElementSibling.className,'term-heading');assert.equal(media.nextElementSibling.className,'definition');
   if(media.tagName==='IMG'){assert.equal(media.getAttribute('loading'),'lazy');assert.equal(media.alt,`${term.term} 참고 이미지`);}
   else assert.equal(media.getAttribute('preload'),'metadata');
  }finally{ui.close();}
 }
 assert.match(styles,/\.term-reference-media\{[^}]*margin:0 0 var\(--space-06\)/);
});
test('category tags and mention-frequency stars use the same top row on both faces',async()=>{
 const ui=await setup();try{
  ui.click('start');
  const frontMeta=ui.doc.querySelector('.term-meta').outerHTML;
  assert.equal(ui.doc.querySelector('.flashcard').firstElementChild.className,'term-meta');
  ui.click('flip');
  assert.equal(ui.doc.querySelector('.flashcard').firstElementChild.className,'term-meta');
  assert.equal(ui.doc.querySelector('.term-meta').outerHTML,frontMeta);
  assert.match(styles,/\.flashcard\.front\{display:grid;grid-template-rows:auto 1fr;align-items:stretch\}/);
  assert.doesNotMatch(styles,/\.front>\.tags/);
 }finally{ui.close();}
});
test('homepage shows the requested study copy and official ChatGPT app links',async()=>{
 const ui=await setup();try{
  assert.equal(ui.doc.querySelector('.home-intro h1').textContent,'AI시대 뒤처지긴 싫고 시간은 없고,하루 단어 딱 10개씩만.');
  assert.equal(ui.doc.querySelector('.intro-copy').textContent,'10분이면 충분해요.저녁 먹고 릴스 켜기 전에, 딱 한 번만 해보세요.');
  assert.equal(ui.doc.querySelector('.store-links').getAttribute('aria-label'),'ChatGPT 앱 다운로드');
  const links=[...ui.doc.querySelectorAll('.store-links a')];
  assert.equal(links.length,2);
  assert.equal(links[0].href,'https://play.google.com/store/apps/details?id=com.openai.chatgpt');
  assert.equal(links[1].href,'https://apps.apple.com/app/openai-chatgpt/id6448311069');
  assert.equal(links[0].querySelector('img').getAttribute('src'),'./google-play.svg');
  assert.equal(links[1].querySelector('img').getAttribute('src'),'./app-store.svg');
  assert.equal(ui.doc.querySelector('.pickle-prompt-trigger').textContent,'ChatGPT에게 이렇게 요청해보세요');
  ui.click('show-pickle-prompt');
  const prompt=ui.doc.querySelector('.pickle-prompt-dialog');
  assert.ok(prompt.open);
  assert.match(prompt.textContent,/매주 월~금 저녁 9시에 알림 띄워\. 음성으로 단어 암기 테스트/);
  assert.match(prompt.textContent,/https:\/\/realbeginnerr.github.io\/flashcards\//);
  assert.match(prompt.textContent,/매일 단어 10개씩 질문한다/);
  assert.ok(prompt.querySelector('.prompt-copy-button .copy-icon'));
  ui.click('copy-pickle-prompt');await wait(0);
  assert.match(ui.clipboardText(),/매주 월~금 저녁 9시에 알림 띄워\. 음성으로 단어 암기 테스트/);
  assert.ok(prompt.querySelector('.prompt-copy-button').classList.contains('copied'));
  ui.click('close-pickle-prompt');assert.equal(prompt.open,false);
  assert.equal(ui.doc.querySelector('.sample'),null);
  assert.doesNotMatch(ui.doc.querySelector('.home-intro').textContent,/오늘, 이런 단어는 어때요|AI에게 작업 방법을 알려주는 지침 묶음/);
  assert.doesNotMatch(ui.doc.querySelector('.home-intro').textContent,/하루 열 장, 새로운 지식 한 조각|알 듯 말 듯한 단어|가입 없이 가볍게 시작/);
  assert.doesNotMatch(ui.doc.querySelector('.start-panel').textContent,/한 번에 10장씩, 내 속도대로/);
 }finally{ui.close();}
});
test('homepage fills three-card and two-card Bento rows and keeps UXUI choices inside one card',async()=>{
 const ui=await setup();try{
  const sections={children:[...ui.doc.querySelector('.home-sections').children].filter(node=>!node.classList.contains('home-study-entry'))};
  assert.equal(sections.children[0].className,'study-field-section');
  assert.equal(sections.children[1].className,'study-field-section');
  assert.equal(sections.children[2].className,'home-intro');
  assert.equal(sections.children[0].getAttribute('aria-labelledby'),'ai-guide-title');
  assert.equal(sections.children[1].getAttribute('aria-labelledby'),'start-title');
  assert.match(ui.doc.querySelector('.study-field-section[aria-labelledby="start-title"] .category-list').className,/bento-grid/);
  assert.match(styles,/\.bento-grid\{display:grid;grid-template-columns:repeat\(6,minmax\(0,1fr\)\)/);
  assert.match(styles,/\.bento-grid \.category-group:nth-of-type\(-n\+3\)\{grid-column:span 2\}/);
  assert.match(styles,/\.bento-grid \.category-group:nth-of-type\(n\+4\)\{grid-column:span 3\}/);
  assert.match(styles,/grid-auto-rows:156px/);
  assert.match(styles,/\.study-field-section\{width:100%;max-width:none/);
  assert.match(styles,/@media\(max-width:760px\)\{\.home-sections\{gap:var\(--space-12\)\}.*\.bento-grid\{grid-template-columns:1fr;grid-auto-rows:140px.*\.bento-grid \.category-group\{grid-column:1\/-1\}/);
  assert.match(styles,/\.home-sections \.home-intro\{[^}]*text-align:center/);
  assert.match(styles,/\.home-sections \.home-intro\{[^}]*background:var\(--interactive\);color:var\(--text-on-color\)/);
  assert.match(styles,/\.home-sections \.home-intro h1\{font-size:var\(--type-heading-05-size\);line-height:var\(--type-heading-05-line\)\}/);
  assert.match(styles,/@media\(max-width:760px\)\{\.home-sections \.home-intro\{padding:var\(--space-10\) var\(--space-06\)\}\.home-sections \.home-intro h1\{font-size:var\(--type-heading-04-size\);line-height:var\(--type-heading-04-line\)\}\}/);
  assert.match(styles,/\.home-sections \.home-intro h1,[^}]*\.home-sections \.intro-copy\{color:var\(--text-on-color\)\}/);
  assert.match(styles,/\.home-sections \.store-links a\{border-color:var\(--text-on-color\);color:var\(--text-on-color\)\}/);
  assert.match(styles,/\.home-sections \.store-links a\{text-align:left;justify-content:flex-start\}/);
  assert.match(styles,/\.home-sections \.store-links a img\{filter:brightness\(0\) invert\(1\)\}/);
  assert.match(styles,/\.store-links a span\{font-size:var\(--type-body-expressive-size\);margin-left:auto\}/);
  assert.match(styles,/\.home-sections \.pickle-prompt-trigger\{color:var\(--text-on-color\)\}/);
  assert.match(styles,/\.study-field-section \.start-actions\{[^}]*flex-direction:row;justify-content:center/);
  assert.match(styles,/\.study-field-section \.start-actions>\.btn\{width:200px/);
  assert.match(styles,/@media\(max-width:760px\)\{\.study-field-section \.start-actions\{[^}]*flex-direction:column\}\.study-field-section \.start-actions>\.btn\{width:100%\}\}/);
  const options=[...ui.doc.querySelector('.study-field-section[aria-labelledby="start-title"]').querySelectorAll('.category-option')];
  assert.equal(ui.doc.querySelector('.study-field-section[aria-labelledby="start-title"]').querySelectorAll('.category-group').length,5);
  assert.equal(ui.doc.querySelector('.category-composite .category-card-title .category-name').textContent,'UXUI 디자인');
  const uxuiChoices=[...ui.doc.querySelector('.study-field-section[aria-labelledby="start-title"]').querySelectorAll('.category-composite .category-suboption')];
  assert.deepEqual(uxuiChoices.map(option=>option.querySelector('.category-name').textContent),['UXUI 디자인',"'피그마'만"]);
  assert.ok(uxuiChoices.every(option=>option.querySelector('.category-count')));
  assert.deepEqual(options.map(option=>option.querySelector('.category-name').textContent),['전체','AI','개발','UXUI 디자인',"'피그마'만",'마케팅, 브랜딩']);
  assert.equal(ui.doc.querySelector('.category-index'),null);
  for(const option of options){
   assert.equal(option.children[1].className,'radio-mark');
   if(!option.classList.contains('category-suboption'))assert.equal(option.querySelector('.category-name').nextElementSibling.className,'category-count');
  }
  assert.deepEqual(options.map(option=>option.querySelector('input').value),['전체','AI 툴','개발','UX/UI 디자인','피그마','마케팅']);
  assert.equal(ui.doc.querySelector('[data-action="toggle-category"]'),null);
  assert.ok(ui.doc.querySelector('.category-composite input[value="피그마"]'));
  ui.doc.querySelector('.category-composite input[value="피그마"]').click();
  assert.equal(ui.doc.querySelector('.category-composite input[value="피그마"]').checked,true);
  ui.click('select-category');
  assert.equal(ui.doc.querySelector('.category-composite input[value="UX/UI 디자인"]').checked,true);
  assert.equal(ui.doc.querySelector('.category-composite input[value="피그마"]').checked,false);
  assert.match(styles,/\.category-suboptions\{display:flex;align-items:center;gap:var\(--space-07\)/);
  assert.match(styles,/\.category-suboption\{min-height:0;padding:0;border:0;background:transparent/);
  assert.match(styles,/\.category-suboption:has\(input:checked\)\{border-color:transparent;background:transparent\}/);
 }finally{ui.close();}
});
test('header shows only the logo name without a side tagline',async()=>{
 const ui=await setup();try{
  assert.equal(ui.doc.querySelector('.brand').textContent.trim(),'JarvisT');
  assert.equal(ui.doc.querySelector('.brand-mark').getAttribute('src'),'./jarvis.svg');
  assert.equal(ui.doc.querySelector('.brand-tag'),null);
  // Logged in without a profile photo: the default placeholder picture, no text.
  assert.equal(ui.doc.querySelector('.header-login').textContent,'');
  assert.ok(ui.doc.querySelector('.header-login.header-avatar .header-avatar-placeholder'));
  assert.equal(ui.doc.querySelector('.header-login').getAttribute('aria-label'),'내 계정');
  assert.equal(ui.doc.querySelector('.header-login').getAttribute('href'),'#/login');
  assert.equal(ui.doc.querySelector('.header-admin'),null);
  assert.deepEqual([...ui.doc.querySelectorAll('.header-menu-link')].map(link=>[link.textContent,link.getAttribute('href')]).flat(),['메모리칩','#/','단어장','#/study']);
  assert.equal(ui.doc.querySelector('.header-menu-link[aria-current="page"]').textContent,'메모리칩');
 }finally{ui.close();}
});
test('approved user can open login, request password setup and sign in',async()=>{
 const ui=await setup({hash:'#/login',authenticated:false});try{
  assert.equal(ui.doc.querySelector('h1').textContent,'로그인');
  const form=ui.doc.querySelector('#user-login-form');
  form.elements.email.value='approved@example.com';
  ui.click('password-setup');await wait(5);
  assert.equal(ui.passwordSetupEmail(),'approved@example.com');
  form.elements.password.value='secure-password';
  form.dispatchEvent(new ui.win.Event('submit',{bubbles:true,cancelable:true}));await wait(10);
  assert.match(ui.doc.querySelector('h1').textContent,/내 계정/);
  assert.match(ui.doc.querySelector('.admin-login').textContent,/approved@example.com/);
 }finally{ui.close();}
});
test('mypage shows cloud progress and submits an irreversible deletion request',async()=>{
 const saved=core.rate(core.emptyState(),terms[0].id,'unknown');
 const ui=await setup({hash:'#/login',cloudState:saved});try{
  assert.equal(ui.doc.querySelector('.header-login').getAttribute('aria-label'),'내 계정');
  assert.match(ui.doc.querySelector('.account-stats').textContent,/학습한 단어1/);
  ui.click('show-delete-request');
  assert.match(ui.doc.querySelector('.delete-warning').textContent,/약 1일/);
  assert.match(ui.doc.querySelector('.delete-warning').textContent,/다시 복구할 수 없어요/);
  ui.click('confirm-account-delete');await wait(5);
  assert.equal(ui.deletionRequested(),true);
  assert.match(ui.doc.querySelector('h1').textContent,/삭제 요청을 보냈어요/);
 }finally{ui.close();}
});
test('home omits browser storage note and footer links to Instagram proposals',async()=>{
 const ui=await setup();try{
  assert.doesNotMatch(ui.doc.querySelector('.start-panel').textContent,/기록은 이 브라우저에 저장돼요|자세히/);
  const proposal=[...ui.doc.querySelectorAll('.site-footer a')].find(link=>link.textContent==='단어제안/기타제휴');
  assert.ok(proposal);
  assert.equal(proposal.href,'https://www.instagram.com/t_s_recipe?vrfl=MWRzMTVmNW1iMjlqdA%3D%3D&utm_source=qr');
  assert.equal(proposal.target,'_blank');
  assert.deepEqual([...ui.doc.querySelector('.site-footer').children].map(element=>element.textContent),['© JarvisT','단어제안/기타제휴']);
  assert.equal(ui.doc.querySelector('.site-footer a[href="#/admin"]'),null);
 }finally{ui.close();}
});
test('ten evaluations finish one batch and next starts at card eleven',async()=>{
 const ui=await setup();try{
 ui.click('start');for(let i=0;i<10;i++){ui.click('flip');ui.click(i%2?'known':'unknown');await wait(260);}
 assert.match(ui.doc.querySelector('h1').textContent,/学習|학습/);
 assert.equal(ui.doc.querySelector('.completion-image').getAttribute('src'),'./boongeoppang-complete.png');
 assert.equal(ui.doc.querySelector('.completion-image').getAttribute('alt'),'완성된 붕어빵');
 assert.equal(ui.doc.querySelector('.complete-panel .eyebrow'),null);
 assert.equal(ui.doc.querySelector('.result-stats span').textContent,'학습한 카드');
 assert.match(ui.doc.querySelector('.result-stats').textContent,/10/);
 const completionButtons=[...ui.doc.querySelectorAll('.complete-actions>.btn:not(.text-button)')];
 assert.deepEqual(completionButtons.map(button=>button.dataset.action),['review-session','next']);
 assert.equal(completionButtons[0].textContent.trim(),'틀린 단어 복습 ↗');
 assert.equal(completionButtons[1].textContent.trim(),'다음 10장 학습 ↗');
 ui.click('next');assert.equal(ui.doc.querySelector('h1').textContent,terms[10].term);
 assert.equal(ui.cloudState().completed['전체'].length,10);
 }finally{ui.close();}
});
test('last batch is nine and restart preserves ratings',async()=>{
 let state=core.completeBatch(core.emptyState(),'전체',terms.slice(0,230).map(c=>c.id));state=core.rate(state,terms[0].id,'unknown');
 const ui=await setup({state});try{
 ui.click('start');assert.match(ui.doc.querySelector('.numeric').textContent,/1.*9/);
 for(let i=0;i<9;i++){ui.click('flip');ui.click('known');await wait(260);}
 assert.equal(ui.doc.querySelector('h1').textContent,'전체 단어를 모두 학습했어요.');
 assert.match(ui.doc.querySelector('.complete-actions').textContent,/이번에 모른다고 표시한 단어가 없어요/);
 assert.equal(ui.doc.querySelector('[data-action="review-session"]'),null);
 assert.ok(ui.doc.querySelector('[data-action="restart"]'));
 assert.match(styles,/\.complete-actions:not\(:has\(\[data-action="review-session"\]\)\)>\[data-action="restart"\]\{grid-column:1\/-1;justify-self:center\}/);
 ui.click('restart');
 assert.equal(ui.doc.querySelector('h1').textContent,terms[0].term);
 assert.equal(ui.cloudState().ratings[terms[0].id],'unknown');
 }finally{ui.close();}
});
test('completed category names the learned field in the heading',async()=>{
 const card=terms.find(term=>term.categories.includes('개발'));
 const ui=await setup({cards:[card]});try{
  const field=ui.doc.querySelector('input[name="scope"][value="개발"]');field.checked=true;field.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
  ui.click('start');ui.click('known');await wait(260);
  assert.equal(ui.doc.querySelector('h1').textContent,'개발 관련 단어를 모두 학습했어요.');
 }finally{ui.close();}
});
test('review uses only unknown IDs and known removes it on next visit',async()=>{
 const state=core.rate(core.emptyState(),terms[5].id,'unknown');const ui=await setup({state});try{
 ui.click('review');assert.equal(ui.doc.querySelector('h1').textContent,terms[5].term);
 ui.click('flip');ui.click('known');await wait(270);ui.click('to-study');await wait(35);assert.equal(ui.win.location.hash,'#/study');ui.click('review');
 assert.match(ui.doc.querySelector('h1').textContent,/모르는 단어가 아직 없어요/);
 }finally{ui.close();}
});
test('guest ignores browser records and can still study without persistence',async()=>{
 const ui=await setup({state:'{broken',authenticated:false});try{assert.equal(ui.doc.querySelector('#notice').textContent,'');ui.click('start');ui.click('flip');ui.click('known');await wait(270);assert.equal(ui.win.localStorage.getItem(core.STORE_KEY),'{broken');assert.equal(ui.cloudState(),null);}finally{ui.close();}
});
test('HTML in term data is text, not executable markup',async()=>{
 const cards=[{...terms[0],term:'<img src=x onerror=alert(1)>',definition:'<script>alert(1)</script>',englishTerm:''}];
 const ui=await setup({cards});try{ui.click('start');assert.equal(ui.doc.querySelector('h1 img'),null);ui.click('flip');assert.match(ui.doc.querySelector('.definition').textContent,/<script>/);assert.equal(ui.doc.querySelector('.definition script'),null);}finally{ui.close();}
});
test('admin Google login leads to list and shared editor validates categories',async()=>{
 const ui=await setup({hash:'#/admin',authenticated:false});try{
 assert.equal(ui.doc.querySelector('h1').textContent,'로그인');assert.equal(ui.win.location.hash,'#/login');ui.click('login');await wait(35);
 assert.match(ui.doc.querySelector('h1').textContent,/단어 관리/);assert.equal(ui.win.location.hash,'#/admin');assert.equal(ui.doc.querySelector('.header-login').getAttribute('aria-label'),'관리자 계정');ui.click('add');
 const form=ui.doc.querySelector('#term-form');form.elements.term.value='새 단어';form.elements.definition.value='새 뜻';
 form.dispatchEvent(new ui.win.Event('submit',{bubbles:true,cancelable:true}));await wait(10);
 assert.match(ui.doc.querySelector('#category-error').textContent,/하나 이상/);assert.equal(ui.saved(),null);
 form.querySelector('[name=categories]').checked=true;
 form.dispatchEvent(new ui.win.Event('submit',{bubbles:true,cancelable:true}));await wait(35);
 assert.equal(ui.saved().term,'새 단어');assert.equal(ui.saved().imageUrl,'');assert.equal(ui.saved().synonyms,'');assert.equal(ui.saved().antonyms,'');assert.equal(ui.saved().categories.length,1);assert.equal(ui.saved().importance,3);
 }finally{ui.close();}
});
test('clicking either card face repeatedly flips without rating or advancing',async()=>{
 const ui=await setup();try{
 ui.click('start');
 for(let i=0;i<8;i++){
  ui.doc.querySelector(i%2?'.definition>p':'.term-heading h1').click();
  assert.ok(ui.doc.querySelector(i%2?'.flashcard.front':'.flashcard.back'));
  assert.equal(ui.doc.querySelector('h1').textContent,terms[0].term);
  assert.match(ui.doc.querySelector('.numeric').textContent,/1.*10/);
 }
 assert.equal(ui.win.localStorage.getItem(core.STORE_KEY),null);
 }finally{ui.close();}
});
test('card keyboard and explicit flip buttons each toggle only once',async()=>{
 const ui=await setup();try{
 ui.click('start');ui.click('flip');assert.ok(ui.doc.querySelector('.flashcard.back'));
 ui.click('flip');assert.ok(ui.doc.querySelector('.flashcard.front'));
 for(const key of ['Enter',' ','Enter',' '])ui.doc.querySelector('.flashcard').dispatchEvent(new ui.win.KeyboardEvent('keydown',{key,bubbles:true,cancelable:true}));
 assert.ok(ui.doc.querySelector('.flashcard.front'));
 }finally{ui.close();}
});
test('reference controls and text selection do not flip the back face',async()=>{
 const card={...terms[0],sources:[{title:'Reference',url:'https://example.com'}]};
 const ui=await setup({cards:[card]});try{
 ui.click('start');ui.click('flip');ui.doc.querySelector('summary').click();
 assert.ok(ui.doc.querySelector('.flashcard.back'));
 const selection=ui.win.getSelection();const range=ui.doc.createRange();range.selectNodeContents(ui.doc.querySelector('.definition>p'));selection.addRange(range);
 ui.doc.querySelector('.definition>p').click();assert.ok(ui.doc.querySelector('.flashcard.back'));
 selection.removeAllRanges();ui.doc.querySelector('.definition>p').click();assert.ok(ui.doc.querySelector('.flashcard.front'));
 }finally{ui.close();}
});
test('rotation swaps faces at halfway, prevents double flips, and reverses direction',async()=>{
 const ui=await setup({motion:true});try{
 ui.click('start');ui.doc.querySelector('.flashcard').click();
 assert.equal(ui.animations.length,1);assert.ok(ui.doc.querySelector('.flashcard.front'));
 ui.doc.querySelector('.flashcard').click();assert.equal(ui.animations.length,1);
 ui.animations[0].finish();await wait(5);assert.ok(ui.doc.querySelector('.flashcard.back'));assert.equal(ui.animations.length,2);
 ui.click('known');assert.equal(ui.doc.querySelector('h1').textContent,terms[0].term);
 ui.animations[1].finish();await wait(5);ui.doc.querySelector('.flashcard').click();
 assert.match(ui.animations[2].keyframes[1].transform,/-90deg/);
 ui.animations[2].finish();await wait(5);assert.ok(ui.doc.querySelector('.flashcard.front'));
 ui.animations[3].finish();await wait(5);
 }finally{ui.close();}
});
test('leaving during rotation does not restore an old card',async()=>{
 const ui=await setup({motion:true});try{
 ui.click('start');ui.click('flip');ui.click('exit');
 ui.animations[0].finish();await wait(5);
 assert.equal(ui.doc.querySelector('.flashcard'),null);assert.ok(ui.doc.querySelector('[data-action=start]'));
 }finally{ui.close();}
});
test('known slides right, unknown slides left, and next card rises from below exactly once',async()=>{
 for(const rating of ['known','unknown']){
  const ui=await setup({motion:true});try{
   ui.click('start');ui.click('flip');ui.animations[0].finish();await wait(5);ui.animations[1].finish();await wait(5);
   ui.click(rating);assert.equal(ui.animations.length,3);
   assert.equal(ui.animations[2].keyframes[1].transform,`translateX(${rating==='known'?110:-110}%)`);
   assert.equal(ui.doc.querySelector('h1').textContent,terms[0].term);
   ui.click(rating);ui.doc.querySelector('.flashcard').click();assert.equal(ui.animations.length,3);await wait(5);
   assert.equal(ui.cloudState().ratings[terms[0].id],rating);
   ui.animations[2].finish();await wait(5);
   assert.equal(ui.doc.querySelector('h1').textContent,terms[1].term);
   assert.match(ui.animations[3].keyframes[0].transform,/100%/);
   ui.doc.querySelector('.flashcard').click();assert.equal(ui.animations.length,4);
   ui.animations[3].finish();await wait(5);
   assert.equal(ui.doc.querySelector('.flashcard').hasAttribute('aria-busy'),false);
   assert.match(ui.doc.querySelector('.numeric').textContent,/2.*10/);
  }finally{ui.close();}
 }
});
test('mobile horizontal swipes rate cards in their matching directions',async()=>{
 for(const [dx,rating,target] of [[120,'known','translateX(110%)'],[-120,'unknown','translateX(-110%)']]){
  const ui=await setup({motion:true,mobile:true,cards:terms.slice(0,2)});try{
   ui.click('start');const card=ui.doc.querySelector('.flashcard');
   const pointer=(type,x)=>{const event=new ui.win.Event(type,{bubbles:true,cancelable:true});Object.defineProperties(event,{pointerId:{value:1},clientX:{value:x},clientY:{value:100},button:{value:0}});card.dispatchEvent(event);};
   pointer('pointerdown',100);pointer('pointermove',100+dx);pointer('pointerup',100+dx);
   assert.equal(ui.animations.length,1);
   assert.equal(ui.animations[0].keyframes[1].transform,target);
   await wait(5);
   assert.equal(ui.cloudState().ratings[terms[0].id],rating);
   assert.match(styles,/@media\(max-width:760px\)\{\.flashcard\{touch-action:pan-y\}/);
  }finally{ui.close();}
 }
});
test('exit during outgoing slide keeps saved rating without resurrecting next card',async()=>{
 const ui=await setup({motion:true});try{
  ui.click('start');ui.click('flip');ui.animations[0].finish();await wait(5);ui.animations[1].finish();await wait(5);
  ui.click('known');ui.click('exit');ui.animations[2].finish();await wait(5);
  assert.equal(ui.doc.querySelector('.flashcard'),null);
  assert.equal(ui.cloudState().ratings[terms[0].id],'known');
 }finally{ui.close();}
});
test('last card slides out before completion, with no nonexistent next card',async()=>{
 const ui=await setup({motion:true,cards:[terms[0]]});try{
  ui.click('start');ui.click('flip');ui.animations[0].finish();await wait(5);ui.animations[1].finish();await wait(5);
  ui.click('unknown');assert.ok(ui.doc.querySelector('.flashcard'));
  ui.animations[2].finish();await wait(5);assert.equal(ui.doc.querySelector('.flashcard'),null);assert.ok(ui.doc.querySelector('.complete-panel'));
  ui.animations[3].finish();await wait(5);
 }finally{ui.close();}
});
test('rating dock occupies the same position after the card on both faces',async()=>{
 const ui=await setup();try{
  ui.click('start');
  for(let i=0;i<4;i++){
   const card=ui.doc.querySelector('.flashcard');
   assert.equal(card.nextElementSibling.className,'rating-dock');
   assert.equal(card.nextElementSibling.nextElementSibling.className,'card-footer');
   assert.equal(ui.doc.querySelector('.study-caption'),null);
   assert.equal(ui.doc.querySelector('.card-footer').firstElementChild.dataset.action,'exit');
   assert.match(styles,/\.study-shell \.card-footer \[data-action="exit"\]\{color:var\(--text-primary\)\}/);
   assert.doesNotMatch(styles,/\.study-shell \.card-footer \[data-action="exit"\]\{color:var\(--destructive\)\}/);
   assert.equal(ui.doc.body.textContent.includes('카드를 누르면 앞뒤로 계속 확인할 수 있어요.'),false);
   assert.equal(ui.doc.body.textContent.includes('이 단어, 이제 어느 정도 아세요?'),false);
   assert.deepEqual([...ui.doc.querySelectorAll('.rating-dock button')].map(b=>b.textContent),['몰라요','알아요']);
   card.click();
  }
 }finally{ui.close();}
});
test('both ratings work on the front without flipping',async()=>{
 for(const value of ['known','unknown']){
  const ui=await setup();try{
   ui.click('start');assert.ok(ui.doc.querySelector('.flashcard.front'));
   ui.click(value);await wait(5);
   assert.equal(ui.doc.querySelector('h1').textContent,terms[1].term);
   assert.equal(ui.cloudState().ratings[terms[0].id],value);
  }finally{ui.close();}
 }
});
test('logo returns home after completing ten cards even when URL is already home',async()=>{
 const ui=await setup({cards:terms.slice(0,10),hash:'#/'});try{
  assert.equal(ui.doc.querySelector('#home-link'),null);
  ui.click('start');for(let i=0;i<10;i++){ui.click('known');await wait(5);}
  assert.ok(ui.doc.querySelector('.complete-panel'));
  ui.doc.querySelector('.brand-mark').click();await wait(35);
  assert.ok(ui.doc.querySelector('.start-panel'));assert.equal(ui.doc.querySelector('.complete-panel'),null);
  assert.equal(ui.cloudState().completed['전체'].length,10);
 }finally{ui.close();}
});
test('logo navigates home even when default link navigation is intercepted',async()=>{
 for(const selector of ['.brand'])for(const hash of ['', '#/']){
  const ui=await setup({hash});try{
   ui.click('start');ui.click('flip');
   const link=ui.doc.querySelector(selector);
   link.addEventListener('click',event=>event.preventDefault());
    link.querySelector('.brand-mark').click();await wait(35);
   assert.ok(ui.doc.querySelector('.start-panel'),`${selector} with ${hash||'empty hash'}`);
   assert.equal(ui.doc.querySelector('.flashcard'),null);
  }finally{ui.close();}
 }
});
test('header navigation works with absolute same-site URLs',async()=>{
 const ui=await setup({hash:'#/'});try{
  ui.click('start');const link=ui.doc.querySelector('.brand');link.setAttribute('href','http://localhost:5174/#/');
  link.click();await wait(35);assert.ok(ui.doc.querySelector('.start-panel'));
 }finally{ui.close();}
});
test('dedicated logo home control does not depend on hosting-rewritten hrefs',async()=>{
 for(const selector of ['.brand']){
  const ui=await setup();try{
   ui.click('start');ui.doc.querySelector(selector).href='https://example.com/embedded/#/';
   ui.doc.querySelector(selector).click();await wait(35);
   assert.ok(ui.doc.querySelector('.start-panel'));assert.equal(ui.doc.querySelector('.flashcard'),null);
  }finally{ui.close();}
 }
});
test('review button has left-aligned copy, count, and a trailing arrow',async()=>{
 const ui=await setup();try{
  const review=ui.doc.querySelector('[data-action="review"]');
  assert.ok(review.querySelector('.review-copy'));
  assert.match(review.textContent,/틀린 단어 복습/);
  assert.ok(review.querySelector('.count'));
  assert.equal(review.querySelector('[aria-hidden="true"]').textContent,'↗');
 }finally{ui.close();}
});


test('home has no separate study button because 단어장 is in the navigation',async()=>{
 const ui=await setup();try{
  assert.equal(ui.doc.querySelector('.home-study-entry'),null);
  assert.equal(ui.doc.querySelector('main a[href="#/study"]'),null);
  assert.equal(ui.doc.querySelector('.header-menu-link[href="#/study"]').textContent,'단어장');
 }finally{ui.close();}
});

test('AI guide lists eleven guides followed by an active Instagram request card',async()=>{
 const ui=await setup();try{
  const section=ui.doc.querySelector('.study-field-section');
  const expected=['Threads 마케팅','상세 페이지 디자인','웹/앱 UXUI 디자인','Instagram 마케팅','Youtube 마케팅','브런치스토리 마케팅','링크드인 마케팅','이메일 마케팅','상세 페이지 기획','웹/앱 기획','웹/앱 개발 (F/E, B/E)','브랜드 디자인','PDF 디자인','프로젝트 관리 (PM)','사업 전략 (CEO)','다른 메모리칩이 필요하다면?'];
  assert.deepEqual([...section.querySelectorAll('.ai-task-grid li h3')].map(node=>node.textContent),expected);
  const links=[...section.querySelectorAll('.ai-task-grid>li:not(:last-child) .ai-task-link')];
  assert.deepEqual(links.map(node=>node.getAttribute('href')),['./thread-marketer.html','./detail-page-designer.html','./uxui-designer.html']);
  const link=links[0];
  assert.equal(link.target,'');
  assert.ok(!link.textContent.includes('↗'));
  assert.equal(section.querySelectorAll('.is-disabled[aria-disabled="true"]').length,12);
  assert.equal(section.querySelectorAll('.ai-task-grid a').length,4);
  const request=section.querySelector('.ai-task-grid>li:last-child a');
  assert.equal(request.href,'https://www.instagram.com/uxui_needesignlab/');
  assert.equal(request.target,'');
  assert.ok(!request.textContent.includes('↗'));
  assert.equal(request.getAttribute('aria-disabled'),null);
  assert.match(request.textContent,/DM/);
  assert.equal(section.querySelector('.is-disabled a, .is-disabled button, .is-disabled [tabindex]'),null);
  assert.equal(section.querySelector('.roadmap-path'),null);
  assert.equal(section.querySelector('input'),null);
  assert.equal(section.querySelector('.eyebrow'),null);
 }finally{ui.close();}
});

test('whole category cards select while subcategory row gaps preserve selection',async()=>{
 const ui=await setup();try{
  const fieldCard=category=>ui.doc.querySelector('input[name="scope"][value="'+category+'"]')?.closest('.category-group');
  fieldCard(core.CATEGORIES[4]).click();
  assert.equal(ui.doc.querySelector('input[name="scope"]:checked').value,core.CATEGORIES[4]);
  fieldCard(core.CATEGORIES[0]).querySelector('.category-card-title').click();
  assert.equal(ui.doc.querySelector('input[name="scope"]:checked').value,core.CATEGORIES[0]);
  ui.doc.querySelector('input[name="scope"][value="'+core.CATEGORIES[1]+'"]').closest('label').click();
  assert.equal(ui.doc.querySelector('input[name="scope"]:checked').value,core.CATEGORIES[1]);
  ui.doc.querySelector('.category-suboptions').click();
  assert.equal(ui.doc.querySelector('input[name="scope"]:checked').value,core.CATEGORIES[1]);
  ui.doc.querySelector('.category-composite').click();
  assert.equal(ui.doc.querySelector('input[name="scope"]:checked').value,core.CATEGORIES[0]);
 }finally{ui.close();}
});


test('selecting category cards preserves the screen and never scrolls to the top',async()=>{
 const ui=await setup();try{
  await wait(40);
  const scrollCalls=[];
  ui.win.scrollTo=options=>scrollCalls.push(options);
  const sections=ui.doc.querySelector('.home-sections');
  const marketing=ui.doc.querySelector('input[name="scope"][value="'+core.CATEGORIES[4]+'"]');
  marketing.closest('.category-group').click();
  assert.equal(marketing.checked,true);
  ui.doc.querySelector('.category-card-title').click();
  const figma=ui.doc.querySelector('input[name="scope"][value="'+core.CATEGORIES[1]+'"]');
  figma.closest('label').click();
  assert.equal(figma.checked,true);
  await wait(40);
  assert.equal(ui.doc.querySelector('.home-sections'),sections);
  assert.deepEqual(scrollCalls,[]);
  ui.click('start');
  assert.ok(ui.doc.querySelector('.session-name').textContent.startsWith(core.CATEGORIES[1]));
 }finally{ui.close();}
});

test('mobile search icon opens the field and closes with Escape or outside click without eager loading',async()=>{
 const ui=await setup({mobile:true,preloadStudy:false});try{
  const toggle=ui.doc.querySelector('.header-search-toggle'),wrapper=toggle.parentElement;
  assert.equal(toggle.getAttribute('aria-label'),'단어 검색 열기');
  assert.equal(toggle.getAttribute('aria-expanded'),'false');
  toggle.click();
  assert.ok(wrapper.classList.contains('is-open'));
  assert.equal(toggle.getAttribute('aria-expanded'),'true');
  assert.equal(ui.doc.activeElement.id,'home-term-search');
  assert.equal(ui.calls.catalog,0);
  ui.doc.activeElement.dispatchEvent(new ui.win.KeyboardEvent('keydown',{key:'Escape',bubbles:true}));
  assert.equal(wrapper.classList.contains('is-open'),false);
  assert.equal(ui.doc.activeElement,toggle);
  toggle.click();ui.doc.querySelector('#main').click();
  assert.equal(wrapper.classList.contains('is-open'),false);
 }finally{ui.close();}
});

test('home search filters saved terms, reveals definitions and clears results safely',async()=>{
 const ui=await setup({authenticated:false});try{
  assert.equal(ui.doc.querySelector('.home-sections').firstElementChild.getAttribute('aria-labelledby'),'ai-guide-title');
  assert.equal(ui.doc.querySelector('.header-login').previousElementSibling.className,'header-search');
  assert.equal(ui.doc.querySelector('#home-search-title'),null);
  const input=ui.doc.querySelector('#home-term-search');
  input.value=terms[0].term;input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
  assert.equal(ui.doc.querySelector('#header-search-panel').hidden,false);
  input.dispatchEvent(new ui.win.KeyboardEvent('keydown',{key:'Escape',bubbles:true}));
  assert.equal(ui.doc.querySelector('#header-search-panel').hidden,true);
  ui.doc.querySelector('#home-search-form').dispatchEvent(new ui.win.Event('submit',{bubbles:true,cancelable:true}));
  assert.equal(ui.doc.querySelector('#header-search-panel').hidden,false);
  const result=ui.doc.querySelector('.home-search-result');
  assert.ok(result.textContent.includes(terms[0].term));
  assert.ok(!ui.doc.querySelector('#home-search-results').textContent.includes(terms[0].definition));
  assert.equal(result.getAttribute('href'),'./#/term/'+encodeURIComponent(terms[0].id));
  assert.equal(result.target,'_blank');
  assert.ok(result.rel.includes('noopener'));
  const english=terms.find(term=>term.englishTerm);
  input.value=english.englishTerm.toUpperCase();input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
  assert.ok(ui.doc.querySelector('#home-search-results').textContent.includes(english.term));
  input.value='<img src=x onerror=alert(1)>';input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
  assert.equal(ui.doc.querySelectorAll('.home-search-result').length,0);
  assert.ok(ui.doc.querySelector('#home-search-status').textContent);
  input.value='  ';input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
  assert.equal(ui.doc.querySelector('#home-search-status').textContent,'');
  assert.equal(ui.doc.querySelector('#header-search-panel').hidden,true);
 }finally{ui.close();}
});

test('step page study link opens only that page’s terms, in the given order',async()=>{
 const ids=[terms[2].id,terms[0].id,'missing-term',terms[2].id];
 const ui=await setup({hash:'#/study/terms/'+ids.map(encodeURIComponent).join(','),preloadStudy:false});
 try{
  await new Promise(resolve=>setTimeout(resolve,0));
  const text=ui.doc.querySelector('main').textContent;
  assert.match(text,/이 페이지 단어 학습 중/);
  assert.match(ui.doc.querySelector('.study-position').textContent,/1\s*\/\s*2/);
  assert.ok(ui.doc.querySelector('.flashcard').textContent.includes(terms[2].term));
 }finally{ui.close();}
});

test('home sends exactly one Viewed Home Page event and admin/login screens tell replay to stop',async()=>{
 const ui=await setup({preloadStudy:false});
 try{
  assert.equal(JSON.stringify(ui.win.__tracked),JSON.stringify([['Viewed Home Page',{prompt_version:'BA400.4'}]]));
  ui.win.location.hash='#/login';
  await new Promise(resolve=>setTimeout(resolve,20));
  assert.equal(ui.win.__replayRoutes.at(-1),'#/login');
 }finally{ui.close();}
});

test('nav account shows the profile photo, a placeholder without one, and login text when logged out',()=>{
 const win=new Window({url:'https://example.test/'});
 try{
  win.document.write(html);
  const link=()=>win.document.querySelector('.header-login');
  setHeaderAccount(win.document,win,{photoURL:'https://lh3.example/photo.jpg',isAdmin:false});
  assert.equal(link().querySelector('img').getAttribute('src'),'https://lh3.example/photo.jpg');
  assert.equal(link().querySelector('img').getAttribute('alt'),'');
  assert.ok(win.localStorage.getItem('jarvist-header-account'));
  setHeaderAccount(win.document,win,{photoURL:'javascript:alert(1)',isAdmin:true});
  assert.equal(link().querySelector('img'),null);
  assert.ok(link().querySelector('.header-avatar-placeholder'));
  assert.equal(link().getAttribute('aria-label'),'관리자 계정');
  setHeaderAccount(win.document,win,null);
  assert.equal(link().textContent,'로그인');
  assert.equal(link().classList.contains('header-avatar'),false);
  assert.equal(win.localStorage.getItem('jarvist-header-account'),null);
 }finally{win.close();}
});
