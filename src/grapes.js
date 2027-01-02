// Diary stickers: a goal the user names = one diary card that shows today's page of the diary. On it the visitor sticks
// stickers on, and writes a few words. The number of stickers is the card's score.
// Until member accounts exist the record lives only in this browser (localStorage).
import {DISBAND_DAYS,disbandDay,dueFor,isDisbanded,loadLeave,membersMarkup,ownerMarkup,pendingMessage,saveLeave,sortMarkup,switcher,teamsFor,SORTS} from './team.js';
import {WEEK,addDays,calendarMarkup,dateKey,dueButton,longDate,shiftMonth} from './deadline.js';
import {track} from './analytics.js';
export const DIARY_KEY='jarvis-diary';

const chip=(id,title,steps,page=false)=>({id,title,steps,page});
// The step pages of the 과제 menu (tests/grapes.test.mjs checks the step titles against the built pages).
// page:true chips have a step page; the others have no content yet.
export const CHIPS=[
 chip('business','사업 전략 (CEO)',['고객과 문제 정하기','시장과 경쟁 서비스 조사하기','수익 모델 정하기','목표와 지표 세우기']),
 chip('planning','웹사이트/모바일앱 기획',['준비사항','사용자와 상황 직접 정리하기','워크플로우 만들라고 하기','기획 기준, 기획서 양식 만들기','스킬, 하네스 만들기','기획서 한 번 완성해 보기','검토하고 넘기고 개선하기'],true),
 chip('uxui-designer','웹사이트/모바일앱 UXUI 디자인',['PRD 만들기','정보 구조, 사용자 흐름 설계하기','와이어프레임 만들기','디자인하기','개발하기','테스트, 검수하기','런칭하기','사용자 데이터 분석, 문제 수집하기','문제 정의, 솔루션 설계하기','솔루션 검증, 적용하고 반복하기'],true),
 chip('web-development','웹사이트 개발',['개발 도구 준비하기','프로젝트 시작하기','화면 개발하기','서버·데이터 개발하기','로그인과 보안 설정하기','테스트하고 오류 고치기','배포하기'],true),
 chip('app-development','모바일앱 개발',['개발 도구 준비하기','프로젝트 시작하기','화면 개발하기','서버·데이터 개발하기','로그인과 보안 설정하기','테스트하고 오류 고치기','배포하기'],true),
 chip('business-item','사업 아이템 고르기',['준비사항','아이템 후보 직접 찾으며 기록하기','워크플로우 만들라고 하기','선정 기준, 기록 양식 만들기','스킬, 하네스 만들고 정해진 시간 설정','만들기 전에 수요 테스트하기','PMF 테스트하고 결정하기'],true),
 chip('project-management','프로젝트 관리 (PM)',['준비사항','PM 업무를 직접 하며 기록하기','워크플로우 만들라고 하기','업무 가이드, 기록 양식 만들기','스킬, 하네스 만들기','정해진 시간에 업무시작 설정','보고, 성과 확인, 개선하기'],true),
 chip('ios-release','iOS 앱 출시',['Apple 개발자 계정 만들기','스토어 소개 자료 준비하기','TestFlight로 시험하기','App Store 심사 제출하기']),
 chip('android-release','Android 앱 출시',['Google Play 개발자 계정 만들기','스토어 소개 자료 준비하기','비공개 테스트 진행하기','프로덕션 출시 신청하기']),
 chip('detail-page-designer','상세 페이지 디자인',['준비사항','상품 하나로 직접 만들면서 기록하기','워크플로우 만들라고 하기','디자인 기준 만들기','스킬, 하네스 만들기','상품 하나로 한 사이클 돌려보기','마무리, 개선하기'],true),
 chip('pdf-portfolio','문서 디자인',['준비사항','담을 내용 직접 고르며 기록하기','워크플로우 만들라고 하기','작성 기준, 문서 양식 만들기','스킬, 하네스 만들기','초안 만들어 검수하기','보내고 반응 보며 개선하기'],true),
 chip('brand-design','브랜드 디자인',['준비사항','좋아하는 것과 싫은 것 직접 모으기','워크플로우 만들라고 하기','브랜드 기준, 가이드 양식 만들기','스킬, 하네스 만들기','이름, 로고, 색 만들어 고르기','적용해 보고 가이드 확정하기'],true),
 chip('image-production','이미지 제작',['준비사항','이미지 하나 직접 만들며 기록하기','워크플로우 만들라고 하기','이미지 기준, 요청 양식 만들기','스킬, 하네스 만들기','한 묶음 만들어 검수하기','결과 확인하고 개선하기'],true),
 chip('thread-marketer','Threads 마케팅',['준비사항','업무 하나를 직접 하면서 기록하기','워크플로우 만들라고 하기','업무 가이드, 기록 양식 만들기','스킬, 하네스 만들기','정해진 시간에 업무시작 설정','게시, 성과 측정, 개선하기'],true)
];

// The ready-made goals to pick from. A goal is only a name: there are no steps to follow, any one thing a day counts.
export const GOALS=['iOS 모바일 앱 출시하기','Android 모바일 앱 출시하기','웹사이트 완성하기','출시한 웹사이트 개선하기','상품 상세 페이지 만들기','콘텐츠 디자인 포트폴리오 완성하기','UXUI 디자인 포트폴리오 완성하기','Threads 운영 시작하기'];

// A goal name can be typed by the visitor. Only ready-made names are sent to analytics,
// and any other name is hidden (amp-mask) in session recordings.
const isReadyName=name=>GOALS.includes(name);
const goalProperties=goal=>({goal_type:isReadyName(goal.name)?goal.name:'직접 만든 목표',sticker_count:stickerCount(goal)});
const nameMask=name=>isReadyName(name)?'':' amp-mask';
// Click autocapture ignores that class and needs this attribute to leave the text out.
const nameHidden=name=>isReadyName(name)?'':' data-amp-mask';

