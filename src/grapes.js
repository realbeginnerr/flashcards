// Grape stickers: a goal the user names = one bunch, one chosen Step = one grape.
// Until member accounts exist the record lives only in this browser (localStorage).
export const GRAPE_KEY='jarvis-grapes';

const chip=(id,title,steps,page=false)=>({id,title,steps,page});
// page:true chips have a step page (tests/grapes.test.mjs checks their titles against it).
// The others have no content yet: their steps can be put in a goal but stay disabled.
export const CHIPS=[
 chip('business','사업 전략 (CEO)',['고객과 문제 정하기','시장과 경쟁 서비스 조사하기','수익 모델 정하기','목표와 지표 세우기']),
 chip('planning','웹/앱 기획',['핵심 기능 정하기','사용자 흐름 그리기','화면 목록과 기획서 만들기']),
 chip('uxui-designer','웹/앱 UXUI 디자인',['PRD 만들기','정보 구조, 사용자 흐름 설계하기','와이어프레임 만들기','디자인하기','개발하기','테스트, 검수하기','런칭하기','사용자 데이터 분석, 문제 수집하기','문제 정의, 솔루션 설계하기','솔루션 검증, 적용하고 반복하기'],true),
 chip('development','웹/앱 개발 (F/E, B/E)',['개발 환경 준비하기','화면 만들기','서버·데이터 연결하기','테스트하기']),
 chip('ios-release','iOS 앱 출시',['Apple 개발자 계정 만들기','스토어 소개 자료 준비하기','TestFlight로 시험하기','App Store 심사 제출하기']),
 chip('android-release','Android 앱 출시',['Google Play 개발자 계정 만들기','스토어 소개 자료 준비하기','비공개 테스트 진행하기','프로덕션 출시 신청하기']),
 chip('detail-page-designer','상세 페이지 디자인',['준비사항','상품 하나로 직접 만들면서 기록하기','워크플로우 만들라고 하기','디자인 기준 만들기','스킬, 하네스 만들기','상품 하나로 한 사이클 돌려보기','마무리, 개선하기'],true),
 chip('pdf-portfolio','PDF 디자인',['포트폴리오에 넣을 작업물 고르기','작업별 문제·과정·결과 정리하기','PDF 레이아웃 디자인하기','검수하고 PDF로 내보내기']),
 chip('thread-marketer','Threads 마케팅',['준비사항','업무 하나를 직접 하면서 기록하기','워크플로우 만들라고 하기','업무 가이드, 기록 양식 만들기','스킬, 하네스 만들기','정해진 시간에 업무시작 설정','게시, 성과 측정, 개선하기'],true)
];

const keys=(id,from,to)=>Array.from({length:to-from+1},(_,i)=>`${id}:${from+i}`);
const appPlan=[...keys('business',1,3),...keys('planning',1,3),...keys('uxui-designer',1,4),...keys('development',1,4)];
export const TEMPLATES=[
 {name:'iOS 모바일 앱 출시하기',grapes:[...appPlan,...keys('ios-release',1,4)]},
 {name:'Android 모바일 앱 출시하기',grapes:[...appPlan,...keys('android-release',1,4)]},
 {name:'웹사이트 완성하기',grapes:[...keys('business',1,2),...keys('planning',1,3),...keys('uxui-designer',1,7)]},
 {name:'출시한 웹사이트 개선하기',grapes:keys('uxui-designer',8,10)},
 {name:'상품 상세 페이지 만들기',grapes:keys('detail-page-designer',1,7)},
 {name:'콘텐츠 디자인 포트폴리오 완성하기',grapes:[...keys('detail-page-designer',1,7),...keys('pdf-portfolio',1,4)]},
 {name:'UXUI 디자인 포트폴리오 완성하기',grapes:[...keys('uxui-designer',1,4),...keys('pdf-portfolio',1,4)]},
 {name:'Threads 운영 시작하기',grapes:keys('thread-marketer',1,7)}
];

export function grapeInfo(key){
 const [id,number]=String(key).split(':'),found=CHIPS.find(item=>item.id===id),step=Number(number);
 if(!found||!found.steps[step-1])return null;
 return {key,chip:found,step,title:found.steps[step-1],href:found.page?`./${id}.html#step-${step}`:null};
}
// Grapes are kept in catalog order so a bunch reads in the order the work is done.
const ALL=CHIPS.flatMap(item=>keys(item.id,1,item.steps.length));
const tidy=list=>ALL.filter(key=>Array.isArray(list)&&list.includes(key));

