import test from 'node:test';
import {libraryMarkup} from '../src/library.js';
import assert from 'node:assert/strict';
import {withAdded} from '../src/added-terms.js';
import {polite} from '../src/polite.js';
import {readFile} from 'node:fs/promises';
import {Window} from 'happy-dom';
import * as core from '../src/core.js';
import {initHeader,setHeaderAccount} from '../src/header.js';
import {loadingMarkup,skeletonWordsMarkup,skeletonTermMarkup,watchSlowLoad} from '../src/loading.js';
import {mountGoalBoard} from '../src/grapes.js';
import {mountSearch,parseSearch} from '../src/search.js';
import {linkTerms} from '../src/term-links.js';
import {TERM_LOOKS} from '../src/term-looks.js';
import {wordMapMarkup,watchWordMap,graphGroups} from '../src/word-map.js';
import {cardAnswer} from '../src/practice-words.js';
import {PRACTICE_IMAGES} from '../src/practice-images.js';
const html=await readFile(new URL('../public/index.html',import.meta.url),'utf8');
const source=await readFile(new URL('../src/app.js',import.meta.url),'utf8');
const styles=await readFile(new URL('../src/style.css',import.meta.url),'utf8');
const terms=core.normalizeCatalog(JSON.parse(await readFile(new URL('../public/terms.json',import.meta.url),'utf8')));
// The words as the site shows them: the list above with the ones that go out with the site.
const published=core.normalizeCatalog(withAdded(JSON.parse(await readFile(new URL('../public/terms.json',import.meta.url),'utf8'))));
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
async function setup({cards=terms,state,hash='#/',motion=false,mobile=false,authenticated=true,cloudState,prioritized=false,manualClock=false,preloadStudy=true,catalogLoader}={}){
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
 win.__replayRoutes=[];win.__events=[];win.__deps={PRACTICE_IMAGES,wordMapMarkup,watchWordMap,graphGroups,cardAnswer,libraryMarkup,linkTerms,TERM_LOOKS,track:(name,properties)=>win.__events.push([name,{...properties}]),...core,mountSearch,parseSearch,mountGoalBoard,loadingMarkup,skeletonWordsMarkup,skeletonTermMarkup,watchSlowLoad,initHeader,setHeaderAccount,initAnalytics:()=>Promise.resolve(null),updateReplayForRoute:hash=>win.__replayRoutes.push(hash),nextBatch:testNextBatch,e:core.escapeHtml,configured:true,loadCatalog:async()=>{calls.catalog++;return catalogLoader?catalogLoader():cards;},currentAdmin:async()=>admin,login:async()=>{admin=true;user={uid:'admin-user',email:'admin@example.com',emailVerified:true};},logout:async()=>{admin=false;},currentUser:async()=>{calls.user++;return user;},userLogin:async email=>{user={uid:'approved-user',email,emailVerified:true};},requestPasswordSetup:async email=>{passwordSetupEmail=email;},userLogout:async()=>{user=null;},loadStudyState:async()=>{calls.state++;return savedCloudState;},saveStudyState:async value=>{savedCloudState=value;},requestAccountDeletion:async()=>{deletionRequested=true;},writeTerm:async value=>{saved=value;},deleteTerm:async()=>{},seedCatalog:async()=>{}};
 const body=source.replace(/^import .*;\r?\n/gm,'');
 const bindings=Object.keys(win.__deps).join(',');
 win.eval(`{ ${manualClock?'const Date=class extends window.Date {static now(){return window.__testClock.now;}};':''} const {${bindings}} = window.__deps; ${body} window.__prepareStudy=async()=>{await ensureStudyData();if(!location.hash||location.hash==='#/')home();}; }`);
 await wait(35);
 if(preloadStudy)await win.__prepareStudy();
 return {win,doc:win.document,animations,calls,advanceTime(ms){assert.ok(manualClock);clock.now+=ms;for(const callback of [...clock.intervals.values()])callback();},timerCount:()=>clock.intervals.size,click(action){if((action==='start'||action==='review')&&!win.document.querySelector(`[data-action="${action}"]`)){const entry=win.document.createElement('button');entry.dataset.action=action;entry.id='study-entry';win.document.querySelector('main').append(entry);}const el=win.document.querySelector(`[data-action="${action}"]`) || (action==='flip'?win.document.querySelector('.flashcard'):null);assert.ok(el,`button ${action}`);if(action==='start'&&el.dataset.category)el.dataset.category='전체';el.click();},saved:()=>saved,passwordSetupEmail:()=>passwordSetupEmail,cloudState:()=>savedCloudState,deletionRequested:()=>deletionRequested,clipboardText:()=>clipboardText,close(){win.dispatchEvent(new win.Event('pagehide'));win.close();}};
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
test('the share button next to 암기 완료 copies the word address and says so in a toast',async()=>{
 const ui=await setup({hash:'#/term/'+encodeURIComponent(terms[0].id),authenticated:false});try{
  let copied='';
  Object.defineProperty(ui.win.navigator,'clipboard',{configurable:true,value:{writeText:async text=>{copied=text;}}});
  const share=ui.doc.querySelector('.term-actions [data-share]');
  assert.equal(share.previousElementSibling.dataset.action,'word-rate');
  share.click();await wait(10);
  assert.ok(copied.endsWith('#/term/'+encodeURIComponent(terms[0].id)));
  assert.equal(ui.doc.querySelector('#toast').textContent,'링크를 복사했어요.');
 }finally{ui.close();}
});
test('search also looks inside guide pages and word meanings, names first',async()=>{
 const win=(await setup({hash:'#/',preloadStudy:false}));try{
  const root=win.doc.createElement('div');win.doc.body.append(root);
  const list=[{id:'a',term:'창고',englishTerm:'',definition:'물건을 두는 곳'},{id:'b',term:'선반',englishTerm:'',definition:'창고 안에 두는 것'}];
  mountSearch({root,window:win.win,query:'창고',from:'study',guides:[{title:'정리',description:'설명',href:'./x.html'}],getTerms:()=>list,loadTerms:async()=>list,e:core.escapeHtml,bilingual:()=>'',loadGuideText:async()=>({'./x.html':'먼저 창고를 만들어요.'})});
  await wait(10);
  assert.deepEqual([...root.querySelectorAll('[data-group="study"] .search-term')].map(node=>node.textContent),['창고','선반']);
  assert.equal(root.querySelector('[data-group="guide"] .search-snippet').textContent,'먼저 창고를 만들어요.');
 }finally{win.close();}
});
test('the SDK card shows the kinds table under its last question',async()=>{
 assert.equal(core.QA_TABLES['glossary-r190'].rows.length,6);
});
test('the marked sentence of a meaning is highlighted and the list shows no marks',async()=>{
 const ui=await setup({hash:'#/term/glossary-r178',catalogLoader:async()=>[{...terms[0],id:'glossary-r178',definition:'앞 문장이에요. ==가장 중요한 문장이에요.=='}]});try{
  await wait(20);
  assert.equal(ui.doc.querySelector('.definition mark.key-point').textContent,'가장 중요한 문장이에요.');
  ui.win.location.hash='#/study';await wait(20);
  assert.ok(!ui.doc.querySelector('.word-list').textContent.includes('=='));
 }finally{ui.close();}
});
test('a word page shows the vibe coding moment right under the work one',async()=>{
 const ui=await setup({hash:'#/term/glossary-r167',preloadStudy:false,authenticated:false});
 try{
  const vibe=ui.doc.querySelector('.term-detail .term-vibe');
  assert.equal(vibe.previousElementSibling.querySelector('h2').textContent,'회사에서 이 단어를 언제 듣거나 보게 될까요?');
  assert.equal(vibe.querySelector('h2').textContent,'나 혼자 바이브 코딩으로 앱 만들 때 이 단어를 언제 보게 될까요?');
  assert.match(vibe.querySelector('p').textContent,/바이브 코딩/);
 }finally{ui.close();}
});
test('the compared words show one table under the vibe section and link to each other',async()=>{
 const ids=['glossary-r218','added-warehouse','glossary-r158'];
 for(const id of ids){
  const ui=await setup({cards:published,hash:'#/term/'+id,preloadStudy:false,authenticated:false});
  try{
   const section=ui.doc.querySelector('.term-detail .term-compare');
   assert.ok(section.previousElementSibling.classList.contains('term-vibe'));
   assert.equal(section.querySelector('h2').textContent,'헷갈리는 단어들을 비교 분석해볼게요');
   assert.equal(section.querySelectorAll('tbody tr').length,id==='glossary-r158'?12:6);
   const links=[...ui.doc.querySelectorAll('.term-detail .related-card')].map(a=>a.getAttribute('href'));
   // 데이터베이스 카드는 비교표가 두 개라 관련 단어 3칸 중 이 묶음에는 웨어하우스만 둔다.
   for(const other of ids.filter(x=>x!==id&&!(id==='glossary-r158'&&x==='glossary-r218')))assert.ok(links.includes('#/term/'+other),id+' -> '+other);
  }finally{ui.close();}
 }
});
test('references have their own section on a word page, and none without references',async()=>{
 for(const sources of [[{title:'공식 안내',url:'https://example.com/a'}],[]]){
  const cards=terms.map(term=>term.id==='glossary-r167'?{...term,sources}:term);
  const ui=await setup({cards,hash:'#/term/glossary-r167',preloadStudy:false,authenticated:false});
  try{
   const section=ui.doc.querySelector('.term-detail .term-references');
   if(!sources.length){assert.equal(section,null);continue;}
   assert.equal(section.querySelector('h2').textContent,'참고 자료');
   assert.equal(section.querySelector('a').href,'https://example.com/a');
   assert.equal(section.querySelector('a').target,'_blank');
  }finally{ui.close();}
 }
});

test('every word page asks what was hard, just above the related words',async()=>{
 const ui=await setup({hash:'#/term/glossary-r167',preloadStudy:false,authenticated:false});
 try{
  const ask=ui.doc.querySelector('.term-detail .term-feedback');
  assert.equal(ask.querySelector('h2').textContent,'어려운 부분이 있었다면 알려주세요');
  assert.ok(ask.nextElementSibling.classList.contains('term-related'));
  const link=ask.querySelector('a');
  assert.equal(ask.querySelector('button'),null);
  assert.equal(link.textContent,'DM으로 알려주기');
  assert.equal(link.href,'https://ig.me/m/uxui_needesignlab');
 }finally{ui.close();}
});
test('a question and answer in a word text gets its own title, without a divider',async()=>{
 const ui=await setup({cards:published,hash:'#/term/glossary-r167',preloadStudy:false,authenticated:false});
 try{
  const blocks=[...ui.doc.querySelectorAll('.term-detail .term-qa')];
  assert.ok(blocks.length>0);
  for(const block of blocks){
   assert.equal(block.querySelector('h3').textContent,'💡 관련 질문 & 대답');
   assert.match(block.querySelector('p').textContent,/^Q\.[\s\S]*\nA\./);
  }
  assert.deepEqual([...ui.doc.querySelectorAll('.term-detail .definition .preserve')].filter(p=>!p.closest('.term-qa')&&/^Q\./m.test(p.textContent)).map(p=>p.textContent),[]);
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

test('단어장 loads once, shows every word and restores saved progress',async()=>{
 let resolve;
 const pending=new Promise(done=>{resolve=done;});
 const saved=core.rate(core.emptyState(),terms[0].id,'unknown');
 const ui=await setup({hash:'#/study',preloadStudy:false,cloudState:saved,catalogLoader:()=>pending});try{
  assert.equal(ui.calls.catalog,1);
  assert.ok(ui.doc.querySelector('.study-entry'));
  assert.equal(ui.doc.querySelectorAll('.study-entry .skeleton-row').length,6);
  assert.equal(ui.doc.querySelector('.study-load-status').textContent,'단어를 불러오는 중이에요.');
  resolve(terms);await wait(5);
  const field=ui.doc.querySelector('.wordbook .study-field-section[aria-labelledby="start-title"]');
  assert.ok(field);assert.equal(field.hidden,false);
  assert.equal(ui.doc.querySelector('main h1').textContent,'단어장');
  // Every word is on screen at once, each with its meaning; one button reads them out.
  // The ten-card study session has no button here any more; ui.click('start') still drives its screens.
  assert.equal(field.querySelectorAll('.word-row').length,terms.length);
  assert.equal(field.querySelectorAll('[data-action="listen"]').length,1);
  assert.deepEqual([...field.querySelectorAll('[data-filter="category"] [role="option"]')].map(el=>el.textContent),['전체 카테고리',...core.CATEGORIES]);
  assert.equal(field.querySelector('#filter-category').textContent,'전체 카테고리');
  assert.equal(field.querySelector('#filter-level').textContent,'전체 레벨');
  assert.equal(field.querySelector('#filter-sort').textContent,'레벨 낮은순');
  assert.equal(ui.doc.querySelector('.header-menu-link[aria-current="page"]').textContent,'단어장');
  assert.equal(ui.doc.title,'단어장');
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

test('단어장 rows are filtered by category and level and rated in place',async()=>{
 const ui=await setup({hash:'#/study'});try{
  const choose=async(key,value)=>{ui.doc.querySelector(`#filter-${key}`).click();ui.doc.querySelector(`[data-filter="${key}"] [data-value="${value}"]`).click();await wait(5);};
  await choose('level','Lv1');
  assert.equal(ui.doc.querySelectorAll('.word-row').length,terms.filter(term=>core.TERM_LEVELS[term.id]===1).length);
  await choose('level','전체');
  const names=()=>[...ui.doc.querySelectorAll('.word-term')].map(el=>el.textContent);
  await choose('sort','ㅎ-ㄱ순');
  assert.deepEqual(names(),terms.map(term=>term.term).sort((a,b)=>b.localeCompare(a,'ko')));
  await choose('sort','레벨 낮은순');
  const levels=[...ui.doc.querySelectorAll('.word-row .term-level')].map(el=>Number(el.textContent.slice(2)));
  assert.deepEqual(levels,[...levels].sort((a,b)=>a-b));
  await choose('sort','레벨 낮은순');
  await choose('category','마케팅');
  assert.equal(ui.doc.querySelector('#filter-category').textContent,'마케팅');
  assert.equal(ui.doc.querySelectorAll('.word-row').length,core.eligible(terms,'마케팅').length);
  // One button a word, a check: press to mark it known, press again to take it off.
  assert.equal(ui.doc.querySelectorAll('.word-rate').length,ui.doc.querySelectorAll('.word-row').length);
  const check=ui.doc.querySelector('.word-rate'),id=check.dataset.id;
  assert.match(check.getAttribute('aria-label'),/알아요$/);
  assert.ok(check.querySelector('svg'));
  check.click();await wait(5);
  assert.equal(check.getAttribute('aria-pressed'),'true');
  assert.equal(ui.cloudState().ratings[id],'known');
  check.click();await wait(5);
  assert.equal(check.getAttribute('aria-pressed'),'false');
  assert.equal(ui.cloudState().ratings[id],undefined);
 }finally{ui.close();}
});

test('a word title on 단어장 opens its detail screen in the same window',async()=>{
 const ui=await setup({hash:'#/study'});try{
  const link=ui.doc.querySelector('.word-term a');
  assert.match(link.getAttribute('href'),/^#\/term\//);
  assert.equal(link.hasAttribute('target'),false);
  ui.win.location.hash=link.getAttribute('href');await wait(20);
  assert.ok(ui.doc.querySelector('.term-detail .definition'));
  assert.equal(ui.doc.querySelector('.term-detail .term-back a').getAttribute('href'),'#/study');
 }finally{ui.close();}
});

test('the detail screen has the same check button, opened by its address too',async()=>{
 const term=terms[0],saved=core.rate(core.emptyState(),terms[1].id,'unknown');
 const ui=await setup({hash:'#/term/'+encodeURIComponent(term.id),preloadStudy:false,cloudState:saved});try{
  const check=ui.doc.querySelector('.term-detail .word-rate');
  assert.equal(check.textContent,'암기 완료');
  assert.equal(check.getAttribute('aria-pressed'),'false');
  check.click();await wait(30);
  assert.equal(check.getAttribute('aria-pressed'),'true');
  assert.equal(ui.cloudState().ratings[term.id],'known');
  assert.equal(ui.cloudState().ratings[terms[1].id],'unknown');
 }finally{ui.close();}
});

test('음성 학습 plays only the words not marked as known, one after another',async()=>{
 const saved=core.rate(core.emptyState(),[...terms].sort((a,b)=>b.importance-a.importance)[0].id,'known');
 const ui=await setup({hash:'#/study',cloudState:saved});try{
  const played=[];let player;
  ui.win.Audio=class{constructor(){player=this;}play(){played.push(this.src);return Promise.resolve();}pause(){this.paused=true;}};
  const button=ui.doc.querySelector('[data-action="listen"]');
  assert.equal(button.textContent,'음성 학습');
  assert.equal(ui.doc.querySelector('[data-action="review"]'),null);
  button.click();await wait(10);
  const order=[...ui.doc.querySelectorAll('.word-rate[aria-pressed="false"]')].map(el=>`./audio/${el.dataset.id}.mp3`);
  assert.deepEqual(played,[order[0]]);
  player.onended();assert.equal(played[1],order[1]);
  player.onerror();assert.equal(played[2],order[2]);
  assert.equal(button.textContent,'일시 중지');assert.ok(button.querySelector('svg'));
  // Pause, then go on with the same file; leaving the screen ends it.
  button.click();await wait(10);
  assert.equal(button.textContent,'이어 듣기');assert.equal(player.paused,true);
  const count=played.length;button.click();await wait(10);
  assert.equal(button.textContent,'일시 중지');assert.equal(played.at(-1),played[count-1]);
  ui.win.location.hash='#/';await wait(30);
  assert.equal(player.onended,null);
 }finally{ui.close();}
});

test('음성 학습 reads a word without an mp3 in the machine voice, then goes on',async()=>{
 const ui=await setup({hash:'#/study'});try{
  const played=[],said=[];let player,cancelled=0;
  ui.win.Audio=class{constructor(){player=this;}play(){played.push(this.src);return Promise.resolve();}pause(){}};
  ui.win.SpeechSynthesisUtterance=class{constructor(text){this.text=text;}};
  Object.defineProperty(ui.win,'speechSynthesis',{configurable:true,value:{speak:item=>said.push(item),cancel:()=>cancelled++}});
  // Each reading takes a second.
  let clock=0;Object.defineProperty(ui.win.performance,'now',{configurable:true,value:()=>clock+=1000});
  const first=ui.doc.querySelector('.word-term').textContent;
  ui.doc.querySelector('[data-action="listen"]').click();await wait(10);
  player.onerror();
  assert.equal(said.at(-1).text,first);assert.equal(said.at(-1).lang,'ko-KR');
  for(let i=0;i<200&&played.length<2;i++)said.at(-1).onend();
  assert.equal(played.length,2);
  // The whole card is read, in pieces short enough not to be cut off.
  assert.ok(said.some(item=>item.text==='회사에서 이 단어를 언제 듣거나 보게 될까요?'));
  assert.ok(said.every(item=>item.text.length<=80));
  player.onerror();
  const sentence=said.at(-1);
  ui.doc.querySelector('[data-action="listen"]').click();await wait(10);
  assert.equal(cancelled,1);assert.equal(sentence.onend,null);
  // Going on reads the same sentence again.
  ui.doc.querySelector('[data-action="listen"]').click();await wait(10);
  assert.equal(said.at(-1).text,sentence.text);assert.notEqual(said.at(-1),sentence);
 }finally{ui.close();}
});

test('a word with a story shows it under 관련 이야기, within 500 characters and 2,000 in all',async()=>{
 for(const [id,story] of Object.entries(core.TERM_STORIES)){assert.ok(published.some(term=>term.id===id),id);assert.ok(story.length<=500,id);}
 assert.equal(published.length,terms.length+21);
 assert.ok(!published.some(term=>term.term==='AI 토큰'||term.term==='디자인 토큰'));
 assert.ok(published.some(term=>term.term==='접근 토큰'));
 const funnel=published.find(term=>term.id==='glossary-r201');
 assert.ok(funnel.explanation.includes('AARRR')&&funnel.definition.includes('깔때기'));
 assert.notEqual(published.find(term=>term.id==='glossary-r154').definition,terms.find(term=>term.id==='glossary-r154').definition);
 // A text the admin saved in the database wins over the one written in the code.
 assert.equal(withAdded([{id:'glossary-r154',term:'스킬',definition:'관리자가 고친 글'}])[0].definition,'관리자가 고친 글');
 for(const term of published)assert.ok(term.definition.length+term.explanation.length+(core.TERM_STORIES[term.id]||'').length+(core.VIBE_USES[term.id]||'').length+(core.MEMORY_AIDS[term.id]||'').length<=2000,term.id);
 const id=Object.keys(core.TERM_STORIES)[0];
 const ui=await setup({hash:'#/term/'+id});try{
  const story=ui.doc.querySelector('.term-story');
  assert.equal(story.querySelector('h2').textContent,'이와 관련된 재미있는 이야기');
  assert.equal(story.querySelector('p').textContent,core.TERM_STORIES[id].replaceAll('**',''));
  assert.equal(Boolean(story.querySelector('strong')),core.TERM_STORIES[id].includes('**'));
 }finally{ui.close();}
});

test('the word screen reads its one word: name, meaning, example and story',async()=>{
 const id=Object.keys(core.TERM_STORIES)[0],term=terms.find(item=>item.id===id);
 const saved=core.rate(core.emptyState(),id,'known');
 const ui=await setup({hash:'#/term/'+id,cloudState:saved});try{
  const said=[];let player,clock=0;
  ui.win.Audio=class{constructor(){player=this;}play(){return Promise.resolve();}pause(){}};
  ui.win.SpeechSynthesisUtterance=class{constructor(text){this.text=text;}};
  Object.defineProperty(ui.win,'speechSynthesis',{configurable:true,value:{speak:item=>said.push(item),cancel:()=>{}}});
  Object.defineProperty(ui.win.performance,'now',{configurable:true,value:()=>clock+=1000});
  const button=ui.doc.querySelector('.term-detail [data-action="listen"]');
  button.click();await wait(10);
  player.onerror();
  for(let i=0;i<60&&button.textContent==='일시 중지';i++)said.at(-1).onend();
  const heard=said.map(item=>item.text).join(' ').replace(/\s+/g,' ');
  assert.ok(heard.includes(term.term));
  // Each subheading is its own sentence, in the order of the screen.
  const texts=said.map(item=>item.text);
  assert.ok(texts.indexOf('회사에서 이 단어를 언제 듣거나 보게 될까요?')>0&&texts.indexOf('회사에서 이 단어를 언제 듣거나 보게 될까요?')<texts.indexOf('이와 관련된 재미있는 이야기'));
  assert.ok(heard.includes(core.TERM_STORIES[id].split('.')[0].replaceAll('**','').replace(/\s+/g,' ')));
  assert.equal(button.textContent,'음성 학습');
 }finally{ui.close();}
});

test('a slow 단어장 load says so after 8 seconds and offers a reload after 20',async()=>{
 const ui=await setup({preloadStudy:false,catalogLoader:()=>new Promise(()=>{})});try{
  const timers=new Map(),realTimeout=ui.win.setTimeout.bind(ui.win);
  ui.win.setTimeout=(run,delay,...rest)=>delay>=8000?timers.set(delay,run):realTimeout(run,delay,...rest);
  ui.win.location.hash='#/study';await wait(20);
  assert.equal(ui.doc.querySelector('[data-action="reload"]'),null);
  timers.get(8000)();
  assert.equal(ui.doc.querySelector('.study-load-status').textContent,'조금 오래 걸리고 있어요.');
  timers.get(20000)();
  assert.ok(ui.doc.querySelector('.study-entry [data-action="reload"]'));
  assert.equal(ui.doc.querySelectorAll('.skeleton-row').length,6);
 }finally{ui.close();}
});

test('a slow word page shows its shape, then says so and offers a reload',async()=>{
 const ui=await setup({preloadStudy:false,catalogLoader:()=>new Promise(()=>{})});try{
  const timers=new Map(),realTimeout=ui.win.setTimeout.bind(ui.win);
  ui.win.setTimeout=(run,delay,...rest)=>delay>=8000?timers.set(delay,run):realTimeout(run,delay,...rest);
  ui.win.location.hash='#/term/'+terms[0].id;await wait(20);
  assert.ok(ui.doc.querySelector('.term-detail .skeleton-grid'));
  timers.get(8000)();timers.get(20000)();
  assert.equal(ui.doc.querySelector('.study-load-status').textContent,'조금 오래 걸리고 있어요.');
  assert.ok(ui.doc.querySelector('.term-detail [data-action="reload"]'));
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
  assert.equal(ui.calls.catalog,0);
  search(ui,terms[0].term);await wait(5);
  assert.deepEqual(ui.calls,{catalog:1,user:0,state:0});
  resolve(terms);await wait(5);
  assert.ok(ui.doc.querySelector('[data-group="study"] .home-search-result'));
  assert.equal(ui.calls.user,0);
 }finally{ui.close();}
 let finish;
 const loading=new Promise(done=>{finish=done;});
 const other=await setup({hash:'#/study',preloadStudy:false,catalogLoader:()=>loading});try{
  other.doc.querySelector('.brand').click();
  finish(terms);await wait(5);
  assert.equal(other.doc.querySelector('.flashcard'),null);
  assert.ok(other.doc.querySelector('.study-field-section'));
 }finally{other.close();}
});

test('homepage shows actual category counts and 10-card session with bilingual term',async()=>{
 const ui=await setup();try{
 assert.match(ui.doc.body.textContent,/139/);
 ui.click('start');assert.match(ui.doc.querySelector('.numeric').textContent,/1.*10/);
 assert.equal(ui.doc.querySelector('h1').textContent,terms[0].term);assert.equal(ui.doc.querySelector('.english').textContent,terms[0].englishTerm);
 assert.equal(ui.doc.querySelector('.term-level').textContent,`Lv${core.TERM_LEVELS[terms[0].id]}`);
 assert.match(ui.doc.querySelector('.term-level').getAttribute('aria-label'),/난이도 레벨/);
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
  for(const category of core.CATEGORIES){
   const option=ui.doc.querySelector(`[data-action="start"][data-category="${category}"]`);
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
  assert.ok(ui.doc.querySelector('.flashcard.back'));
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
  ui.doc.querySelector('[data-action="start"][data-category="마케팅"]').click();
  assert.equal(ui.doc.querySelector('.session-name').textContent,'마케팅 단어 학습 중');
 }finally{ui.close();}
});
test('card back renders example labels as same-size bold subheadings above their copy',async()=>{
 // 다시 쓴 카드에는 바이브 코딩·암기 섹션이 더 붙으므로, 그런 글이 없는 임시 id로 확인한다.
 const structured={...terms.find(term=>term.explanation),id:'test-plain-card'};
 const ui=await setup({cards:[structured]});
 try{
  ui.click('start');
  ui.click('flip');
  assert.equal(ui.doc.querySelector('.definition>p').textContent,structured.definition);
  const examples=[...ui.doc.querySelectorAll('.definition-example')];
  assert.deepEqual(examples.map(node=>node.querySelector('h2').textContent),['회사에서 이 단어를 언제 듣거나 보게 될까요?']);
  assert.equal(examples[0].querySelector('p').textContent,structured.explanation);
  assert.equal(ui.doc.querySelector('.example'),null);
  assert.match(styles,/\.back \.term-heading\{border-bottom:0;padding-bottom:0;margin-bottom:var\(--space-06\)\}/);
  assert.match(styles,/\.definition-example h2\{[^}]*font-size:inherit;[^}]*font-weight:var\(--weight-semibold\)/);
 }finally{ui.close();}
});
test('card back shows only populated synonym and antonym sections after examples',async()=>{
 const base={...terms.find(term=>term.explanation),id:'test-plain-card'},related={...base,synonyms:'유사 개념 A, 유사 개념 B',antonyms:'반대 개념'};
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
   ui.click('start');const media=ui.doc.querySelector(selector);
   assert.ok(media);assert.equal(media.previousElementSibling.className,'term-heading');assert.equal(media.nextElementSibling.className,'definition');
   if(media.tagName==='IMG'){assert.equal(media.getAttribute('loading'),'lazy');assert.equal(media.alt,`${term.term} 참고 이미지`);}
   else assert.equal(media.getAttribute('preload'),'metadata');
  }finally{ui.close();}
 }
 assert.match(styles,/\.term-reference-media\{[^}]*margin:0 0 var\(--space-06\)/);
});
test('every word of the list has a level from 1 to 5',()=>{
 for(const term of terms)assert.ok([1,2,3,4,5].includes(core.TERM_LEVELS[term.id]),term.id);
});
test('category tags and the word level use the same top row on both faces',async()=>{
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
test('wordbook category cards reuse the home guide card markup, without radio buttons',async()=>{
 const ui=await setup();try{
  const field=ui.doc.querySelector('.study-field-section[aria-labelledby="start-title"]');
  const cards=[...field.querySelectorAll('.ai-task-grid [data-action="start"]')];
  assert.deepEqual(cards.map(card=>card.dataset.category),['UX/UI 디자인','피그마','AI 툴','개발','마케팅']);
  assert.deepEqual([...field.querySelectorAll('.ai-group-title')].map(node=>node.textContent),['디자인, 브랜딩','개발, 기술','마케팅']);
  assert.equal(field.querySelector('input'),null);
  for(const card of cards){
   assert.match(card.className,/ai-task-card ai-task-link/);
   assert.deepEqual([...card.children].map(node=>node.className.split(' ')[0]),['ai-task-icon','ai-task-title','ai-task-description','ai-task-open']);
  }
  assert.equal(field.querySelectorAll('[data-action="review"]').length,1);
  assert.doesNotMatch(styles,/radio-mark|bento-grid/);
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
  assert.deepEqual([...ui.doc.querySelectorAll('.header-menu-link')].filter(link=>!link.hidden).map(link=>[link.textContent,link.getAttribute('href')]).flat(),['학습 가이드','#/','단어장','#/study','자료실','#/library']);
  assert.equal(ui.doc.querySelector('.header-menu-link[aria-current="page"]').textContent,'학습 가이드');
  assert.equal(ui.doc.title,'학습 가이드');
 }finally{ui.close();}
});
test('자료실 shows every post open, newest first',async()=>{
 const ui=await setup({hash:'#/library'});try{
  assert.equal(ui.doc.title,'자료실');
  const items=ui.doc.querySelectorAll('.board-item');
  assert.ok(items.length>=1);
  assert.equal(ui.doc.querySelectorAll('.board details, .board summary, .board svg').length,0);
  assert.equal(items[0].querySelector('.board-head .board-title').textContent,'어려운 설명을 쉽게 해주는 스킬');
  assert.equal(items[0].querySelectorAll('.board-table tbody tr').length,5);
  assert.equal(items[0].querySelectorAll('.board-body p, .board-link').length,0);
  assert.equal(items[1].querySelector('.board-head .board-title').textContent,'스킬 모아둔 웹사이트');
  assert.equal(items[1].querySelector('.board-link a').getAttribute('href'),'https://claudeatlas.com/');
  assert.equal(items[2].querySelector('.board-head .board-title').textContent,'AI 소식 브리핑 스킬');
  assert.equal(items[2].querySelector('.board-link a').getAttribute('href'),'https://github.com/realbeginnerr/ai-news-setup');
  assert.equal(ui.doc.querySelectorAll('.board a[href^="#"]').length,0);
 }finally{ui.close();}
});
test('the browser tab title is the same as the menu name',async()=>{
 for(const [hash,name] of [['#/goal','학습 현황'],['#/study','단어장']]){
  const ui=await setup({hash});try{
   assert.equal(ui.doc.title,name);
   assert.equal(ui.doc.querySelector('.header-menu-link[aria-current="page"]').textContent,name);
   assert.equal(ui.doc.querySelector('main h1').textContent,name);
  }finally{ui.close();}
 }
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
  assert.match(ui.doc.querySelector('h1').textContent,/마이 페이지/);
  assert.equal(ui.doc.querySelector('.account-page a[href="#/admin"]'),null);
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
 let state=core.completeBatch(core.emptyState(),'전체',terms.slice(0,229).map(c=>c.id));state=core.rate(state,terms[0].id,'unknown');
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
  ui.doc.querySelector('[data-action="start"][data-category="개발"]').click();ui.click('known');await wait(260);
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
test('admin Google login leads to 마이 페이지, then the list, and the shared editor validates categories',async()=>{
 const ui=await setup({hash:'#/admin',authenticated:false});try{
 assert.equal(ui.doc.querySelector('h1').textContent,'로그인');assert.equal(ui.win.location.hash,'#/login');ui.click('login');await wait(35);
 assert.equal(ui.doc.querySelector('h1').textContent,'마이 페이지');assert.equal(ui.win.location.hash,'#/login');
 ui.doc.querySelector('.account-page a[href="#/admin"]').click();await wait(35);
 assert.match(ui.doc.querySelector('h1').textContent,/단어 관리/);assert.equal(ui.win.location.hash,'#/admin');assert.equal(ui.doc.querySelector('.header-login').getAttribute('aria-label'),'관리자 계정');ui.click('add');
 const form=ui.doc.querySelector('#term-form');form.elements.term.value='새 단어';form.elements.definition.value='새 뜻';
 form.dispatchEvent(new ui.win.Event('submit',{bubbles:true,cancelable:true}));await wait(10);
 assert.match(ui.doc.querySelector('#category-error').textContent,/하나 이상/);assert.equal(ui.saved(),null);
 form.querySelector('[name=categories]').checked=true;
 form.dispatchEvent(new ui.win.Event('submit',{bubbles:true,cancelable:true}));await wait(35);
 assert.equal(ui.saved().term,'새 단어');assert.equal(ui.saved().imageUrl,'');assert.equal(ui.saved().synonyms,'');assert.equal(ui.saved().antonyms,'');assert.equal(ui.saved().categories.length,1);assert.equal(ui.saved().importance,3);
 }finally{ui.close();}
});
test('known slides right, unknown slides left, and next card rises from below exactly once',async()=>{
 for(const rating of ['known','unknown']){
  const ui=await setup({motion:true});try{
   ui.click('start');
   ui.click(rating);assert.equal(ui.animations.length,1);
   assert.equal(ui.animations[0].keyframes[1].transform,`translateX(${rating==='known'?110:-110}%)`);
   assert.equal(ui.doc.querySelector('h1').textContent,terms[0].term);
   ui.click(rating);ui.doc.querySelector('.flashcard').click();assert.equal(ui.animations.length,1);await wait(5);
   assert.equal(ui.cloudState().ratings[terms[0].id],rating);
   ui.animations[0].finish();await wait(5);
   assert.equal(ui.doc.querySelector('h1').textContent,terms[1].term);
   assert.match(ui.animations[1].keyframes[0].transform,/100%/);
   ui.doc.querySelector('.flashcard').click();assert.equal(ui.animations.length,2);
   ui.animations[1].finish();await wait(5);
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
  ui.click('start');
  ui.click('known');ui.click('exit');ui.animations[0].finish();await wait(5);
  assert.equal(ui.doc.querySelector('.flashcard'),null);
  assert.equal(ui.cloudState().ratings[terms[0].id],'known');
 }finally{ui.close();}
});
test('last card slides out before completion, with no nonexistent next card',async()=>{
 const ui=await setup({motion:true,cards:[terms[0]]});try{
  ui.click('start');
  ui.click('unknown');assert.ok(ui.doc.querySelector('.flashcard'));
  ui.animations[0].finish();await wait(5);assert.equal(ui.doc.querySelector('.flashcard'),null);assert.ok(ui.doc.querySelector('.complete-panel'));
  ui.animations[1].finish();await wait(5);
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
test('an address without a route opens 학습 가이드, the first screen',async()=>{
 const ui=await setup({hash:''});try{
  assert.equal(ui.win.location.hash,'#/');
  assert.equal(ui.doc.title,'학습 가이드');
  assert.ok(ui.doc.querySelector('.study-field-section'));
 }finally{ui.close();}
});

test('logo navigates to the first screen even when default link navigation is intercepted',async()=>{
 const ui=await setup();try{
  ui.click('start');ui.click('flip');
  const link=ui.doc.querySelector('.brand');
  link.addEventListener('click',event=>event.preventDefault());
  link.querySelector('.brand-mark').click();await wait(35);
  assert.equal(ui.win.location.hash,'#/');
  assert.ok(ui.doc.querySelector('.study-field-section'));
  assert.equal(ui.doc.querySelector('.flashcard'),null);
 }finally{ui.close();}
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
  assert.deepEqual([...section.querySelectorAll('.ai-group-title')].map(node=>node.textContent),['기획, 관리','디자인, 브랜딩','개발, 기술','마케팅','기타']);
  const expected=['사업 아이템 고르기','웹사이트/모바일앱 기획','프로젝트 관리 (PM)','상세 페이지 디자인','웹사이트/모바일앱 UXUI 디자인','브랜드 디자인','문서 디자인','이미지 제작','영상 제작','웹사이트 개발','모바일앱 개발','Threads 마케팅','Instagram 마케팅','Youtube 마케팅','브런치스토리 마케팅','링크드인 마케팅','이메일 마케팅','토큰 절약 방법','식단 관리','운동 관리','다른 가이드가 필요하다면?'];
  assert.deepEqual([...section.querySelectorAll('.ai-task-grid li h4')].map(node=>node.textContent),expected);
  const links=[...section.querySelectorAll('.ai-task-grid .ai-task-link:not(.ai-request-card)')];
  assert.deepEqual(links.map(node=>node.getAttribute('href')),['./business-item.html','./planning.html','./project-management.html','./detail-page-designer.html','./uxui-designer.html','./brand-design.html','./document-design.html','./image-production.html','./web-development.html','./app-development.html','./thread-marketer.html','./token-saving.html','https://realbeginnerr.github.io/recipes/recipes?view=calendar']);
  assert.equal(section.querySelectorAll('.ai-task-grid:last-of-type>li').length,4);
  const link=links[0];
  assert.equal(link.target,'');
  assert.ok(!link.textContent.includes('↗'));
  assert.equal(section.querySelectorAll('.is-disabled[aria-disabled="true"]').length,7);
  assert.equal(section.querySelectorAll('.ai-task-grid a').length,14);
  const request=section.querySelector('.ai-task-grid:last-of-type>li:last-child a');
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

test('pressing a category card starts that category right away',async()=>{
 for(const category of core.CATEGORIES.slice(0,2)){
  const ui=await setup();try{
   ui.doc.querySelector('[data-action="start"][data-category="'+category+'"] .ai-task-title').click();
   await wait(5);
   assert.ok(ui.doc.querySelector('.flashcard'));
   assert.ok(ui.doc.querySelector('.session-name').textContent.startsWith(category));
  }finally{ui.close();}
 }
});



test('mobile search icon opens the field and closes with Escape or outside click without eager loading',async()=>{
 const ui=await setup({mobile:true,preloadStudy:false});try{
  const toggle=ui.doc.querySelector('.header-search-toggle'),wrapper=toggle.parentElement;
  assert.equal(toggle.getAttribute('aria-label'),'검색 열기');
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

const search=(ui,query)=>{
 ui.doc.querySelector('#home-term-search').value=query;
 ui.doc.querySelector('#home-search-form').dispatchEvent(new ui.win.Event('submit',{bubbles:true,cancelable:true}));
};

test('search opens a screen of its own with one group each, the current page first',async()=>{
 const ui=await setup({authenticated:false});try{
  assert.equal(ui.doc.querySelector('.header-login').previousElementSibling.className,'header-search');
  assert.equal(ui.doc.querySelector('#home-term-search').placeholder,'검색어를 입력하세요');
  const groups=()=>[...ui.doc.querySelectorAll('.search-group')].map(el=>el.dataset.group);
  // Typing alone opens nothing.
  search(ui,'  ');await wait(5);
  assert.equal(ui.doc.querySelector('.search-results'),null);
  // From the guide screen, so guides come first; the rest keep the menu order.
  search(ui,'디자인');await wait(10);
  assert.ok(ui.win.location.hash.startsWith('#/search?q='));
  assert.match(ui.doc.querySelector('h1').textContent,/‘디자인’ 검색 결과/);
  assert.equal(groups()[0],'guide');
  assert.ok(groups().includes('study'));
  const guides=()=>ui.doc.querySelectorAll('[data-group="guide"] li').length;
  assert.equal(ui.doc.querySelectorAll('[data-group="study"] li').length,5);
  ui.doc.querySelector('[data-search-more="study"]').click();
  assert.ok(ui.doc.querySelectorAll('[data-group="study"] li').length>5);
  assert.ok(guides()>0);
  // A word opens its meaning in a new window, without showing the definition here.
  search(ui,terms[0].term);await wait(10);
  const result=ui.doc.querySelector('[data-group="study"] a');
  assert.equal(result.getAttribute('href'),'./#/term/'+encodeURIComponent(terms[0].id));
  assert.equal(result.target,'_blank');
  assert.ok(result.rel.includes('noopener'));
  assert.ok(!ui.doc.querySelector('.search-results').textContent.includes(terms[0].definition));
  search(ui,'<img src=x onerror=alert(1)>');await wait(10);
  assert.equal(ui.doc.querySelectorAll('.search-group,.search-results img').length,0);
  assert.equal(ui.doc.querySelector('.search-status').textContent,'검색 결과가 없어요. 다른 단어로 검색해보세요.');
 }finally{ui.close();}
});

test('teammates are left out of search while 학습 현황 is hidden, and its address still opens',async()=>{
 const ui=await setup({hash:'#/goal',authenticated:false,preloadStudy:false});try{
  search(ui,'헐크');await wait(10);
  assert.equal(ui.doc.querySelectorAll('[data-group="goal"]').length,0);
  ui.win.location.hash='#/goal/sample-appmoa/3';await wait(150);
  assert.equal(ui.doc.querySelector('[data-team-tab][aria-pressed="true"]').dataset.teamTab,'sample-appmoa');
  assert.equal(ui.doc.activeElement,ui.doc.querySelector('[data-member="3"]'));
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

test('admin and login screens tell replay to stop',async()=>{
 const ui=await setup({preloadStudy:false});
 try{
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

test('a study session is reported once when it starts and once when it is finished',async()=>{
 const ui=await setup({cards:terms.slice(0,2),hash:'#/study'});
 try{
  ui.click('start');await wait(20);
  ui.click('known');await wait(10);ui.click('unknown');await wait(10);
  const events=JSON.parse(JSON.stringify(ui.win.__events));
  assert.deepEqual(events,[['study_started',{mode:'normal',category:'전체',card_count:2}],['study_completed',{mode:'normal',category:'전체',card_count:2,unknown_count:1}]]);
 }finally{ui.close();}
});