const DAY=/^\d{4}-\d{2}-\d{2}$/;
const tidy=list=>[...new Set(Array.isArray(list)?list.filter(day=>typeof day==='string'&&DAY.test(day)):[])].sort();
// What was put on a day's page: {stickers:[{s,x,y}]}. A sticker is one of STICKERS at x,y (percent of the page).
export const MAX_STICKERS=30;
export const STICKERS=[{s:'⭐',name:'별'},{s:'❤️',name:'하트'},{s:'👍',name:'좋아요'},{s:'🔥',name:'불꽃'},{s:'🎉',name:'축하'},{s:'💪',name:'힘'},{s:'✅',name:'완료'},{s:'🌈',name:'무지개'},{s:'📌',name:'핀'},{s:'☕',name:'커피'},{s:'💡',name:'전구'},{s:'🚀',name:'로켓'}];
const stickerName=s=>STICKERS.find(item=>item.s===s)?.name||'';
// Keep a sticker away from the very edge of the page, where half of it would be cut off.
const clamp=n=>Math.min(94,Math.max(6,Math.round(Number(n)*10)/10));
export const tidyEntries=raw=>{
 const out={};
 if(raw&&typeof raw==='object')for(const [day,page] of Object.entries(raw)){
  if(!DAY.test(day)||!page||typeof page!=='object')continue;
  const stickers=(Array.isArray(page.stickers)?page.stickers:[]).filter(item=>item&&stickerName(item.s)&&Number.isFinite(Number(item.x))&&Number.isFinite(Number(item.y))).slice(0,MAX_STICKERS).map(item=>({s:item.s,x:clamp(item.x),y:clamp(item.y)}));
  if(stickers.length)out[day]={stickers};
 }
 return out;
};
// The app a card is about: its name and a link to it (http or https only; https:// is added when left out).
export const normalizeLink=raw=>{
 const text=String(raw||'').trim().slice(0,300);
 if(!text)return '';
 try{const url=new URL(/^[a-z][a-z0-9+.-]*:/i.test(text)?text:`https://${text}`);return /^https?:$/.test(url.protocol)&&url.hostname.includes('.')?url.href:null;}catch{return null;}
};
export const tidyApp=raw=>{
 if(!raw||typeof raw!=='object')return null;
 const name=typeof raw.name==='string'?raw.name.trim().slice(0,40):'',link=normalizeLink(raw.link)||'';
 return name||link?{...(name?{name}:{}),...(link?{link}:{})}:null;
};
// The sticker concept is on hold (2026-12-28): no sticker card and no stickers on any card. The records stay stored;
// true brings everything back.
export const STICKERS_ON=false;
// The stickers a card has earned: one for each day with a sticker, or as many as stand on that day's page.
export const stickerCount=goal=>goal.days.length;

export function loadDiary(storage){
 const data={goals:[]};
 try{
  const saved=JSON.parse(storage.getItem(DIARY_KEY)||'null');
  if(!saved)return data;
  // team: the one class a card belongs to. private: not shown to that class. days: the days that have a sticker.
  data.goals=saved.goals.map(goal=>({id:String(goal.id),name:String(goal.name),days:tidy(goal.days),entries:tidyEntries(goal.entries),...(tidyApp(goal.app)?{app:tidyApp(goal.app)}:{}),...(goal.team?{team:String(goal.team)}:{}),...(goal.private?{private:true}:{})})).filter(goal=>goal.name);
 }catch{}
 return data;
}
// False when the browser refuses to store: the caller must not show the sticker as saved.
export function saveDiary(storage,data){
 try{storage.setItem(DIARY_KEY,JSON.stringify(data));return true;}catch{return false;}
}
// The app name and link of one card; empty ones take it off.
export function setApp(data,id,raw){
 const app=tidyApp(raw);
 return {...data,goals:data.goals.map(goal=>{
  if(goal.id!==id)return goal;
  const {app:_,...rest}=goal;
  return app?{...rest,app}:rest;
 })};
}
// The stickers of one day's page. A day has a sticker for as long as its page has one.
export function setEntry(data,id,day,patch){
 return {...data,goals:data.goals.map(goal=>{
  if(goal.id!==id)return goal;
  const entries=tidyEntries({...goal.entries,[day]:{...goal.entries?.[day],...patch}});
  const days='stickers' in patch?tidy(entries[day]?.stickers?.length?[...goal.days,day]:goal.days.filter(value=>value!==day)):goal.days;
  return {...goal,entries,days};
 })};
}
export function saveGoal(data,{id,name,team}){
 const before=data.goals.find(item=>item.id===id);
 const goal={id:id||`goal-${data.goals.length+1}-${Date.now()}`,name:name.trim(),days:before?.days||[],entries:before?.entries||{}};
 if(!goal.name)return data;
 if(before?.app)goal.app=before.app;
 // Changing a card's goal keeps its class, its stickers and whether it is private.
 if(before?.team||team)goal.team=before?.team||team;
 if(before?.private)goal.private=true;
 return{...data,goals:data.goals.some(item=>item.id===goal.id)?data.goals.map(item=>item.id===goal.id?goal:item):[...data.goals,goal]};
}
// MVP: one card per class. An older record with more keeps them stored and shows the first.
export const teamGoal=(data,team)=>data.goals.find(goal=>goal.team===team);

const escape=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// Icons: the vertical ‘더보기’ dots and a check mark (Carbon overflow-menu-vertical, checkmark).
const dots='<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="6" r="2"/><circle cx="16" cy="16" r="2"/><circle cx="16" cy="26" r="2"/></svg>';
const check='<svg class="card-menu-check" viewBox="0 0 32 32" aria-hidden="true"><path d="M13 24l-9-9 1.414-1.414L13 21.171 26.586 7.586 28 9 13 24z"/></svg>';
// The ‘더보기’ menu at the top right of my card: what is done to the card itself.
// Making it public to the class and leaving the class only exist when the card belongs to a class.
const cardMenu=(goal,team,leaving,closing)=>{
 const item=(role,action,body,extra='')=>`<li role="none"><button type="button" role="${role}" data-menu-action="${action}" data-goal="${goal.id}"${extra}>${body}</button></li>`;
 const items=[item('menuitem','change','목표 변경')];
 if(team)items.push(item('menuitemcheckbox','public',`<span>팀에 공개</span>${goal.private?'':check}`,` aria-checked="${goal.private?'false':'true'}"`),team.mineLeader?closing?item('menuitem','stay','해체 취소'):item('menuitem','disband','팀 해체'):leaving?item('menuitem','keep','탈퇴 신청 취소'):item('menuitem','leave','팀 탈퇴'));
 return `<div class="card-menu" data-card-menu="${goal.id}"><button type="button" class="card-menu-trigger" aria-haspopup="menu" aria-expanded="false" aria-label="내 다이어리 메뉴" title="내 다이어리 메뉴">${dots}</button><ul class="card-menu-list" role="menu" aria-label="내 다이어리 메뉴" hidden>${items.join('')}</ul></div>`;
};
// Every card starts with whose it is. Mine says so, with the menu at the right; without a class there is no one to tell apart.
const markMarkup=(goal,team,leave)=>{
 if(!team)return {mark:`<div class="grape-mark">${cardMenu(goal)}</div>`};
 const leaving=leave.mine.includes(team.id);
 return {mark:`<div class="grape-mark">${ownerMarkup({name:'내 다이어리',avatar:'나',leader:team.mineLeader})}${leaving?'<span class="grape-badge" role="status">탈퇴 승인 대기</span>':''}${cardMenu(goal,team,leaving,Boolean(disbandDay(team,leave)))}</div>`};
};

