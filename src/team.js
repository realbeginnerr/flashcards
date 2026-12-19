// The classmates' part of the 목표 screen. Policy: docs/prd.md 1장 ‘팀’.
// Real teams need member accounts. Until then there are none, except the sample below on a local preview.
// A team is {id,name,status:'member'|'pending',members:[{nickname,card:{name,done,total}}]}.
// card is the member's main card: a class sees one card per person.
// The leader wears a crown: mineLeader on a team means I lead it (the owner makes every class, so I do);
// leader: true on a member marks the leader when it is someone else.
import {addDays,dateKey,dueButton} from './deadline.js';

const escape=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

const card=(name,done,total)=>({name,done,total});
const SAMPLE_TEAMS=[
 {id:'sample-mon',name:'월요일 반',status:'member',mineLeader:true,deadline:addDays(new Date(),30),members:[
  {nickname:'보라돌이',card:card('Android 모바일 앱 출시하기',7,18)},
  {nickname:'새싹',card:card('웹사이트 완성하기',5,12),leaving:true},
  {nickname:'코딩곰',card:card('상품 상세 페이지 만들기',7,7)}
 ]},
 // In this class I am a member: leaving and a deadline I can only look at.
 {id:'sample-thu',name:'목요일 반',status:'member',deadline:addDays(new Date(),30),members:[
  {nickname:'달팽이',leader:true,card:card('iOS 모바일 앱 출시하기',3,18)}
 ]},
 // A class that has already closed: my card of it is under ‘기타’.
 {id:'sample-old',name:'화요일 반',status:'member',disbandedOn:addDays(new Date(),-1),members:[]},
 {id:'sample-weekend',name:'주말 반',status:'pending',members:[]}
];
export const teamsFor=hostname=>['localhost','127.0.0.1'].includes(hostname)?SAMPLE_TEAMS:[];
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
// items are {id,name}; the chosen one is marked, and attr names the data attribute the click reads.
export const switcher=(label,items,active,attr)=>`<div class="team-tabs" role="group" aria-label="${escape(label)}">${items.map(item=>`<button type="button" ${attr}="${escape(item.id)}" aria-pressed="${item.id===active}">${escape(item.name)}</button>`).join('')}</div>`;

export const sampleNote=team=>team.id.startsWith('sample-')?'<p class="team-sample">예시 화면이에요. 내 컴퓨터 미리보기에서만 보여요.</p>':'';
export const pendingMessage=()=>message('승인을 기다리고 있어요. 승인되면 이 반의 포도를 볼 수 있어요.');

// Whose card it is, on the top line of every card: the leader's crown comes first, then the avatar and the name.
// Everyone's card looks the same; only mine (purple border) and the leader's (crown) are marked.
const crown='<svg class="team-crown" viewBox="0 0 32 32" role="img" aria-label="팀장"><path d="M4 9l6 6 6-9 6 9 6-6-2 13H6zM6 24h20v3H6z"/></svg>';
export const ownerMarkup=({name,avatar=[...name][0],leader=false})=>`<span class="team-member">${leader?crown:''}<span class="team-avatar" aria-hidden="true">${escape(avatar)}</span><span>${escape(name)}</span></span>`;

// The teammates of one class: their cards go in the same list as mine, and a note when there are none to show.
// card({mark,item,id}) draws one card with the same parts as mine; id names it for the ‘더보기’ popup.
// mine: whether my card is shown to this class ('ok' or 'private'). Seeing others needs my own card shown.
// A teammate whose leaving was approved is gone; the leader of the class answers the requests still open.
export function membersMarkup(team,{mine,card,leave,today=new Date()}){
 if(mine==='private')return {cards:'',note:message('이 반에 내 카드를 공개하면 친구들의 포도를 볼 수 있어요.')};
 const cards=team.members.map((member,i)=>{
  const key=`${team.id}:${i}`;
  if(leave?.approved.includes(key))return '';
  const asks=team.mineLeader&&member.leaving&&!leave?.rejected.includes(key);
  const review=asks?`<button type="button" class="btn secondary leave-review" data-goal-action="review" data-member-key="${escape(key)}" aria-haspopup="dialog">탈퇴 신청 확인</button>`:'';
  const due=leave?dueButton(escape(key),dueFor(leave,team),today,{owner:escape(member.nickname),canSet:false}):'';
  return card({mark:`<div class="grape-mark">${ownerMarkup({name:member.nickname,leader:member.leader})}${due}${review}</div>`,item:member.card,id:`member:${key}`});
 }).join('');
 return {cards,note:cards?'':message('아직 팀원이 없어요.')};
}