export function loadGrapes(storage){
 const data={goals:[],done:[]};
 try{
  const saved=JSON.parse(storage.getItem(GRAPE_KEY)||'null');
  if(!saved)return data;
  data.goals=saved.goals.map(goal=>({id:String(goal.id),name:String(goal.name),grapes:tidy(goal.grapes)})).filter(goal=>goal.name&&goal.grapes.length);
  data.done=tidy(saved.done);
 }catch{}
 return data;
}
// False when the browser refuses to store: the caller must not show the sticker as saved.
export function saveGrapes(storage,data){
 try{storage.setItem(GRAPE_KEY,JSON.stringify(data));return true;}catch{return false;}
}
// A grape is shared: sticking it once fills it in every goal that holds it.
export function setDone(data,key,on){
 return {...data,done:tidy(on?[...data.done,key]:data.done.filter(value=>value!==key))};
}
export function saveGoal(data,{id,name,grapes}){
 const goal={id:id||`goal-${data.goals.length+1}-${Date.now()}`,name:name.trim(),grapes:tidy(grapes)};
 if(!goal.name||!goal.grapes.length)return data;
 return {...data,goals:data.goals.some(item=>item.id===goal.id)?data.goals.map(item=>item.id===goal.id?goal:item):[...data.goals,goal]};
}
export const removeGoal=(data,id)=>({...data,goals:data.goals.filter(goal=>goal.id!==id)});
// The next grape to work on: the first one that has content and no sticker yet.
export const nextGrape=(data,goal)=>goal.grapes.map(grapeInfo).find(info=>info.href&&!data.done.includes(info.key))||null;

// Rows from the top, wider first, so the bunch narrows towards the bottom.
export function bunchRows(count){
 let width=0;while((width+1)*(width+2)/2<=count)width++;
 const rows=Array.from({length:width},(_,i)=>width-i);
 for(let rest=count-width*(width+1)/2,i=width>1?1:0;rest>0;rest--,i=(i+1)%width)rows[i]++;
 return rows;
}

