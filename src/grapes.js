// Grape stickers: a goal the user names = one bunch, one chosen Step = one grape.
// Until member accounts exist the record lives only in this browser (localStorage).
import {mountTeamSection,teamsFor} from './team.js';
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
// Cards are shown per class: its name leads the card.
const teamMarkup=team=>`<div class="grape-mark">${team?`<p class="grape-team">${escape(team.name)}</p>`:''}</div>`;
// Whether the class may see the card. Public is the default; the empty card keeps the room.
const shareMarkup=(goal,teams)=>{
 if(!teams.length)return '';
 if(!goal)return '<div class="grape-share"></div>';
 return `<div class="grape-share"><label><input type="checkbox" role="switch" aria-label="팀에 공개" data-public="${goal.id}"${goal.private?'':' checked'}><span>${goal.private?'팀에 비공개':'팀에 공개'}</span></label></div>`;
};
// A teammate's bunch is for looking only: no links, filled grapes show the progress.
const teamCluster=(done,total,stuck)=>{let index=0;return `<div class="grape-cluster" aria-hidden="true">${bunchRows(total).map(width=>`<span class="grape-row">${Array.from({length:width},()=>{const on=stuck?stuck[index]:index<done;return `<span class="grape${on?' is-done':''}">${++index}</span>`;}).join('')}</span>`).join('')}</div>`;};
function bunchMarkup(data,goal,teams,removable){
 const infos=goal.grapes.map(grapeInfo),done=infos.filter(info=>data.done.includes(info.key)),next=nextGrape(data,goal);
 let index=0;
 const rows=bunchRows(infos.length).map(width=>`<span class="grape-row">${Array.from({length:width},()=>{
  const info=infos[index++],on=data.done.includes(info.key),now=info.key===next?.key,label=`${index}. ${info.chip.title} Step ${info.step} ${info.title}, ${info.href?(on?'포도알 붙임':now?'지금 할 차례':'아직'):'준비 중'}`;
  return info.href?`<a class="grape${on?' is-done':now?' is-next':''}"href="${info.href}" title="${escape(label)}" aria-label="${escape(label)}">${index}</a>`:`<span class="grape is-disabled" role="img" title="${escape(label)}" aria-label="${escape(label)}">${index}</span>`;
 }).join('')}</span>`).join('');
 // Nothing to press on finishing: the card says so by itself once every grape is stuck.
 const complete=done.length===infos.length;
 const status=next?`다음: ${escape(next.chip.title)} Step ${next.step}. ${escape(next.title)}`:complete?'🎉 다 완료했어요! 포도알을 모두 채웠어요.':'지금 열 수 있는 포도알은 다 붙였어요.';
 // The button keeps its room when there is nothing to open, so every card ends the same way.
 const actions=next?`<a class="btn primary" href="${next.href}">${goal.grapes.indexOf(next.key)+1}번 포도알 시작하기</a>`:'';
 return `<li class="card grape-bunch${complete?' is-complete':''}" data-bunch="${goal.id}">${teamMarkup(teams.find(item=>item.id===goal.team))}<div class="grape-bunch-head"><h3 class="grape-title">${escape(goal.name)}</h3>${goalDropdown(data,goal)}</div><div class="grape-cluster">${rows}</div><div class="grape-summary"><p class="grape-count">${done.length} / ${infos.length}</p>${complete?'<span class="grape-badge">완료</span>':''}<button type="button" class="grape-detail" data-goal-action="detail" data-goal="${goal.id}" aria-haspopup="dialog">포도알 ${infos.length}개 자세히 보기</button></div><p class="grape-next"${complete?' role="status"':''}>${status}</p><div class="grape-foot">${shareMarkup(goal,teams)}<div class="grape-actions">${actions}</div><div class="grape-manage"><button type="button" class="grape-text-button" data-goal-action="edit" data-goal="${goal.id}">포도알 고르기</button>${removable?`<button type="button" class="grape-text-button" data-goal-action="remove" data-goal="${goal.id}">포도 삭제</button>`:''}</div></div></li>`;
}
// Edit icon (Carbon edit): it sits beside the words ‘목표 변경’, never alone.
const editIcon='<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M2 26h28v2H2zM25.4 9c.8-.8.8-2 0-2.8l-3.6-3.6c-.8-.8-2-.8-2.8 0l-15 15V24h6.4l15-15zm-5-5L24 7.6l-3 3L17.4 7l3-3zM6 22v-3.6l10-10 3.6 3.6-10 10H6z"/></svg>';
// Every grape of one goal, with where each stands.
function detailMarkup(data,goal){
 const next=nextGrape(data,goal);
 const items=goal.grapes.map(grapeInfo).map((info,i)=>{
  const text=escape(`${info.chip.title} · Step ${info.step}. ${info.title}`),state=!info.href?'준비 중':data.done.includes(info.key)?'완료 ✓':info.key===next?.key?'지금 할 차례':'아직';
  return `<li${info.href?'':' class="is-disabled"'}><span class="grape-number">${i+1}</span>${info.href?`<a href="${info.href}">${text}</a>`:`<span>${text}</span>`}<span class="grape-state">${state}</span></li>`;
 }).join('');
 return `<div class="goal-dialog-head"><h3 id="goal-dialog-title">${escape(goal.name)}</h3><button type="button" class="goal-close" data-goal-action="cancel" aria-label="닫기" title="닫기"><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M24 9.4 22.6 8 16 14.6 9.4 8 8 9.4l6.6 6.6L8 22.6 9.4 24l6.6-6.6 6.6 6.6 1.4-1.4-6.6-6.6z"/></svg></button></div><ol class="grape-list">${items}</ol>`;
}
const cancelButton='<button type="button" class="btn secondary" data-goal-action="cancel">취소</button>';
// Changing a goal is an occasional task, so the title is text and this button opens the ready-made goals.
// goal is null on a new card.
function goalDropdown(data,goal,team){
 const taken=new Set(data.goals.filter(item=>item!==goal).map(item=>item.name));
 const known=goal&&TEMPLATES.some(template=>template.name===goal.name);
 const option=(value,label,{selected=false,disabled=false}={})=>`<li role="option" tabindex="-1" data-value="${value}" aria-selected="${selected}"${disabled?' aria-disabled="true"':''}><span>${escape(label)}</span>${disabled?'<span class="dropdown-note">이미 선택했음</span>':''}</li>`;
 const options=(goal&&!known?option('keep',goal.name,{selected:true}):'')+TEMPLATES.map((template,i)=>option(i,template.name,{selected:goal?.name===template.name,disabled:taken.has(template.name)})).join('');
 const trigger=goal?`class="dropdown-trigger btn secondary small goal-change" aria-label="목표 변경: ${escape(goal.name)}">${editIcon}<span>목표 변경</span>`:'class="dropdown-trigger btn secondary small"><span>목표 고르기</span>';
 return `<div class="dropdown" data-goal-select="${goal?goal.id:''}" data-team="${team?.id||''}"><button type="button" aria-haspopup="listbox" aria-expanded="false" ${trigger}</button><ul class="dropdown-menu" role="listbox" aria-label="목표 선택" hidden>${options}</ul></div>`;
}
const emptyCluster=(()=>{let index=0;return `<div class="grape-cluster" aria-hidden="true">${bunchRows(10).map(width=>`<span class="grape-row">${Array.from({length:width},()=>`<span class="grape is-empty">${++index}</span>`).join('')}</span>`).join('')}</div>`;})();
// A class without a card shows one empty bunch; there is no other way to add a card.
// It keeps the same parts as a filled card, left blank, so both line up.
const addMarkup=(data,teams,team)=>`<li class="card grape-bunch grape-add" data-bunch="new">${teamMarkup(team)}<div class="grape-bunch-head">${goalDropdown(data,null,team)}<button type="button" class="grape-ghost" data-goal-action="custom" data-team="${team.id}">직접 만들기</button></div>${emptyCluster}<div class="grape-summary"></div><p class="grape-next"></p><div class="grape-foot">${shareMarkup(null,teams)}<div class="grape-actions"></div><div class="grape-manage"></div></div></li>`;
// A first visit starts with this goal already chosen.
export const DEFAULT_GOAL=TEMPLATES.find(template=>template.name.startsWith('Android'));
const withDefault=data=>data.goals.length?data:saveGoal(data,{id:'goal-default',...DEFAULT_GOAL});
function editorMarkup(draft){
 const groups=CHIPS.map(item=>{
  const picked=keys(item.id,1,item.steps.length).filter(key=>draft.grapes.has(key)).length;
  return `<details class="grape-pick" data-chip="${item.id}"${picked?' open':''}><summary>${escape(item.title)}${item.page?'':'<span class="grape-tag">준비 중</span>'}<span class="grape-picked">${picked} / ${item.steps.length}</span></summary>${item.steps.map((title,i)=>`<label><input type="checkbox" value="${item.id}:${i+1}"${draft.grapes.has(`${item.id}:${i+1}`)?' checked':''}> Step ${i+1}. ${escape(title)}</label>`).join('')}</details>`;
 }).join('');
 return `<form class="goal-editor" novalidate><h3 class="ai-group-title" id="goal-dialog-title">${draft.id?'목표 고치기':'직접 만들기'}</h3><label class="goal-name">목표 이름 (비워도 돼요)<input type="text" maxlength="60" value="${escape(draft.name)}" placeholder="예: 내 모바일 앱 출시하기"></label><p class="goal-step">포도알(Step)을 골라요. 필요한 것만 남겨도 돼요.</p>${groups}<div class="goal-editor-foot"><p class="goal-error" role="alert"></p><div class="grape-actions"><button type="submit" class="btn primary"><span>${draft.id?'저장하기':'만들기'}(<span class="goal-total">${draft.grapes.size}</span>알)</span></button>${cancelButton}</div></div></form>`;
}
const emptyDraft=()=>({id:null,name:'',grapes:new Set()});

