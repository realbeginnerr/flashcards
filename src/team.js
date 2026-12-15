// The classmates' part of the 목표 screen. Policy: docs/prd.md 1장 ‘팀’.
// Real teams need member accounts. Until then there are none, except the sample below on a local preview.
// A team is {id,name,status:'member'|'pending',members:[{nickname,card:{name,done,total}}]}.
// card is the member's main card: a class sees one card per person.
// The leader wears a crown: mineLeader on a team means I lead it (the owner makes every class, so I do);
// leader: true on a member marks the leader when it is someone else.
const escape=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

const card=(name,done,total)=>({name,done,total});
const SAMPLE_TEAMS=[
 {id:'sample-mon',name:'월요일 반',status:'member',mineLeader:true,members:[
  {nickname:'보라돌이',card:card('Android 모바일 앱 출시하기',7,18)},
  {nickname:'새싹',card:card('웹사이트 완성하기',5,12)},
  {nickname:'코딩곰',card:card('상품 상세 페이지 만들기',7,7)}
 ]},
 {id:'sample-thu',name:'목요일 반',status:'member',mineLeader:true,members:[
  {nickname:'달팽이',card:card('iOS 모바일 앱 출시하기',3,18)}
 ]},
 {id:'sample-weekend',name:'주말 반',status:'pending',members:[]}
];
export const teamsFor=hostname=>['localhost','127.0.0.1'].includes(hostname)?SAMPLE_TEAMS:[];
const message=text=>`<p class="team-message">${text}</p>`;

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
export function membersMarkup(team,{mine,card}){
 if(mine==='private')return {cards:'',note:message('이 반에 내 카드를 공개하면 친구들의 포도를 볼 수 있어요.')};
 if(!team.members.length)return {cards:'',note:message('아직 팀원이 없어요.')};
 return {cards:team.members.map((member,i)=>card({mark:`<div class="grape-mark">${ownerMarkup({name:member.nickname,leader:member.leader})}</div>`,item:member.card,id:`member:${team.id}:${i}`})).join(''),note:''};
}