const escape=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function bunchMarkup(data,goal){
 const infos=goal.grapes.map(grapeInfo),done=infos.filter(info=>data.done.includes(info.key)),next=nextGrape(data,goal),waiting=infos.filter(info=>!info.href).length;
 let index=0;
 const rows=bunchRows(infos.length).map(width=>`<span class="grape-row">${Array.from({length:width},()=>{
  const info=infos[index++],on=data.done.includes(info.key),label=`${index}. ${info.chip.title} Step ${info.step} ${info.title}, ${info.href?(on?'포도알 붙임':'아직'):'준비 중'}`;
  return info.href?`<a class="grape${on?' is-done':''}" href="${info.href}" title="${escape(label)}" aria-label="${escape(label)}">${index}</a>`:`<span class="grape is-disabled" role="img" title="${escape(label)}" aria-label="${escape(label)}">${index}</span>`;
 }).join('')}</span>`).join('');
 const list=infos.map(info=>{
  const on=data.done.includes(info.key),text=`${info.chip.title} · Step ${info.step}. ${info.title}`;
  return info.href?`<li><a href="${info.href}">${escape(text)}</a><button type="button" class="grape-text-button" data-goal-action="${on?'detach':'attach'}" data-key="${info.key}" data-goal="${goal.id}">${on?'떼기':'다 했어요'}</button></li>`:`<li class="is-disabled" aria-disabled="true"><span>${escape(text)}</span><span>준비 중</span></li>`;
 }).join('');
 const status=next?`<p class="grape-next">다음: ${escape(next.chip.title)} Step ${next.step}. ${escape(next.title)}</p><div class="grape-actions"><a class="btn secondary" href="${next.href}">열어보기</a><button type="button" class="btn primary" data-goal-action="attach" data-key="${next.key}" data-goal="${goal.id}">다 했어요</button></div>`:`<p class="grape-next">${done.length===infos.length?'한 다발을 다 채웠어요!':'지금 열 수 있는 포도알은 다 붙였어요.'}</p>`;
 return `<li class="grape-bunch" data-bunch="${goal.id}"><div class="grape-bunch-head"><h3>${escape(goal.name)}</h3><span class="grape-count">${done.length} / ${infos.length}</span></div>${waiting?`<p class="grape-waiting">준비 중인 포도알 ${waiting}개</p>`:''}<div class="grape-cluster">${rows}</div>${status}<details class="grape-list"><summary>포도알 ${infos.length}개 보기</summary><ol>${list}</ol></details><div class="grape-manage"><button type="button" class="grape-text-button" data-goal-action="edit" data-goal="${goal.id}">포도알 고르기</button><button type="button" class="grape-text-button" data-goal-action="remove" data-goal="${goal.id}">다발 빼기</button></div></li>`;
}
const cancelButton='<button type="button" class="btn secondary" data-goal-action="cancel">취소</button>';
// Ready-made goals: one press makes the bunch, nothing to type.
function listMarkup(data,canCancel){
 const taken=new Set(data.goals.map(goal=>goal.name));
 const options=TEMPLATES.map((template,i)=>{
  if(taken.has(template.name))return '';
  const open=template.grapes.filter(key=>grapeInfo(key).href).length,waiting=template.grapes.length-open;
  return `<li><button type="button" class="ai-task-card ai-task-link goal-option" data-goal-action="template" data-template="${i}"><span class="ai-task-title">${escape(template.name)}</span><span class="ai-task-description">포도알 ${template.grapes.length}개${waiting?` (준비 중 ${waiting}개)`:''}</span><span class="ai-task-open">이 목표로 시작</span></button></li>`;
 }).join('');
 const empty=canCancel?'':`<div class="grape-cluster" aria-hidden="true">${bunchRows(10).map(width=>`<span class="grape-row">${'<span class="grape is-empty"></span>'.repeat(width)}</span>`).join('')}</div>`;
 return `<div class="goal-picker">${empty}<h3 class="ai-group-title">${canCancel?'목표 추가':'목표를 하나 골라주세요'}</h3><ul class="ai-task-grid">${options}</ul><div class="goal-picker-more"><button type="button" class="grape-text-button" data-goal-action="custom">원하는 목표가 없어요 · 직접 만들기</button>${canCancel?cancelButton:''}</div></div>`;
}
function editorMarkup(draft){
 const groups=CHIPS.map(item=>{
  const picked=keys(item.id,1,item.steps.length).filter(key=>draft.grapes.has(key)).length;
  return `<details class="grape-pick" data-chip="${item.id}"${picked?' open':''}><summary>${escape(item.title)}${item.page?'':'<span class="grape-tag">준비 중</span>'}<span class="grape-picked">${picked} / ${item.steps.length}</span></summary>${item.steps.map((title,i)=>`<label><input type="checkbox" value="${item.id}:${i+1}"${draft.grapes.has(`${item.id}:${i+1}`)?' checked':''}> Step ${i+1}. ${escape(title)}</label>`).join('')}</details>`;
 }).join('');
 return `<form class="goal-editor" novalidate><h3 class="ai-group-title">${draft.id?'목표 고치기':'직접 만들기'}</h3><label class="goal-name">목표 이름 (비워도 돼요)<input type="text" maxlength="60" value="${escape(draft.name)}" placeholder="예: 내 모바일 앱 출시하기"></label><p class="goal-step">포도알(Step)을 골라요. 필요한 것만 남겨도 돼요.</p>${groups}<p class="goal-error" role="alert"></p><div class="grape-actions"><button type="submit" class="btn primary">${draft.id?'저장하기':'포도다발 만들기'} (<span class="goal-total">${draft.grapes.size}</span>알)</button>${cancelButton}</div></form>`;
}
const emptyDraft=()=>({id:null,name:'',grapes:new Set()});