// Today's page of a diary card: the month. On my card stickers are dropped on it from the sticker card and moved
// about; one is taken off by dragging it back onto the sticker card. On the others it is only to look at.
const arrow=path=>`<svg viewBox="0 0 32 32" aria-hidden="true"><path d="${path}"/></svg>`;
// The month calendar of a card. A day with a sticker shows the one stuck last; a day counted without one is a filled
// circle. On my card a day up to today is a place to drop a sticker, and its sticker can be dragged or taken off.
function monthMarkup(goal,{month,today,editable,stickers}){
 const [y,m]=month.split('-').map(Number),first=new Date(y,m-1,1).getDay(),length=new Date(y,m,0).getDate(),now=dateKey(today),done=new Set(stickers?goal.days:[]);
 const days=Array.from({length},(_,i)=>{
  const day=`${month}-${String(i+1).padStart(2,'0')}`,future=day>now,sticker=stickers?goal.entries?.[day]?.stickers?.at(-1)?.s:undefined,on=done.has(day);
  const cls=`stamp${sticker?' has-sticker':on?' is-done':''}${day===now?' is-today':''}${future?' is-future':''}`;
  const state=sticker?`${stickerName(sticker)} 스티커`:on?'스티커 받음':future?'아직 안 온 날':stickers?'스티커 없음':'';
  const label=`${longDate(day)}${day===now?', 오늘':''}${state?`, ${state}`:''}`;
  const drop=stickers&&editable&&!future?` data-drop-day="${day}"`:'';
  return editable&&sticker&&!future
   ?`<button type="button" class="${cls}"${drop} data-sticker="${sticker}" aria-label="${label}, 옮기려면 끌고 떼려면 Delete">${sticker}</button>`
   :`<span class="${cls}"${drop} role="img" aria-label="${label}">${sticker||i+1}</span>`;
 });
 const step=(by,label,path)=>`<button type="button" data-goal-action="cal-month" data-step="${by}" aria-label="${label}">${arrow(path)}</button>`;
 return `<div class="calendar-head">${step(-1,'이전 달','M10 16 20 6l1.4 1.4-8.6 8.6 8.6 8.6L20 26z')}<strong role="status">${y}년 ${m}월</strong>${step(1,'다음 달','M22 16 12 26l-1.4-1.4 8.6-8.6-8.6-8.6L12 6z')}</div><div class="calendar-grid">${WEEK.map(day=>`<span class="calendar-week" aria-hidden="true">${day}</span>`).join('')}${'<span></span>'.repeat(first)}${days.join('')}</div>`;
}
// The diary of a card: the month, and on my card, while the stickers are on, how to put the first one.
function pageMarkup(goal,{month,today,editable,stickers}){
 const entry=goal.entries?.[dateKey(today)]||{};
 const hint=stickers&&editable&&!entry.stickers?.length?'<div class="diary-note"><p class="diary-hint">스티커를 드래그앤드롭해서 붙여 보세요.</p></div>':'';
 return `<div class="diary-page"><div class="diary"${editable?` data-drop="${goal.id}"`:''}>${monthMarkup(goal,{month,today,editable,stickers})}${hint}</div></div>`;
}
// One card for everyone: mine and the teammates' have the same parts in the same order.
// editable: my card, where stickers are put on. Otherwise it is for looking only.
// The title line: the goal. A goal that starts with Android or iOS shows that logo instead of the word.
const androidLogo='<span class="goal-icon" role="img" aria-label="Android"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 18c0 .55.45 1 1 1h1v3.5a1.5 1.5 0 0 0 3 0V19h2v3.5a1.5 1.5 0 0 0 3 0V19h1c.55 0 1-.45 1-1V8H6v10zM3.5 8A1.5 1.5 0 0 0 2 9.5v7a1.5 1.5 0 0 0 3 0v-7A1.5 1.5 0 0 0 3.5 8zm17 0A1.5 1.5 0 0 0 19 9.5v7a1.5 1.5 0 0 0 3 0v-7A1.5 1.5 0 0 0 20.5 8zm-4.97-5.84 1.3-1.3a.5.5 0 0 0-.7-.7l-1.48 1.48A5.9 5.9 0 0 0 12 1c-.96 0-1.86.23-2.66.63L7.85.15a.5.5 0 0 0-.7.7l1.31 1.31A5.98 5.98 0 0 0 6 7h12a5.98 5.98 0 0 0-2.47-4.84zM10 5H9V4h1v1zm5 0h-1V4h1v1z"/></svg></span>';
const iosLogo=`<span class="goal-icon is-ios" role="img" aria-label="iOS"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701z"/></svg></span>`;
const LOGOS=[['Android ',androidLogo],['iOS ',iosLogo]];
const titleMarkup=name=>{
 const logo=LOGOS.find(([word])=>name.startsWith(word));
 return logo?`${logo[1]}${escape(name.slice(logo[0].length))}`:escape(name);
};
// The app of the card, under the count: its name, with a link icon and a new-window link when it has one. Mine also has the button to write it.
const linkIcon='<svg class="card-app-icon" viewBox="0 0 32 32" aria-hidden="true"><path d="M29.25 6.76a6 6 0 0 0-8.5 0l1.42 1.42a4 4 0 1 1 5.67 5.67l-8 8a4 4 0 1 1-5.67-5.66l1.41-1.42-1.41-1.42-1.42 1.42a6 6 0 0 0 0 8.5A6 6 0 0 0 17 25a6 6 0 0 0 4.27-1.76l8-8a6 6 0 0 0-.02-8.48Z"/><path d="M4.19 24.82a4 4 0 0 1 0-5.67l8-8a4 4 0 0 1 5.67 0A3.94 3.94 0 0 1 19 14a4 4 0 0 1-1.17 2.85L15.71 19l1.42 1.42 2.12-2.12a6 6 0 0 0-8.51-8.51l-8 8a6 6 0 0 0 0 8.51A6 6 0 0 0 7 28a6.07 6.07 0 0 0 4.28-1.76l-1.42-1.42a4 4 0 0 1-5.67 0Z"/></svg>';
const appMarkup=(goal,editable)=>{
 const app=goal.app;
 if(!app&&!editable)return '';
 const label=app?.name||(app?.link?new URL(app.link).hostname:'');
 const shown=!app?'':app.link?`<a class="card-app-link amp-mask" data-amp-mask href="${escape(app.link)}" target="_blank" rel="noopener noreferrer">${linkIcon}<span>${escape(label)}</span><span class="sr-only">(새 창에서 열기)</span></a>`:`<span class="card-app-name amp-mask" data-amp-mask>${escape(label)}</span>`;
 const edit=editable?`<button type="button" class="card-app-edit" data-goal-action="app" data-goal="${goal.id}">${app?'앱 정보 고치기':`${linkIcon}<span>내 앱 이름·링크 적기</span>`}</button>`:'';
 // Before anything is written the whole row is faint, to tell it from a written one.
 return `<div class="card-app${app?'':' is-empty'}">${shown}${edit}</div>`;
};
function cardMarkup(goal,{mark,cls,editable=false,month,today,attr,stickers}){
 const count=stickerCount(goal);
 const earned=stickers?`<p class="grape-count" aria-label="스티커 ${count}종 획득">스티커 <strong>${count}</strong>종 획득</p>`:'',foot=earned+appMarkup(goal,editable);
 return `<li class="card grape-bunch ${cls}"${attr}>${mark}<div class="grape-bunch-head"><h3 class="grape-title${nameMask(goal.name)}"${nameHidden(goal.name)}>${titleMarkup(goal.name)}</h3></div>${pageMarkup(goal,{month,today,editable,stickers})}${foot?`<div class="grape-summary">${foot}</div>`:''}</li>`;
}
// The sticker card, right after my card: the stickers to stick (a press sticks one, dragging puts it where it is
// dropped), and the place to drag things back to take them off my card.
function trayMarkup(){
 const items=STICKERS.map(({s,name})=>`<li><button type="button" class="tray-sticker" data-sticker="${s}" aria-label="${name} 스티커 붙이기">${s}</button></li>`).join('');
 return `<li class="card grape-bunch sticker-tray"><div class="grape-mark">${ownerMarkup({name:'스티커 카드',avatar:'스'})}</div><div class="grape-bunch-head"><h3 class="grape-title">붙일 스티커</h3></div><div class="diary-page"><div class="diary-frame"><ul class="tray-grid">${items}</ul></div></div><div class="grape-summary"><p class="tray-help">지울 땐 여기로 끌어 오세요.</p></div></li>`;
}

