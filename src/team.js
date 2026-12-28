// The classmates' part of the 목표 screen. Policy: docs/prd.md 1장 ‘팀’.
// Real teams need member accounts. Until then there are none, except the sample below on a local preview.
// A team is {id,name,status:'member'|'pending',members:[{nickname,card:{name,days:['YYYY-MM-DD']}}]}.
// card is the member's diary card: a class sees one card per person.
// The leader wears a crown: mineLeader on a team means I lead it (the owner makes every class, so I do);
// leader: true on a member marks the leader when it is someone else.
import {addDays,dateKey} from './deadline.js';

const escape=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

// A sample member's card: the days (counted back from today) that have a sticker, so it always looks current.
// page: what the member put on today's page, {stickers:[{s,x,y}]} (only for members who stuck one today).
const card=(name,back,page,app)=>({name,days:back.map(n=>addDays(new Date(),-n)),entries:page?{[dateKey(new Date())]:page}:{},...(app?{app}:{})});
const SAMPLE_TEAMS=[
 // The one test team for UI/UX testing (owner's order, 2026-12-21): I am 강지원, the leader.
 {id:'sample-appmoa',name:'Jarviscraft테스트팀',status:'member',mineLeader:true,deadline:addDays(new Date(),30),members:[
  {nickname:'아이언맨',card:card('Android 모바일 앱 출시하기',[0,1,2,4,5,9,12,15,16,20],{stickers:[{s:'⭐',x:24,y:30},{s:'🚀',x:68,y:38},{s:'✅',x:44,y:64}]},{name:'Jarviscraft 스토어',link:'https://example.com'})},
  {nickname:'캡틴 아메리카',card:card('웹사이트 완성하기',[1,2,3,7,8,14])},
  {nickname:'토르',card:card('상품 상세 페이지 만들기',[0,1,2,3,4,5,6,7,8,9,10,11,12,13],{stickers:[{s:'🔥',x:30,y:34},{s:'💪',x:62,y:52},{s:'🎉',x:78,y:24},{s:'💡',x:22,y:66}]})},
  {nickname:'헐크',card:card('iOS 모바일 앱 출시하기',[3,10,17],null,{name:'헐크 가계부'})},
  {nickname:'블랙 위도우',card:card('Android 모바일 앱 출시하기',[0,1,3,4,5,6,8,9,11,13,14,18,19],{stickers:[{s:'📌',x:50,y:40},{s:'☕',x:26,y:62}]})},
  {nickname:'호크아이',card:card('웹사이트 완성하기',[6])}
 ]}
];
export const teamsFor=()=>SAMPLE_TEAMS;
const message=text=>`<p class="team-message">${text}</p>`;

// Leaving a class waits for the leader's approval (docs/prd.md ‘팀 탈퇴 승인제’). Without accounts nothing is
// sent to anyone: the preview only remembers in this browser what was asked and answered.
// mine: classes I asked to leave. approved, rejected: teammates’ requests answered, as ‘<class>:<n>’.
// disband: class → the day it closes. seen: closed classes whose notice was read. due: class → its one
// deadline, the same for everyone in it; ‘’ means the leader took it off.
export const LEAVE_KEY='jarvis-team-leave';
export function loadLeave(storage){
 const list=value=>Array.isArray(value)?value.map(String):[];
 const map=value=>value&&typeof value==='object'?{...value}:{};
 let saved={};
 try{saved=JSON.parse(storage.getItem(LEAVE_KEY)||'{}')||{};}catch{}
 return {mine:list(saved.mine),approved:list(saved.approved),rejected:list(saved.rejected),seen:list(saved.seen),disband:map(saved.disband),due:map(saved.due)};
}
// A class closes a week after the leader asks, so the others can finish up.
export const DISBAND_DAYS=7;
export const disbandDay=(team,state)=>state.disband[team.id]||team.disbandedOn||'';
export const isDisbanded=(team,state,today)=>{const day=disbandDay(team,state);return Boolean(day)&&day<=dateKey(today);};
export const dueFor=(state,team)=>state.due[team.id]??team.deadline??'';
export function saveLeave(storage,leave){
 try{storage.setItem(LEAVE_KEY,JSON.stringify(leave));return true;}catch{return false;}
}

// Carbon content switcher: the same content seen another way (another class).
// items are {id,name,after}; the chosen one is marked, and attr names the data attribute the click reads.
// after is html put inside the same tab box right after that item's button (the class deadline).
// With only one tab there is nothing to switch to: it is marked, but cannot be pressed and does not react to the pointer.
export const switcher=(label,items,active,attr)=>`<div class="team-tabs" role="group" aria-label="${escape(label)}">${items.map(item=>`<button type="button" ${attr}="${escape(item.id)}" aria-pressed="${item.id===active}"${items.length===1?' class="is-single" tabindex="-1" aria-disabled="true"':''}>${escape(item.name)}</button>${item.after||''}`).join('')}</div>`;