// Draws the 목표 board inside root and keeps it up to date.
export function mountGoalBoard(root,window){
 const storage=()=>{try{return window.localStorage;}catch{return null;}};
 let data=loadGrapes(storage()),draft=null,picking=!data.goals.length;
 const paint=()=>{
  const bunches=data.goals.map(goal=>bunchMarkup(data,goal)).join('');
  root.innerHTML=`<div class="panel-heading"><h2 id="menu-page-title"><span aria-hidden="true">🍇 </span>지금 <strong>내 목표</strong>는 뭘까?</h2><p class="muted">Step 하나를 끝낼 때마다 포도알을 하나씩 붙여요. 기록은 지금 쓰는 브라우저에만 저장돼요.</p></div>${bunches?`<ul class="grape-bunches">${bunches}</ul>`:''}${draft?editorMarkup(draft):picking?listMarkup(data,data.goals.length>0):'<button type="button" class="btn secondary goal-new" data-goal-action="new">+ 목표 추가</button>'}`;
 };
 const focus=selector=>root.querySelector(selector)?.focus({preventScroll:true});
 const keep=next=>{
  if(!saveGrapes(storage(),next)){window.alert('이 브라우저에 저장할 수 없어요.');return false;}
  data=next;return true;
 };
 root.addEventListener('click',ev=>{
  const control=ev.target.closest('[data-goal-action]');
  if(!control)return;
  const {goalAction:action,goal:id,key}=control.dataset;
  if(action==='template'){
   if(!keep(saveGoal(data,TEMPLATES[Number(control.dataset.template)])))return;
   picking=false;paint();
   const bunch=root.querySelector(`[data-bunch="${data.goals.at(-1).id}"]`);
   bunch.scrollIntoView?.({block:'nearest'});
   return (bunch.querySelector('[data-goal-action="attach"]')||bunch.querySelector('summary')).focus({preventScroll:true});
  }
  if(action==='new'){picking=true;paint();return focus('.goal-option');}
  if(action==='custom'){draft=emptyDraft();paint();return focus('.goal-name input');}
  if(action==='cancel'){draft=null;picking=!data.goals.length;paint();return focus(picking?'.goal-option':'.goal-new');}
  if(action==='edit'){
   const goal=data.goals.find(item=>item.id===id);
   draft={id,name:goal.name,grapes:new Set(goal.grapes)};
   paint();return focus('.goal-name input');
  }
  if(action==='remove'){
   const goal=data.goals.find(item=>item.id===id);
   if(!window.confirm(`‘${goal.name}’ 다발을 뺄까요? 붙인 포도알 기록은 남아요.`))return;
   if(keep(removeGoal(data,id))){if(!data.goals.length){draft=null;picking=true;}paint();}
   return;
  }
  const opened=control.closest('.grape-list');
  if(keep(setDone(data,key,action==='attach'))){
   paint();
   const bunch=root.querySelector(`[data-bunch="${id}"]`);
   if(opened){bunch.querySelector('.grape-list').open=true;focus(`[data-bunch="${id}"] .grape-list [data-key="${key}"]`);}
   else (bunch.querySelector('[data-goal-action="attach"]')||bunch.querySelector('summary')).focus({preventScroll:true});
  }
 });
 root.addEventListener('input',ev=>{
  if(!draft)return;
  if(ev.target.matches('.goal-name input'))draft.name=ev.target.value;
 });
 root.addEventListener('change',ev=>{
  const box=ev.target;
  if(!draft||!box.matches('input[type="checkbox"]'))return;
  draft.grapes[box.checked?'add':'delete'](box.value);
  root.querySelector('.goal-total').textContent=draft.grapes.size;
  const group=box.closest('.grape-pick');
  group.querySelector('.grape-picked').textContent=`${group.querySelectorAll('input:checked').length} / ${group.querySelectorAll('input').length}`;
 });
 root.addEventListener('submit',ev=>{
  ev.preventDefault();
  const error=root.querySelector('.goal-error');
  if(!draft.grapes.size){error.textContent='포도알을 하나 이상 골라주세요.';return;}
  if(keep(saveGoal(data,{...draft,name:draft.name.trim()||'내 목표',grapes:[...draft.grapes]}))){draft=null;picking=false;paint();focus('.goal-new');}
 });
 paint();
}

// Step page buttons ("Step N 다 했어요"), added at build time and hidden until this runs.
export function initGrapeSteps({document,window}){
 const buttons=[...document.querySelectorAll('[data-grape-key]')];
 const storage=()=>{try{return window.localStorage;}catch{return null;}};
 const paint=()=>{
  const {done}=loadGrapes(storage());
  for(const button of buttons){
   const on=done.includes(button.dataset.grapeKey),step=grapeInfo(button.dataset.grapeKey)?.step;
   button.setAttribute('aria-pressed',String(on));
   button.textContent=on?`Step ${step} 포도알을 붙였어요 ✓ (누르면 떼기)`:`Step ${step} 다 했어요 · 포도알 붙이기`;
   button.closest('[hidden]')?.removeAttribute('hidden');
  }
 };
 for(const button of buttons)button.addEventListener('click',()=>{
  const data=loadGrapes(storage()),key=button.dataset.grapeKey;
  if(!saveGrapes(storage(),setDone(data,key,!data.done.includes(key))))window.alert('이 브라우저에 저장할 수 없어요.');
  paint();
 });
 window.addEventListener('pageshow',paint);
 window.addEventListener('storage',paint);
 paint();
}