// Draws the 목표 board inside root and keeps it up to date.
export function mountGoalBoard(root,window,{teamRoot,teams=teamsFor(window.location?.hostname)}={}){
 const storage=()=>{try{return window.localStorage;}catch{return null;}};
 // draft: the goal being built; detail: the goal whose grapes are listed. Either one opens a popup.
 let data=withDefault(loadGrapes(storage())),draft=null,detail=null;
 // A card joins a class by itself, the class the visitor was invited into (teams come oldest first):
 // the newest class that has none of their cards yet, otherwise the newest one.
 const joined=teams.filter(team=>team.status==='member');
 const place=next=>{
  if(!joined.length)return next;
  const taken=new Set(next.goals.map(goal=>goal.team));
  return {...next,goals:next.goals.map(goal=>{
   if(joined.some(team=>team.id===goal.team))return goal;
   const team=(joined.findLast(item=>!taken.has(item.id))||joined.at(-1)).id;
   taken.add(team);return {...goal,team};
  })};
 };
 data=place(data);
 const rows=Math.max(...TEMPLATES.map(template=>bunchRows(template.grapes.length).length));
 const paintTeam=teamRoot?mountTeamSection(teamRoot,{teams,cluster:teamCluster,rows}):()=>{};
 const paint=()=>{
  // One card per class; without a class, one card in all.
  const shown=joined.length?joined.map(team=>teamGoal(data,team.id)).filter(Boolean):data.goals.slice(0,1);
  const bunches=shown.map(goal=>bunchMarkup(data,goal,joined,shown.length>1)).join('')+joined.filter(team=>!teamGoal(data,team.id)).map(team=>addMarkup(data,joined,team)).join('');
  const teamLink=joined.length?`<p class="goal-team-link"><a href="#/goal/team">${escape((joined.find(team=>team.id===shown[0]?.team)||joined[0]).name)} 팀원 보기</a></p>`:'';
  root.innerHTML=`<div class="panel-heading"><h2 id="menu-page-title"><span aria-hidden="true">🍇 </span>지금 <strong>내 1순위 목표</strong></h2><p class="muted">하위 목표 하나를 끝낼 때마다 포도알 스티커를 하나씩 붙여드릴게요.</p></div><ul class="grape-bunches" style="--grape-rows:${Math.max(...[10,...data.goals.map(goal=>goal.grapes.length)].map(count=>bunchRows(count).length),...TEMPLATES.map(template=>bunchRows(template.grapes.length).length))}">${bunches}</ul>${teamLink}${draft||detail?`<dialog class="goal-dialog" aria-labelledby="goal-dialog-title">${draft?editorMarkup(draft):detailMarkup(data,data.goals.find(goal=>goal.id===detail))}</dialog>`:''}`;
  const dialog=root.querySelector('.goal-dialog');
  if(dialog){
   dialog.showModal?.();
   // Escape closes it the same way the button does.
   dialog.addEventListener('cancel',ev=>{ev.preventDefault();close();});
   // A press on the dimmed background lands on the dialog itself.
   dialog.addEventListener('click',ev=>{if(ev.target===dialog&&detail)close();});
  }
  paintTeam(team=>{
   const goal=teamGoal(data,team);
   if(!goal||goal.private)return goal?'private':'none';
   const stuck=goal.grapes.map(key=>data.done.includes(key));
   return {name:goal.name,done:stuck.filter(Boolean).length,total:stuck.length,stuck};
  });
 };
 const close=()=>{
  const back=detail?`[data-goal-action="detail"][data-goal="${detail}"]`:draft?.id?`[data-goal-action="edit"][data-goal="${draft.id}"]`:'[data-goal-action="custom"]';
  draft=detail=null;paint();focus(back);
 };
 // Coming back from a step page with the browser's back button must show the new grapes.
 window.addEventListener('pageshow',ev=>{if(ev.persisted&&root.isConnected){data=place(withDefault(loadGrapes(storage())));paint();}});
 root.addEventListener('change',ev=>{
  const box=ev.target.closest('[data-public]');
  if(!box)return;
  const id=box.dataset.public,goals=data.goals.map(goal=>{
   if(goal.id!==id)return goal;
   const {private:_,...rest}=goal;
   return box.checked?rest:{...rest,private:true};
  });
  if(keep({...data,goals}))paint();else box.checked=!box.checked;
  focus(`[data-public="${id}"]`);
 });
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
  if(action==='custom'){draft={...emptyDraft(),team:control.dataset.team};paint();return focus('.goal-name input');}
  if(action==='detail'){detail=id;paint();return;}
  if(action==='edit'){
   const goal=data.goals.find(item=>item.id===id);
   draft={id,name:goal.name,grapes:new Set(goal.grapes)};
   paint();return focus('.goal-name input');
  }
  if(action==='remove'){
   const goal=data.goals.find(item=>item.id===id);
   if(!window.confirm(`‘${goal.name}’ 포도를 삭제할까요? 붙인 포도알 기록은 남아요.`))return;
   if(keep(removeGoal(data,id))){draft=null;paint();focus('[data-goal-select=""] .dropdown-trigger');}
  }
 });
 root.addEventListener('input',ev=>{
  if(!draft)return;
  if(ev.target.matches('.goal-name input'))draft.name=ev.target.value;
 });
 // Picking a goal fills that card with it; the stickers already earned stay.
 const pickGoal=(id,value,team)=>{
  const template=TEMPLATES[Number(value)],goal=data.goals.find(item=>item.id===id);
  if(!template)return;
  // Grapes chosen by hand are lost on a switch, so ask first. A ready goal can be picked again.
  const edited=goal&&!TEMPLATES.some(item=>item.name===goal.name&&item.grapes.length===goal.grapes.length&&item.grapes.every(key=>goal.grapes.includes(key)));
  if(edited&&!window.confirm(`‘${goal.name}’ 다발을 다른 목표로 바꿀까요? 붙인 포도알 기록은 남아요.`))return paint();
  if(!keep(saveGoal(data,{id:goal?.id,team,...template})))return paint();
  draft=null;paint();
  focus(`[data-goal-select="${goal?goal.id:data.goals.at(-1).id}"] .dropdown-trigger`);
 };
 const field=dropdown=>dropdown.querySelector('.dropdown-trigger');
 const choices=dropdown=>[...dropdown.querySelectorAll('[role="option"]:not([aria-disabled])')];
 const openMenu=(dropdown,open)=>{
  dropdown.querySelector('.dropdown-menu').hidden=!open;
  field(dropdown).setAttribute('aria-expanded',String(open));
  if(open)(dropdown.querySelector('[aria-selected="true"]')||choices(dropdown)[0]).focus({preventScroll:true});
 };
 const choose=(dropdown,option)=>{
  if(option.getAttribute('aria-disabled'))return;
  openMenu(dropdown,false);
  if(option.getAttribute('aria-selected')==='true')return field(dropdown).focus({preventScroll:true});
  pickGoal(dropdown.dataset.goalSelect,option.dataset.value,dropdown.dataset.team);
 };
 root.addEventListener('click',ev=>{
  const dropdown=ev.target.closest('.dropdown');
  if(!dropdown)return;
  const option=ev.target.closest('[role="option"]');
  if(option)return choose(dropdown,option);
  if(ev.target.closest('.dropdown-trigger'))openMenu(dropdown,dropdown.querySelector('.dropdown-menu').hidden);
 });
 root.addEventListener('keydown',ev=>{
  const dropdown=ev.target.closest('.dropdown');
  if(!dropdown)return;
  const open=!dropdown.querySelector('.dropdown-menu').hidden;
  if(!open){
   if(ev.key==='ArrowDown'||ev.key==='ArrowUp'){ev.preventDefault();openMenu(dropdown,true);}
   return;
  }
  if(ev.key==='Escape'){ev.preventDefault();openMenu(dropdown,false);return field(dropdown).focus({preventScroll:true});}
  const option=ev.target.closest('[role="option"]');
  if((ev.key==='Enter'||ev.key===' ')&&option){ev.preventDefault();return choose(dropdown,option);}
  const list=choices(dropdown),at=list.indexOf(option);
  const next={ArrowDown:Math.min(at+1,list.length-1),ArrowUp:Math.max(at-1,0),Home:0,End:list.length-1}[ev.key];
  if(next===undefined)return;
  ev.preventDefault();list[next].focus();
 });
 // Leaving the dropdown closes it. Keeping the focus on mousedown stops the field from closing and reopening.
 root.addEventListener('mousedown',ev=>{if(ev.target.closest('.dropdown-trigger'))ev.preventDefault();});
 root.addEventListener('focusout',ev=>{
  const dropdown=ev.target.closest('.dropdown');
  if(dropdown&&dropdown.isConnected&&!dropdown.contains(ev.relatedTarget)&&!dropdown.querySelector('.dropdown-menu').hidden)openMenu(dropdown,false);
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
  if(keep(saveGoal(data,{...draft,name:draft.name.trim()||'내 목표',grapes:[...draft.grapes]}))){draft=null;paint();focus(`[data-goal-select="${id||data.goals.at(-1).id}"] .dropdown-trigger`);}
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