export const pendingMessage=()=>message('승인을 기다리고 있어요. 승인되면 이 반의 다이어리를 볼 수 있어요.');

// Whose card it is, on the top line of every card: the leader's crown comes first, then the avatar and the name.
// Everyone's card looks the same; only mine (purple border) and the leader's (crown) are marked.
const crown='<svg class="team-crown" viewBox="0 0 32 32" role="img" aria-label="팀장"><path d="M4 9l6 6 6-9 6 9 6-6-2 13H6zM6 24h20v3H6z"/></svg>';
export const ownerMarkup=({name,avatar=[...name][0],leader=false})=>`<span class="team-member">${leader?crown:''}<span class="team-avatar" aria-hidden="true">${escape(avatar)}</span><span>${escape(name)}</span></span>`;

// The teammates of one class: their cards go in the same list as mine, and a note when there are none to show.
// card({mark,item,id}) draws one card with the same parts as mine; id names the card.
// mine: whether my card is shown to this class ('ok' or 'private'). Seeing others needs my own card shown.
// A teammate whose leaving was approved is gone; the leader of the class answers the requests still open.
// The orders the teammates can be put in: most or fewest stickers (kinds), or by name (Korean alphabet) up or down.
export const SORTS=[['count-desc','스티커 많은순'],['count-asc','스티커 적은순'],['name-asc','이름 순 (ㄱ-ㅎ)'],['name-desc','이름 역순 (ㅎ-ㄱ)']];
const byName=(a,b)=>a.member.nickname.localeCompare(b.member.nickname,'ko');
const COMPARE={'count-desc':(a,b)=>b.count-a.count,'count-asc':(a,b)=>a.count-b.count,'name-asc':byName,'name-desc':(a,b)=>byName(b,a)};
// The sort order list: a Carbon dropdown (a field with a chevron that opens a list of options). Keys and clicks are in grapes.js.
const chevron='<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 11 3 6l.7-.7L8 9.6l4.3-4.3.7.7z"/></svg>';
const tick='<svg class="cds-dropdown-check" viewBox="0 0 32 32" aria-hidden="true"><path d="M13 24l-9-9 1.414-1.414L13 21.171 26.586 7.586 28 9 13 24z"/></svg>';
export const sortMarkup=(order,sorts=SORTS)=>{
 const now=sorts.find(([value])=>value===order)||sorts[0];
 return `<div class="team-sort"><span id="team-sort-label">정렬 순서</span><div class="cds-dropdown" data-dropdown="team-sort"><button type="button" class="cds-dropdown-field" id="team-sort-field" role="combobox" aria-haspopup="listbox" aria-expanded="false" aria-controls="team-sort-list" aria-labelledby="team-sort-label team-sort-field"><span>${now[1]}</span>${chevron}</button><ul class="cds-dropdown-list" id="team-sort-list" role="listbox" aria-labelledby="team-sort-label" hidden>${sorts.map(([value,name])=>`<li role="option" id="team-sort-${value}" data-value="${value}" aria-selected="${value===now[0]}">${name}${value===now[0]?tick:''}</li>`).join('')}</ul></div></div>`;
};
export function membersMarkup(team,{mine,card,leave,today=new Date(),order='count-desc'}){
 if(mine==='private')return {cards:'',note:message('이 반에 내 다이어리를 공개하면 친구들의 다이어리를 볼 수 있어요.')};
 // Ties keep the order the class has; the key stays the member's own place in it.
 const sorted=team.members.map((member,i)=>({member,i,count:new Set(member.card.days).size})).sort((a,b)=>(COMPARE[order]||COMPARE['count-desc'])(a,b)||a.i-b.i);
 const cards=sorted.map(({member,i})=>{
  const key=`${team.id}:${i}`;
  if(leave?.approved.includes(key))return '';
  const asks=team.mineLeader&&member.leaving&&!leave?.rejected.includes(key);
  const review=asks?`<button type="button" class="btn secondary leave-review" data-goal-action="review" data-member-key="${escape(key)}" aria-haspopup="dialog">탈퇴 신청 확인</button>`:'';
  return card({mark:`<div class="grape-mark">${ownerMarkup({name:member.nickname,leader:member.leader})}${review}</div>`,item:member.card,id:`member:${key}`});
 }).join('');
 return {cards,note:cards?'':message('아직 팀원이 없어요.')};
}
