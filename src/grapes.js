// Grape stickers: a goal the user names = one bunch, one chosen Step = one grape.
// Until member accounts exist the record lives only in this browser (localStorage).
import {membersMarkup,ownerMarkup,pendingMessage,sampleNote,switcher,teamsFor} from './team.js';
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
  // team: the one class a card belongs to. private: not shown to that class.
  data.goals=saved.goals.map(goal=>({id:String(goal.id),name:String(goal.name),grapes:tidy(goal.grapes),...(goal.team?{team:String(goal.team)}:{}),...(goal.private?{private:true}:{})})).filter(goal=>goal.name&&goal.grapes.length);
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
export function saveGoal(data,{id,name,grapes,team}){
 const goal={id:id||`goal-${data.goals.length+1}-${Date.now()}`,name:name.trim(),grapes:tidy(grapes)};
 if(!goal.name||!goal.grapes.length)return data;
 // Changing a card's goal keeps its class and whether it is private.
 const before=data.goals.find(item=>item.id===goal.id);
 if(before?.team||team)goal.team=before?.team||team;
 if(before?.private)goal.private=true;
 return{...data,goals:data.goals.some(item=>item.id===goal.id)?data.goals.map(item=>item.id===goal.id?goal:item):[...data.goals,goal]};
}
export const removeGoal=(data,id)=>({...data,goals:data.goals.filter(goal=>goal.id!==id)});
// MVP: one card per class. An older record with more keeps them stored and shows the first.
export const teamGoal=(data,team)=>data.goals.find(goal=>goal.team===team);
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
// Icons: the vertical ‘더보기’ dots and a check mark (Carbon overflow-menu-vertical, checkmark).
const dots='<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="6" r="2"/><circle cx="16" cy="16" r="2"/><circle cx="16" cy="26" r="2"/></svg>';
const check='<svg class="card-menu-check" viewBox="0 0 32 32" aria-hidden="true"><path d="M13 24l-9-9 1.414-1.414L13 21.171 26.586 7.586 28 9 13 24z"/></svg>';
// The ‘더보기’ menu at the top right of my card: what is done to the card itself.
// Making it public to the class and leaving the class only exist when the card belongs to a class.
const cardMenu=(goal,team)=>{
 const item=(role,action,body,extra='')=>`<li role="none"><button type="button" role="${role}" data-menu-action="${action}" data-goal="${goal.id}"${extra}>${body}</button></li>`;
 const items=[item('menuitem','change','목표 변경'),item('menuitem','edit','하위 목표 변경')];
 if(team)items.push(item('menuitemcheckbox','public',`<span>팀에 공개</span>${goal.private?'':check}`,` aria-checked="${goal.private?'false':'true'}"`),item('menuitem','leave','팀 탈퇴'));
 return `<div class="card-menu" data-card-menu="${goal.id}"><button type="button" class="card-menu-trigger" aria-haspopup="menu" aria-expanded="false" aria-label="내 카드 메뉴" title="내 카드 메뉴">${dots}</button><ul class="card-menu-list" role="menu" aria-label="내 카드 메뉴" hidden>${items.join('')}</ul></div>`;
};
// Every card starts with whose it is. Mine says so, with the menu at the right; without a class there is no one to tell apart.
const markMarkup=(goal,team)=>`<div class="grape-mark">${team?ownerMarkup({name:'내 카드',avatar:'나',leader:team.mineLeader}):''}${cardMenu(goal,team)}</div>`;
// A teammate's bunch is for looking only: no links, filled grapes show the progress.
// The count sits inside the bunch, bottom left: only the stuck number is bold.
const countMarkup=(done,total)=>`<p class="grape-count"><strong>${done}</strong> / ${total}</p>`;
const teamCluster=(done,total,stuck)=>{let index=0;return `<div class="grape-cluster">${bunchRows(total).map(width=>`<span class="grape-row" aria-hidden="true">${Array.from({length:width},()=>{const on=stuck?stuck[index]:index<done;return `<span class="grape${on?' is-done':''}">${++index}</span>`;}).join('')}</span>`).join('')}${countMarkup(done,total)}</div>`;};
// One card for everyone: mine and the teammates' have the same parts in the same order.
// view: a teammate's card, for looking only: no links to the step pages.
function cardMarkup(data,goal,{mark,cls,view=false}){
 const infos=goal.grapes.map(grapeInfo),done=infos.filter(info=>data.done.includes(info.key)),next=nextGrape(data,goal);
 let index=0;
 const rows=bunchRows(infos.length).map(width=>`<span class="grape-row">${Array.from({length:width},()=>{
  const info=infos[index++],on=data.done.includes(info.key),now=info.key===next?.key,label=`${index}. ${info.chip.title} Step ${info.step} ${info.title}, ${info.href?(on?'포도알 붙임':now?'지금 할 차례':'아직'):'준비 중'}`;
  if(view)return `<span class="grape${on?' is-done':now?' is-next':info.href?'':' is-disabled'}" role="img" title="${escape(label)}" aria-label="${escape(label)}">${index}</span>`;
  return info.href?`<a class="grape${on?' is-done':now?' is-next':''}"href="${info.href}" title="${escape(label)}" aria-label="${escape(label)}">${index}</a>`:`<span class="grape is-disabled" role="img" title="${escape(label)}" aria-label="${escape(label)}">${index}</span>`;
 }).join('')}</span>`).join('');
 // Nothing to press on finishing: the card says so by itself once every grape is stuck.
 const complete=done.length===infos.length;
 // Two lines under the bunch: the grape in progress and the one after it. Each starts with a circle in that grape's own color
 // and number, so it can be matched with the grape in the bunch at a glance.
 const at=next?goal.grapes.indexOf(next.key):-1,after=at>=0?infos[at+1]:null;
 const mini=(info,index)=>`<span class="grape grape-mini${data.done.includes(info.key)?' is-done':info.key===next?.key?' is-next':info.href?'':' is-disabled'}">${index+1}</span>`;
 // The ‘더보기’ button starts with the circle of the next grape after those two, so its text lines up with the lines above.
 // With no grape left it keeps the same room, empty.
 const further=at>=0?infos[at+2]:null;
 const more=`<span class="grape-mini-slot"${further?'':' aria-hidden="true"'}>${further?mini(further,at+2):''}</span>`;
 // A line opens its step page, like the grape in the bunch; a grape still being prepared has no page, so its line is plain text.
 const line=(info,index)=>{
  const body=`${mini(info,index)}<span class="grape-step-text">${escape(info.chip.title)} Step ${info.step}. ${escape(info.title)}</span>`;
  return `<p class="grape-step-line">${info.href&&!view?`<a class="grape-step-link" href="${info.href}" aria-label="${index+1}번 포도알 시작하기: ${escape(info.chip.title)} Step ${info.step}. ${escape(info.title)}">${body}</a>`:body}</p>`;
 };
 const status=next?line(next,at)+(after?line(after,at+1):''):`<p class="grape-step-line">${complete?'🎉 다 완료했어요! 포도알을 모두 채웠어요.':'지금 열 수 있는 포도알은 다 붙였어요.'}</p>`;
 return `<li class="card grape-bunch ${cls}${complete?' is-complete':''}"${view?'':` data-bunch="${goal.id}"`}>${mark}<div class="grape-bunch-head"><h3 class="grape-title">${escape(goal.name)}</h3></div><div class="grape-cluster">${rows}${countMarkup(done.length,infos.length)}</div><div class="grape-next"${complete?' role="status"':''}>${status}</div><div class="grape-summary">${complete?'<span class="grape-badge">완료</span>':''}<button type="button" class="grape-detail" data-goal-action="detail" data-goal="${goal.id}" aria-haspopup="dialog" aria-label="포도알 ${infos.length}개 더보기">${more}더보기</button></div></li>`;
}
const bunchMarkup=(data,goal,teams)=>cardMarkup(data,goal,{mark:markMarkup(goal,teams.find(item=>item.id===goal.team)),cls:'is-mine'});
// A teammate's card: only the goal name, the number done and the total are known, so the steps come from the ready-made goal of that name.
// One that matches none shows the bunch and the count only.
const memberGoal=(item,id)=>{
 const template=TEMPLATES.find(one=>one.name===item.name&&one.grapes.length===item.total);
 return template?{goal:{id,name:item.name,grapes:template.grapes},data:{done:template.grapes.slice(0,item.done)}}:null;
};
const memberCard=({mark,item,id})=>{
 const known=memberGoal(item,id);
 if(known)return cardMarkup(known.data,known.goal,{mark,cls:'team-card',view:true});
 const complete=item.total>0&&item.done===item.total;
 return `<li class="card grape-bunch team-card${complete?' is-complete':''}">${mark}<div class="grape-bunch-head"><h3 class="grape-title">${escape(item.name)}</h3></div>${teamCluster(item.done,item.total)}<div class="grape-next"></div><div class="grape-summary">${complete?'<span class="grape-badge">완료</span>':''}</div></li>`;
};
const closeButton='<button type="button" class="goal-close" data-goal-action="cancel" aria-label="닫기" title="닫기"><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M24 9.4 22.6 8 16 14.6 9.4 8 8 9.4l6.6 6.6L8 22.6 9.4 24l6.6-6.6 6.6 6.6 1.4-1.4-6.6-6.6z"/></svg></button>';
// Every grape of one goal, with where each stands.
function detailMarkup(data,goal,links=true){
 const next=nextGrape(data,goal);
 const items=goal.grapes.map(grapeInfo).map((info,i)=>{
  const text=escape(`${info.chip.title} · Step ${info.step}. ${info.title}`),state=!info.href?'준비 중':data.done.includes(info.key)?'완료 ✓':info.key===next?.key?'지금 할 차례':'아직';
  return `<li${info.href?'':' class="is-disabled"'}><span class="grape-number">${i+1}</span>${info.href&&links?`<a href="${info.href}">${text}</a>`:`<span>${text}</span>`}<span class="grape-state">${state}</span></li>`;
 }).join('');
 return `<div class="goal-dialog-head"><h3 id="goal-dialog-title">${escape(goal.name)}</h3>${closeButton}</div><ol class="grape-list">${items}</ol>`;
}
// ‘목표 변경’ from the card menu: the ready-made goals, the current one marked.
function changeMarkup(goal){
 const known=TEMPLATES.some(template=>template.name===goal.name);
 const option=(value,label,current)=>`<li><button type="button" data-goal-option="${value}"${current?' aria-current="true"':''}><span>${escape(label)}</span>${current?check:''}</button></li>`;
 return `<div class="goal-dialog-head"><h3 id="goal-dialog-title">목표 변경</h3>${closeButton}</div><ul class="goal-choices" aria-label="목표 선택">${(known?'':option('keep',goal.name,true))+TEMPLATES.map((template,i)=>option(i,template.name,goal.name===template.name)).join('')}</ul>`;
}
// ‘팀 탈퇴’ from the card menu. Teams are not open yet, so for now it only says so.
function leaveMarkup(team){
 return `<div class="goal-dialog-head"><h3 id="goal-dialog-title">팀 탈퇴</h3>${closeButton}</div><p class="team-message">${team?`‘${escape(team.name)}’ `:''}탈퇴는 아직 준비 중이에요. 팀 기능이 열리면 이곳에서 할 수 있어요.</p><div class="grape-actions"><button type="button" class="btn primary" data-goal-action="cancel">확인</button></div>`;
}
const cancelButton='<button type="button" class="btn secondary" data-goal-action="cancel">취소</button>';
// Every card starts with this goal already chosen: a first visit, and each class that has none of mine.
export const DEFAULT_GOAL=TEMPLATES.find(template=>template.name.startsWith('Android'));
const withDefault=data=>data.goals.length?data:saveGoal(data,{id:'goal-default',...DEFAULT_GOAL});
function editorMarkup(draft){
 const groups=CHIPS.map(item=>{
  const picked=keys(item.id,1,item.steps.length).filter(key=>draft.grapes.has(key)).length;
  return `<details class="grape-pick" data-chip="${item.id}"${picked?' open':''}><summary>${escape(item.title)}${item.page?'':'<span class="grape-tag">준비 중</span>'}<span class="grape-picked">${picked} / ${item.steps.length}</span></summary>${item.steps.map((title,i)=>`<label><input type="checkbox" value="${item.id}:${i+1}"${draft.grapes.has(`${item.id}:${i+1}`)?' checked':''}> Step ${i+1}. ${escape(title)}</label>`).join('')}</details>`;
 }).join('');
 return `<form class="goal-editor" novalidate><h3 class="ai-group-title" id="goal-dialog-title">${draft.id?'하위 목표 변경':'직접 만들기'}</h3><label class="goal-name">목표 이름 (비워도 돼요)<input type="text" maxlength="60" value="${escape(draft.name)}" placeholder="예: 내 모바일 앱 출시하기"></label><p class="goal-step">포도알(Step)을 골라요. 필요한 것만 남겨도 돼요.</p>${groups}<div class="goal-editor-foot"><p class="goal-error" role="alert"></p><div class="grape-actions"><button type="submit" class="btn primary"><span>${draft.id?'저장하기':'만들기'}(<span class="goal-total">${draft.grapes.size}</span>알)</span></button>${cancelButton}</div></div></form>`;
}