const OTHER='other';

const closeButton='<button type="button" class="goal-close" data-goal-action="cancel" aria-label="닫기" title="닫기"><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M24 9.4 22.6 8 16 14.6 9.4 8 8 9.4l6.6 6.6L8 22.6 9.4 24l6.6-6.6 6.6 6.6 1.4-1.4-6.6-6.6z"/></svg></button>';
// ‘목표 변경’ from the card menu: the ready-made goals, the current one marked.
// The popup to write the app name and its link.
function appFormMarkup(goal){
 const app=goal.app||{};
 return `<div class="goal-dialog-head"><h3 id="goal-dialog-title">내 앱</h3>${closeButton}</div><form class="app-form" novalidate><label>앱 이름<input type="text" name="name" maxlength="40" autocomplete="off" class="amp-mask" data-amp-mask placeholder="예: JarvisT" value="${escape(app.name||'')}"></label><label>링크 주소<input type="text" name="link" inputmode="url" maxlength="300" autocomplete="off" class="amp-mask" data-amp-mask placeholder="예: https://example.com" value="${escape(app.link||'')}"></label><p class="field-error" role="alert"></p><div class="grape-actions"><button type="button" class="btn secondary" data-goal-action="cancel">취소</button><button type="submit" class="btn primary">저장</button></div></form>`;
}
function changeMarkup(goal){
 const option=(value,label,current)=>`<li><button type="button" class="${nameMask(label).trim()}"${nameHidden(label)} data-goal-option="${value}"${current?' aria-current="true"':''}><span>${escape(label)}</span>${current?check:''}</button></li>`;
 return `<div class="goal-dialog-head"><h3 id="goal-dialog-title">목표 변경</h3>${closeButton}</div><ul class="goal-choices" aria-label="목표 선택">${(isReadyName(goal.name)?'':option('keep',goal.name,true))+GOALS.map((name,i)=>option(i,name,goal.name===name)).join('')}</ul>`;
}
// ‘팀 탈퇴’ from the card menu only asks; the leader decides.
function leaveMarkup(team){
 return `<div class="goal-dialog-head"><h3 id="goal-dialog-title">팀 탈퇴</h3>${closeButton}</div><p class="team-message">‘${escape(team.name)}’ 탈퇴를 신청할까요? 팀장이 승인하면 이 반의 내 다이어리와 기록이 바로 지워지고 되살릴 수 없어요. 승인 전에는 계속 팀원이고, 신청을 취소할 수 있어요.</p><div class="grape-actions"><button type="button" class="btn secondary" data-goal-action="cancel">취소</button><button type="button" class="btn primary" data-goal-action="ask-leave">탈퇴 신청</button></div>`;
}
// The leader’s ‘팀 해체’: it takes effect a week later and cannot be undone after that.
function disbandMarkup(team,day){
 return `<div class="goal-dialog-head"><h3 id="goal-dialog-title">팀 해체</h3>${closeButton}</div><p class="team-message">‘${escape(team.name)}’을 해체할까요? ${DISBAND_DAYS}일 뒤인 ${longDate(day)}에 해체돼요. 팀원 ${team.members.length}명도 이 반을 더 이상 볼 수 없어요. 그 전에는 취소할 수 있고, 해체한 뒤에는 되돌릴 수 없어요. 각자의 기록은 남아요.</p><div class="grape-actions"><button type="button" class="btn secondary" data-goal-action="cancel">취소</button><button type="button" class="btn primary" data-goal-action="confirm-disband">해체하기</button></div>`;
}
// The leader's answer to a teammate's request.
function reviewMarkup(team,member){
 return `<div class="goal-dialog-head"><h3 id="goal-dialog-title">탈퇴 신청</h3>${closeButton}</div><p class="team-message">‘${escape(member.nickname)}’ 님이 ‘${escape(team.name)}’ 탈퇴를 신청했어요. 승인하면 이 반의 다이어리와 기록이 바로 지워지고 되살릴 수 없어요.</p><div class="grape-actions"><button type="button" class="btn secondary" data-goal-action="reject">거절</button><button type="button" class="btn primary" data-goal-action="approve">승인</button></div>`;
}
// Every card starts with this goal already chosen: a first visit, and each class that has none of mine.
export const DEFAULT_GOAL=GOALS.find(name=>name.startsWith('Android'));
const withDefault=data=>data.goals.length?data:saveGoal(data,{id:'goal-default',name:DEFAULT_GOAL});

// Draws the 목표 board inside root and keeps it up to date.
// open: {team,member} shows that class first and moves to that teammate's card.
export function mountGoalBoard(root,window,{teams=teamsFor(window.location?.hostname),open,today=new Date(),stickers=STICKERS_ON}={}){
 const cardOf=(goal,options)=>cardMarkup(goal,{...options,stickers});
 const storage=()=>{try{return window.localStorage;}catch{return null;}};
 // panel: a popup opened from a card, {kind:'change'|'leave'|'review'|'due'|'disband',id}.
 // activeTeam: the class on screen.
 let data=withDefault(loadDiary(storage())),panel=null,activeTeam=open?.team||null;
 // month: the month every calendar shows (‘YYYY-MM’).
 let sortBy=stickers?'count-desc':'name-asc',month=dateKey(today).slice(0,7);
 // A card joins a class by itself, the class the visitor was invited into (teams come oldest first):
 // the newest class that has none of their cards yet, otherwise the newest one.
 // Every class then has a card: one that has none gets the default goal, so there is no empty card.
 // A closed class is no longer shown, but the card I had in it stays.
 let leave=loadLeave(storage());
 const mineIn=teams.filter(team=>team.status==='member');
 let joined=[],closed=[];
 const sort=()=>{closed=mineIn.filter(team=>isDisbanded(team,leave,today));joined=mineIn.filter(team=>!closed.includes(team));};
 sort();
 const place=next=>{
  if(!mineIn.length)return next;
  const taken=new Set(next.goals.map(goal=>goal.team));
  const placed={...next,goals:next.goals.map(goal=>{
   if(mineIn.some(team=>team.id===goal.team)||!joined.length)return goal;
   const team=(joined.findLast(item=>!taken.has(item.id))||joined.at(-1)).id;
   taken.add(team);return {...goal,team};
  })};
  return mineIn.filter(team=>!teamGoal(placed,team.id)).reduce((all,team)=>saveGoal(all,{id:`goal-default-${team.id}`,team:team.id,name:DEFAULT_GOAL}),placed);
 };
 data=place(data);
 // The tabs: classes still open, and ‘기타’ at the very end once one has closed.
 const tabs=()=>[...teams.filter(team=>!closed.includes(team)),...(closed.length?[{id:OTHER,name:'기타'}]:[])];
 // The class on screen: it opens on one that has my card, so it is there to see.
 const current=()=>{
  const list=tabs();
  if(!list.some(team=>team.id===activeTeam))activeTeam=(joined.find(team=>teamGoal(data,team.id))||joined[0]||list[0])?.id;
  return list.find(team=>team.id===activeTeam);
 };
 // My card of a closed class, under ‘기타’: there is nothing to manage. A line at the bottom of the card names the class it came from.
 const closedCard=(goal,team)=>cardOf(goal,{mark:`<div class="grape-mark">${ownerMarkup({name:'내 다이어리',avatar:'나'})}</div>`,cls:'is-mine',month,today,attr:` data-bunch="${goal.id}"`}).replace(/<\/li>$/,`<p class="grape-origin">해체된 ‘${escape(team.name)}’에 있던 다이어리예요.</p></li>`);
 // A teammate's card: only the goal name and the days with a sticker are known.
 const memberCard=({mark,item,id})=>cardOf({id,name:item.name,days:tidy(item.days),entries:tidyEntries(item.entries),app:tidyApp(item.app)||undefined},{mark,cls:'team-card',month,today,attr:` data-member="${id.split(':').at(-1)}" tabindex="-1"`});
 // The class of the card pressed (‘<class>:mine’ or ‘<class>:<n>’). The leader sets its deadline on their own card.
 const dueCard=key=>{
  const [classId,at]=key.split(':'),team=teams.find(item=>item.id===classId),canSet=at==='mine'&&Boolean(team.mineLeader);
  const note=canSet?'반 전체에 똑같이 적용돼요.':'마감일은 팀장만 정할 수 있어요.';
  return {team,due:dueFor(leave,team),canSet,note};
 };
 // What everyone in a class is told about it closing: the day ahead of time.
 const notices=team=>{
  const soon=team&&joined.includes(team)&&disbandDay(team,leave);
  return soon?`<p class="team-notice" role="status">‘${escape(team.name)}’은 ${longDate(soon)}에 해체돼요.</p>`:'';
 };
 const panelMarkup=()=>{
  if(panel.kind==='review'){
   const [classId,at]=panel.id.split(':'),team=teams.find(item=>item.id===classId);
   return reviewMarkup(team,team.members[Number(at)]);
  }
  if(panel.kind==='due'){
   const card=dueCard(panel.id);
   return `<div class="goal-dialog-head"><h3 id="goal-dialog-title">${escape(card.team.name)} 마감일</h3>${closeButton}</div>${calendarMarkup({month:panel.month,due:card.due,today,canSet:card.canSet,note:card.note})}`;
  }
  const goal=data.goals.find(item=>item.id===panel.id);
  if(panel.kind==='app')return appFormMarkup(goal);
  if(panel.kind==='disband')return disbandMarkup(joined.find(item=>item.id===goal.team),addDays(today,DISBAND_DAYS));
  return panel.kind==='change'?changeMarkup(goal):leaveMarkup(joined.find(item=>item.id===goal.team));
 };
 const paint=()=>{
  const team=current(),member=team?.status==='member';
  // One card per class, the class on screen; without a class, one card in all. A class still waiting shows no card of mine.
  const goal=member?teamGoal(data,team.id):data.goals[0];
  const bunch=cardGoal=>cardOf(cardGoal,{month,today,...markMarkup(cardGoal,joined.find(item=>item.id===cardGoal.team),leave),cls:'is-mine',editable:true,attr:` data-bunch="${cardGoal.id}"`});
  const bunches=team?.id===OTHER?closed.map(item=>closedCard(teamGoal(data,item.id),item)).join(''):team&&!member&&mineIn.length||!goal?'':bunch(goal);
  // My card and the classmates' cards share one list, mine first: only with my card shown to the class can I see theirs.
  const people=!team?{cards:'',note:''}:member?membersMarkup(team,{mine:goal?.private?'private':'ok',card:memberCard,leave,today,order:sortBy}):{cards:'',note:team.id===OTHER?'':pendingMessage()};
  // The deadline is the class's, so it sits inside the class's tab, right after its name (not on each card).
  const due=team&&joined.includes(team)?dueButton(`${team.id}:mine`,dueFor(leave,team),today,{owner:team.name,canSet:Boolean(team.mineLeader)}):'';
  // The sort order of the teammates sits at the far right end of the tab bar.
  const classes=tabs().length?`<div class="team-bar">${switcher('반 고르기',tabs().map(item=>item.id===activeTeam?{...item,after:due}:item),activeTeam,'data-team-tab')}${team?.id!==OTHER&&!goal?.private?sortMarkup(sortBy,stickers?undefined:SORTS.filter(([value])=>value.startsWith('name'))):''}</div>`:'';
  root.innerHTML=`<div class="panel-heading"><h2 id="menu-page-title"><span aria-hidden="true">📔 </span><strong>학습 현황</strong></h2><p class="muted">${stickers?'과제를 하나라도 하면 다꾸 스티커를 하나 드려요. ':''}팀원의 다이어리도 함께 볼 수 있어요.</p></div>${classes}${notices(team)}<ul class="grape-bunches">${bunches}${stickers&&bunches&&team?.id!==OTHER?trayMarkup():''}${people.cards}</ul>${people.note}${panel?`<dialog class="goal-dialog" aria-labelledby="goal-dialog-title">${panelMarkup()}</dialog>`:''}`;
  const dialog=root.querySelector('.goal-dialog');
  if(dialog){
   dialog.showModal?.();
   // The opening motion plays once, not again when the open popup is drawn anew.
   if(!panel.shown){panel.shown=true;dialog.classList.add('is-opening');}
   // Escape closes it the same way the button does.
   dialog.addEventListener('cancel',ev=>{ev.preventDefault();close();});
   // A press on the dimmed background lands on the dialog itself.
   dialog.addEventListener('click',ev=>{if(ev.target===dialog&&panel)close();});
  }
 };
 const close=()=>{
  const back=panel.kind==='app'?`[data-goal-action="app"]`:panel.kind==='due'?`[data-due-key="${panel.id}"]`:panel.kind==='review'?`[data-member-key="${panel.id}"]`:`[data-card-menu="${panel.id}"] .card-menu-trigger`;
  const closing=panel,dialog=root.querySelector('.goal-dialog');
  const done=()=>{if(panel!==closing)return;panel=null;paint();focus(back);};
  dialog?.classList.add('is-closing');
  // The popup leaves after its closing motion; at once where there is no motion.
  const running=dialog?.getAnimations?.()||[];
  if(running.length)Promise.allSettled(running.map(motion=>motion.finished)).then(done);else done();
 };
 // Coming back to the page with the browser's back button must show the stickers kept meanwhile.
 window.addEventListener('pageshow',ev=>{if(ev.persisted&&root.isConnected){data=place(withDefault(loadDiary(storage())));paint();}});
 const focus=selector=>root.querySelector(selector)?.focus({preventScroll:true});
 const keep=next=>{
  const placed=place(next);
  if(!saveDiary(storage(),placed)){window.alert('이 브라우저에 저장할 수 없어요.');return false;}
  data=placed;return true;
 };
 // Kept in this browser; false when it refuses.
 const remember=next=>{
  if(!saveLeave(storage(),next)){window.alert('이 브라우저에 저장할 수 없어요.');return false;}
  leave=next;sort();return true;
 };
 // A request or its answer: remembered, and the popup closes.
 const answer=next=>{
  if(!remember(next))return;
  const review=panel.kind==='review';
  if(!review)return close();
  panel=null;paint();focus(`[data-team-tab="${activeTeam}"]`);
 };
 root.addEventListener('click',ev=>{
  const control=ev.target.closest('[data-goal-action]');
  if(!control)return;
  const {goalAction:action,goal:id}=control.dataset;
  if(action==='cancel')return close();
  if(action==='app'){panel={kind:'app',id};paint();return;}
  if(action==='review'){panel={kind:'review',id:control.dataset.memberKey};paint();return;}
  if(action==='due'){
   const key=control.dataset.dueKey;
   panel={kind:'due',id:key,month:(dueCard(key).due||dateKey(today)).slice(0,7)};paint();return;
  }
  if(action==='month'){
   const {step}=control.dataset;
   panel.month=shiftMonth(panel.month,Number(step));paint();return focus(`[data-goal-action="month"][data-step="${step}"]`);
  }
  // The month shown on every card's calendar.
  if(action==='cal-month'){
   month=shiftMonth(month,Number(control.dataset.step));paint();
   return focus(`[data-goal-action="cal-month"][data-step="${control.dataset.step}"]`);
  }
  // Only the leader’s calendar has these two.
  if((action==='pick-day'||action==='clear-due')&&dueCard(panel.id).canSet)return answerDue(action==='pick-day'?control.dataset.day:'');
  if(action==='confirm-disband'){
   const {team}=data.goals.find(goal=>goal.id===panel.id);
   answer({...leave,disband:{...leave.disband,[team]:addDays(today,DISBAND_DAYS)}});
  }
  if(action==='ask-leave'){
   const {team}=data.goals.find(goal=>goal.id===panel.id);
   answer({...leave,mine:[...leave.mine,team]});
  }
  if(action==='approve'||action==='reject'){
   const list=action==='approve'?'approved':'rejected';
   answer({...leave,[list]:[...leave[list],panel.id]});
  }
 });
 // The days of my card. putStickers keeps a day's new list of stickers and tells analytics.
 const entryOf=(id,day)=>data.goals.find(item=>item.id===id)?.entries?.[day]||{};
 const stickersOf=(id,day)=>entryOf(id,day).stickers||[];
 const putStickers=(id,day,list,event)=>{
  if(!keep(setEntry(data,id,day,{stickers:list})))return false;
  if(event)track(event,goalProperties(data.goals.find(item=>item.id===id)));
  return true;
 };
 const dropId=()=>root.querySelector('[data-drop]')?.dataset.drop;
 const stick=(id,day,s)=>{
  if(stickersOf(id,day).length>=MAX_STICKERS)return window.alert(`스티커는 하루에 ${MAX_STICKERS}개까지 붙일 수 있어요.`);
  putStickers(id,day,[...stickersOf(id,day),{s,x:50,y:50}],'sticker_added');
 };
 // Taking off and moving work on the sticker the day shows, the one stuck last.
 const takeOff=(id,day)=>putStickers(id,day,stickersOf(id,day).slice(0,-1),'sticker_removed');
 const move=(id,from,to)=>{
  const sticker=stickersOf(id,from).at(-1);
  if(!sticker||from===to||stickersOf(id,to).length>=MAX_STICKERS)return;
  if(putStickers(id,to,[...stickersOf(id,to),sticker]))putStickers(id,from,stickersOf(id,from).slice(0,-1));
 };
 let drag=null,suppress=false;
 // A press (not a drag) on a sticker of the sticker card sticks it, one after another in different places.
 root.addEventListener('click',ev=>{
  if(suppress)return;
  const tray=ev.target.closest('.tray-sticker');
  if(!tray)return;
  const id=dropId();
  if(!id)return;
  // A press sticks it on today, so the calendar comes back to this month.
  month=dateKey(today).slice(0,7);
  stick(id,dateKey(today),tray.dataset.sticker);
  paint();
  focus(`.tray-sticker[data-sticker="${tray.dataset.sticker}"]`);
 });
 // Drag and drop with pointer events, so a mouse and a finger work the same way.
 //  - a sticker of the sticker card dropped on a day is stuck on it (on the calendar beside the days: on today);
 //  - a sticker on a day is moved to another day, or taken off when dropped on the sticker card;
 // Dropped anywhere else, nothing changes.
 const over=(selector,ev)=>{
  const rect=root.querySelector(selector)?.getBoundingClientRect();
  return rect&&rect.width>0&&ev.clientX>=rect.left&&ev.clientX<=rect.right&&ev.clientY>=rect.top&&ev.clientY<=rect.bottom?rect:null;
 };
 // The day under the pointer, or ''.
 const dayAt=ev=>[...root.querySelectorAll('[data-drop-day]')].find(el=>over(`[data-drop-day="${el.dataset.dropDay}"]`,ev))?.dataset.dropDay||'';
 const onMove=ev=>{
  if(!drag)return;
  if(!drag.moved&&Math.hypot(ev.clientX-drag.x,ev.clientY-drag.y)>6){
   drag.moved=true;
   const ghost=window.document.createElement('div');
   ghost.className='drag-ghost';ghost.textContent=drag.s;ghost.setAttribute('aria-hidden','true');
   window.document.body.append(ghost);drag.ghost=ghost;
   if(drag.kind!=='tray')drag.el.classList.add('is-dragging');
  }
  if(!drag.moved)return;
  drag.ghost.style.left=`${ev.clientX}px`;drag.ghost.style.top=`${ev.clientY}px`;
  const at=dayAt(ev);
  root.querySelectorAll('[data-drop-day]').forEach(el=>el.classList.toggle('is-over',el.dataset.dropDay===at));
  root.querySelector('.sticker-tray')?.classList.toggle('is-over',drag.kind!=='tray'&&Boolean(over('.sticker-tray',ev)));
 };
 const endDrag=()=>{
  window.removeEventListener('pointermove',onMove);window.removeEventListener('pointerup',onUp);window.removeEventListener('pointercancel',onCancel);
  drag?.ghost?.remove();
  root.querySelectorAll('.is-over').forEach(el=>el.classList.remove('is-over'));
  drag=null;
 };
 function onUp(ev){
  if(!drag)return;
  const {moved,s,day,kind}=drag,at=moved?dayAt(ev):'',page=moved?over('[data-drop]',ev):null,tray=moved?over('.sticker-tray',ev):null;
  endDrag();
  if(!moved)return;
  suppress=true;window.setTimeout(()=>{suppress=false;},0);
  const id=dropId();
  if(id&&kind==='placed'&&tray)takeOff(id,day);
  else if(id&&kind==='placed'&&at)move(id,day,at);
  else if(id&&kind==='tray'&&(at||page))stick(id,at||dateKey(today),s);
  paint();
 }
 function onCancel(){endDrag();paint();}
 root.addEventListener('pointerdown',ev=>{
  const el=ev.target.closest('.tray-sticker,button.stamp[data-sticker]');
  if(!el||(ev.button||0)!==0||drag)return;
  const kind=el.classList.contains('tray-sticker')?'tray':'placed';
  drag={el,kind,s:el.dataset.sticker,day:el.dataset.dropDay||'',x:ev.clientX,y:ev.clientY,moved:false,ghost:null};
  window.addEventListener('pointermove',onMove);window.addEventListener('pointerup',onUp);window.addEventListener('pointercancel',onCancel);
 });
 root.addEventListener('keydown',ev=>{
  // Delete takes off the focused sticker.
  if(ev.key!=='Delete'&&ev.key!=='Backspace')return;
  const id=dropId();
  if(!id)return;
  if(ev.target.matches?.('button.stamp[data-sticker]')){
   ev.preventDefault();
   if(takeOff(id,ev.target.dataset.dropDay))paint();
  }
 });
 const answerDue=day=>{if(remember({...leave,due:{...leave.due,[panel.id.split(':')[0]]:day}}))close();};
 // Another class: the same screen seen another way.
 root.addEventListener('click',ev=>{
  const teamTab=ev.target.closest('[data-team-tab]');
  if(teamTab){activeTeam=teamTab.dataset.teamTab;paint();return focus(`[data-team-tab="${activeTeam}"]`);}
 });
 // The popup for the app name and link: a link that is not a web address is told and kept open.
 root.addEventListener('submit',ev=>{
  const form=ev.target.closest?.('.app-form');
  if(!form||panel?.kind!=='app')return;
  ev.preventDefault();
  const link=normalizeLink(form.elements.link.value);
  if(link===null){
   form.querySelector('.field-error').textContent='링크 주소를 확인해 주세요. 예: https://example.com';
   form.elements.link.focus();
   return;
  }
  if(keep(setApp(data,panel.id,{name:form.elements.name.value,link})))close();
 });
 // The sort order of the teammates' cards: a dropdown. The field opens the list; an option, Enter or Space chooses;
 // the arrow keys, Home and End move; Esc, Tab or a press elsewhere close it.
 // A list opens upward when there is no room below its button.
 const placeList=(button,list)=>{
  const at=button.getBoundingClientRect(),height=list.offsetHeight+4;
  list.classList.toggle('is-above',at.bottom+height>window.innerHeight&&at.top>height);
 };
 const dropdown=()=>root.querySelector('[data-dropdown="team-sort"]');
 const dropOptions=()=>[...(dropdown()?.querySelectorAll('[role="option"]')||[])];
 const dropOpen=()=>dropdown()?.querySelector('.cds-dropdown-field').getAttribute('aria-expanded')==='true';
 const dropSet=(open,at)=>{
  const box=dropdown();
  if(!box)return;
  const field=box.querySelector('.cds-dropdown-field'),list=box.querySelector('.cds-dropdown-list'),options=dropOptions();
  field.setAttribute('aria-expanded',String(open));list.hidden=!open;
  options.forEach(option=>option.classList.remove('is-active'));
  if(!open){field.removeAttribute('aria-activedescendant');return;}
  placeList(field,list);
  const active=options[at??Math.max(0,options.findIndex(option=>option.getAttribute('aria-selected')==='true'))];
  active.classList.add('is-active');field.setAttribute('aria-activedescendant',active.id);
 };
 const dropChoose=value=>{sortBy=value;paint();focus('.cds-dropdown-field');};
 const dropMove=to=>{
  const options=dropOptions(),now=options.findIndex(option=>option.classList.contains('is-active'));
  dropSet(true,Math.min(options.length-1,Math.max(0,to(now,options.length))));
 };
 root.addEventListener('click',ev=>{
  const option=ev.target.closest?.('.cds-dropdown [role="option"]');
  if(option)return dropChoose(option.dataset.value);
  const field=ev.target.closest?.('.cds-dropdown-field');
  if(field)return dropSet(!dropOpen());
  if(dropOpen())dropSet(false);
 });
 root.addEventListener('keydown',ev=>{
  if(!ev.target.matches?.('.cds-dropdown-field'))return;
  const open=dropOpen(),key=ev.key;
  if(key==='ArrowDown'||key==='ArrowUp'){
   ev.preventDefault();
   if(!open)return dropSet(true);
   return dropMove((now,count)=>key==='ArrowDown'?now+1:now-1);
  }
  if(open&&key==='Home'){ev.preventDefault();return dropMove(()=>0);}
  if(open&&key==='End'){ev.preventDefault();return dropMove((now,count)=>count-1);}
  if(key==='Enter'||key===' '){
   ev.preventDefault();
   if(!open)return dropSet(true);
   return dropChoose(dropOptions().find(option=>option.classList.contains('is-active'))?.dataset.value||sortBy);
  }
  if(open&&(key==='Escape'||key==='Tab')){if(key==='Escape')ev.preventDefault();dropSet(false);}
 });
 // Picking a goal fills that card with it; the stickers already earned stay.
 const pickGoal=(id,value)=>{
  const name=GOALS[Number(value)],goal=data.goals.find(item=>item.id===id);
  if(!goal)return;
  // ‘keep’ is the goal as it is: nothing to change.
  if(!name)return close();
  // Another card of the same class already holds it.
  if(data.goals.some(item=>item!==goal&&item.team===goal.team&&item.name===name))return close();
  const next=saveGoal(data,{id:goal.id,team:goal.team,name}),after=next.goals.find(item=>item.id===goal.id);
  const changed=after.name!==goal.name;
  if(!keep(next))return;
  if(changed)track('goal_saved',goalProperties(after));
  close();
 };
 // The ‘더보기’ menu on my card.
 const menus=()=>[...root.querySelectorAll('.card-menu')];
 const items=menu=>[...menu.querySelectorAll('[role^="menuitem"]')];
 const openMenu=(menu,open,at=0)=>{
  menu.querySelector('.card-menu-list').hidden=!open;
  menu.querySelector('.card-menu-trigger').setAttribute('aria-expanded',String(open));
  if(open)placeList(menu.querySelector('.card-menu-trigger'),menu.querySelector('.card-menu-list'));
  if(open)items(menu)[at]?.focus({preventScroll:true});
 };
 root.addEventListener('click',ev=>{
  const option=ev.target.closest('[data-goal-option]');
  if(option&&panel)return pickGoal(panel.id,option.dataset.goalOption);
  const menu=ev.target.closest('.card-menu');
  if(!menu){menus().forEach(item=>openMenu(item,false));return;}
  const id=menu.dataset.cardMenu,trigger=ev.target.closest('.card-menu-trigger');
  if(trigger)return openMenu(menu,menu.querySelector('.card-menu-list').hidden);
  const entry=ev.target.closest('[data-menu-action]');
  if(!entry)return;
  const action=entry.dataset.menuAction;
  if(action==='public'){
   // Public is the default; the switch only marks the card private.
   const goals=data.goals.map(goal=>{
    if(goal.id!==id)return goal;
    const {private:_,...rest}=goal;
    return goal.private?rest:{...rest,private:true};
   });
   keep({...data,goals});paint();
   return focus(`[data-card-menu="${id}"] .card-menu-trigger`);
  }
  if(action==='keep'||action==='stay'){
   const {team}=data.goals.find(item=>item.id===id);
   const {[team]:_,...disband}=leave.disband;
   if(remember(action==='keep'?{...leave,mine:leave.mine.filter(value=>value!==team)}:{...leave,disband}))paint();
   return focus(`[data-card-menu="${id}"] .card-menu-trigger`);
  }
  panel={kind:action==='change'||action==='disband'?action:'leave',id};
  paint();
 });
 root.addEventListener('keydown',ev=>{
  const menu=ev.target.closest('.card-menu');
  if(!menu)return;
  const list=menu.querySelector('.card-menu-list'),trigger=menu.querySelector('.card-menu-trigger');
  if(list.hidden){
   if(ev.target===trigger&&(ev.key==='ArrowDown'||ev.key==='ArrowUp')){ev.preventDefault();openMenu(menu,true,ev.key==='ArrowUp'?items(menu).length-1:0);}
   return;
  }
  if(ev.key==='Escape'||ev.key==='Tab'){if(ev.key==='Escape')ev.preventDefault();openMenu(menu,false);if(ev.key==='Escape')trigger.focus({preventScroll:true});return;}
  const all=items(menu),at=all.indexOf(ev.target);
  const next={ArrowDown:(at+1)%all.length,ArrowUp:(at-1+all.length)%all.length,Home:0,End:all.length-1}[ev.key];
  if(next===undefined)return;
  ev.preventDefault();all[next].focus();
 });
 // Leaving the menu closes it.
 root.addEventListener('focusout',ev=>{
  const menu=ev.target.closest('.card-menu');
  if(menu&&menu.isConnected&&!menu.contains(ev.relatedTarget)&&!menu.querySelector('.card-menu-list').hidden)openMenu(menu,false);
 });
 paint();
 // Later than the app's own scroll to the top of a new screen.
 if(open)window.setTimeout(()=>{const card=root.querySelector(`[data-member="${open.member}"]`);card?.scrollIntoView?.({block:'center'});card?.focus({preventScroll:true});},100);
}