// Draws the 목표 board inside root and keeps it up to date.
export function mountGoalBoard(root,window,{teams=teamsFor(window.location?.hostname)}={}){
 const storage=()=>{try{return window.localStorage;}catch{return null;}};
 // draft: the goal being built; detail: the goal whose grapes are listed. Either one opens a popup.
 // activeTeam: the class on screen.
 // panel: a popup opened from the card menu, {kind:'change'|'leave',id}.
 let data=withDefault(loadGrapes(storage())),draft=null,detail=null,panel=null,activeTeam=null;
 // A card joins a class by itself, the class the visitor was invited into (teams come oldest first):
 // the newest class that has none of their cards yet, otherwise the newest one.
 // Every class then has a card: one that has none gets the default goal, so there is no empty card.
 const joined=teams.filter(team=>team.status==='member');
 const place=next=>{
  if(!joined.length)return next;
  const taken=new Set(next.goals.map(goal=>goal.team));
  const placed={...next,goals:next.goals.map(goal=>{
   if(joined.some(team=>team.id===goal.team))return goal;
   const team=(joined.findLast(item=>!taken.has(item.id))||joined.at(-1)).id;
   taken.add(team);return {...goal,team};
  })};
  return joined.filter(team=>!teamGoal(placed,team.id)).reduce((all,team)=>saveGoal(all,{id:`goal-default-${team.id}`,team:team.id,...DEFAULT_GOAL}),placed);
 };
 data=place(data);
 // The class on screen: it opens on one that has my card, so it is there to see.
 const current=()=>{
  if(!teams.some(team=>team.id===activeTeam))activeTeam=(joined.find(team=>teamGoal(data,team.id))||joined[0]||teams[0])?.id;
  return teams.find(team=>team.id===activeTeam);
 };
 // The grapes popup of my card, or of a teammate's (id ‘member:<class>:<n>’), which only lists them.
 const detailFor=id=>{
  const [,classId,at]=/^member:(.*):(\d+)$/.exec(id)||[];
  if(classId===undefined)return detailMarkup(data,data.goals.find(goal=>goal.id===id));
  const known=memberGoal(teams.find(item=>item.id===classId).members[Number(at)].card,id);
  return detailMarkup(known.data,known.goal,false);
 };
 const paint=()=>{
  const team=current(),member=team?.status==='member';
  // One card per class, the class on screen; without a class, one card in all. A class still waiting shows no card of mine.
  const goal=member?teamGoal(data,team.id):data.goals[0];
  const bunches=team&&!member&&joined.length||!goal?'':bunchMarkup(data,goal,joined);
  // My card and the classmates' cards share one list, mine first: only with my card shown to the class can I see theirs.
  const people=!team?{cards:'',note:''}:member?membersMarkup(team,{mine:goal?.private?'private':'ok',card:memberCard}):{cards:'',note:pendingMessage()};
  const classes=teams.length>1?switcher('반 고르기',teams,activeTeam,'data-team-tab'):'';
  root.innerHTML=`<div class="panel-heading"><h2 id="menu-page-title"><span aria-hidden="true">🍇 </span>프로젝트 <strong>목표</strong></h2><p class="muted">하위 목표 하나를 끝낼 때마다 포도알 스티커를 하나씩 붙여드릴게요.</p></div>${classes}${team?sampleNote(team):''}<ul class="grape-bunches" style="--grape-rows:${Math.max(...[10,...data.goals.map(goal=>goal.grapes.length)].map(count=>bunchRows(count).length),...TEMPLATES.map(template=>bunchRows(template.grapes.length).length))}">${bunches}${people.cards}</ul>${people.note}${draft||detail||panel?`<dialog class="goal-dialog" aria-labelledby="goal-dialog-title">${draft?editorMarkup(draft):panel?(panel.kind==='change'?changeMarkup(data.goals.find(goal=>goal.id===panel.id)):leaveMarkup(joined.find(item=>item.id===data.goals.find(goal=>goal.id===panel.id)?.team))):detailFor(detail)}</dialog>`:''}`;
  const dialog=root.querySelector('.goal-dialog');
  if(dialog){
   dialog.showModal?.();
   // Escape closes it the same way the button does.
   dialog.addEventListener('cancel',ev=>{ev.preventDefault();close();});
   // A press on the dimmed background lands on the dialog itself.
   dialog.addEventListener('click',ev=>{if(ev.target===dialog&&(detail||panel))close();});
  }
 };
 const close=()=>{
  const back=panel?`[data-card-menu="${panel.id}"] .card-menu-trigger`:detail?`[data-goal-action="detail"][data-goal="${detail}"]`:`[data-card-menu="${draft.id}"] .card-menu-trigger`;
  draft=detail=panel=null;paint();focus(back);
 };
 // Coming back from a step page with the browser's back button must show the new grapes.
 window.addEventListener('pageshow',ev=>{if(ev.persisted&&root.isConnected){data=place(withDefault(loadGrapes(storage())));paint();}});
 const focus=selector=>root.querySelector(selector)?.focus({preventScroll:true});
 const keep=next=>{
  const placed=place(next);
  if(!saveGrapes(storage(),placed)){window.alert('이 브라우저에 저장할 수 없어요.');return false;}
  data=placed;return true;
 };
 root.addEventListener('click',ev=>{
  const control=ev.target.closest('[data-goal-action]');
  if(!control)return;
  const {goalAction:action,goal:id}=control.dataset;
  if(action==='cancel')return close();
  if(action==='detail'){detail=id;paint();return;}
 });
 // Another class: the same screen seen another way.
 root.addEventListener('click',ev=>{
  const teamTab=ev.target.closest('[data-team-tab]');
  if(teamTab){activeTeam=teamTab.dataset.teamTab;paint();return focus(`[data-team-tab="${activeTeam}"]`);}
 });
 root.addEventListener('input',ev=>{
  if(!draft)return;
  if(ev.target.matches('.goal-name input'))draft.name=ev.target.value;
 });
 // Picking a goal fills that card with it; the stickers already earned stay.
 const pickGoal=(id,value)=>{
  const template=TEMPLATES[Number(value)],goal=data.goals.find(item=>item.id===id);
  if(!goal)return;
  // ‘keep’ is the goal as it is: nothing to change.
  if(!template)return close();
  // Another card of the same class already holds it.
  if(data.goals.some(item=>item!==goal&&item.team===goal.team&&item.name===template.name))return close();
  // Grapes chosen by hand are lost on a switch, so ask first. A ready goal can be picked again.
  const edited=!TEMPLATES.some(item=>item.name===goal.name&&item.grapes.length===goal.grapes.length&&item.grapes.every(key=>goal.grapes.includes(key)));
  if(edited&&!window.confirm(`‘${goal.name}’ 다발을 다른 목표로 바꿀까요? 붙인 포도알 기록은 남아요.`))return;
  if(!keep(saveGoal(data,{id:goal.id,team:goal.team,...template})))return;
  close();
 };
 // The ‘더보기’ menu on my card.
 const menus=()=>[...root.querySelectorAll('.card-menu')];
 const items=menu=>[...menu.querySelectorAll('[role^="menuitem"]')];
 const openMenu=(menu,open,at=0)=>{
  menu.querySelector('.card-menu-list').hidden=!open;
  menu.querySelector('.card-menu-trigger').setAttribute('aria-expanded',String(open));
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
  if(action==='edit'){
   // ‘하위 목표 변경’: pick the grapes (steps) of this card by hand.
   const goal=data.goals.find(item=>item.id===id);
   draft={id,name:goal.name,grapes:new Set(goal.grapes)};
   paint();return focus('.goal-name input');
  }
  panel={kind:action==='change'?'change':'leave',id};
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
  const {id}=draft;
  if(keep(saveGoal(data,{...draft,name:draft.name.trim()||'내 목표',grapes:[...draft.grapes]}))){draft=null;paint();focus(`[data-card-menu="${id||data.goals.at(-1).id}"] .card-menu-trigger`);}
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
