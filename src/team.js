// ‘우리 팀원들의 포도’: one tab per class (team). Policy: docs/prd.md 1장 ‘팀’.
// Real teams need member accounts. Until then there are none, except the sample below on a local preview.
// A team is {id,name,status:'member'|'pending',members:[{nickname,card:{name,done,total}}]}.
// card is the member's main card: a class sees one card per person.
const escape=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

const card=(name,done,total)=>({name,done,total});
const SAMPLE_TEAMS=[
 {id:'sample-mon',name:'월요일 반',status:'member',members:[
  {nickname:'보라돌이',card:card('Android 모바일 앱 출시하기',7,18)},
  {nickname:'새싹',card:card('웹사이트 완성하기',5,12)},
  {nickname:'코딩곰',card:card('상품 상세 페이지 만들기',7,7)}
 ]},
 {id:'sample-thu',name:'목요일 반',status:'member',members:[
  {nickname:'달팽이',card:card('iOS 모바일 앱 출시하기',3,18)}
 ]},
 {id:'sample-weekend',name:'주말 반',status:'pending',members:[]}
];
export const teamsFor=hostname=>['localhost','127.0.0.1'].includes(hostname)?SAMPLE_TEAMS:[];
const message=text=>`<p class="team-message">${text}</p>`;
// stuck says which grapes are on; without it (teammates) the first `done` ones are.
function memberCard(member,cluster){
 const item=member.card;
 return `<li class="card grape-bunch team-card"><div class="team-head"><h3 class="team-goal">${escape(item.name)}</h3><div class="team-member"><span class="team-avatar" aria-hidden="true">${escape([...member.nickname][0])}</span><span>${escape(member.nickname)}</span></div></div>${cluster(item.done,item.total,item.stuck)}<p class="grape-count">${item.done} / ${item.total}</p></li>`;
}
function panel(team,shows,cluster,rows){
 if(team.status==='pending')return message('승인을 기다리고 있어요. 승인되면 이 반의 포도를 볼 수 있어요.');
 // Seeing others needs your own main card shown to this class.
 const mine=shows(team.id);
 if(mine==='none')return message('이 반에 속한 내 카드가 아직 없어요. <a href="#/goal">내 목표</a>에서 이 반의 목표를 고르면 친구들의 포도를 볼 수 있어요.');
 if(mine==='private')return message('이 반에 내 카드를 공개하면 친구들의 포도를 볼 수 있어요.');
 // My own card always leads.
 const cards=[{nickname:'나',card:mine},...team.members].map(member=>memberCard(member,cluster)).join('');
 return `<ul class="grape-bunches team-cards" style="--grape-rows:${rows}">${cards}</ul>${team.members.length?'':message('아직 팀원이 없어요.')}`;
}

// Returns a function that redraws the section; it takes what the visitor shows a class:
// their card {name,done,total,stuck} when public, else 'private' or 'none'.
export function mountTeamSection(root,{teams,cluster,rows}){
 let active,shows=()=>'none';
 const paint=()=>{
  const heading='<h2 id="team-title">우리 팀원들의 포도</h2>';
  // Open on a class that has my card, so it is there to see.
  active??=(teams.find(item=>item.status==='member'&&shows(item.id)!=='none')||teams[0])?.id;
  const team=teams.find(item=>item.id===active);
  if(!team){root.innerHTML=heading+message('초대 링크로 들어와 승인되면 우리 반의 포도를 볼 수 있어요.');return;}
  const tabs=teams.map(item=>`<button type="button" role="tab" id="tab-${item.id}" data-team-tab="${item.id}" aria-selected="${item.id===active}" aria-controls="team-panel" tabindex="${item.id===active?0:-1}">${escape(item.name)}</button>`).join('');
  const note=item=>item.id.startsWith('sample-')?'<p class="team-sample">예시 화면이에요. 내 컴퓨터 미리보기에서만 보여요.</p>':'';
  root.innerHTML=`${heading}${note(team)}<div class="team-tabs" role="tablist" aria-label="반 선택">${tabs}</div><div id="team-panel" role="tabpanel" aria-labelledby="tab-${team.id}">${panel(team,shows,cluster,rows)}</div>`;
 };
 const select=id=>{active=id;paint();root.querySelector(`[data-team-tab="${id}"]`).focus({preventScroll:true});};
 root.addEventListener('click',ev=>{
  const tab=ev.target.closest('[data-team-tab]');
  if(tab)select(tab.dataset.teamTab);
 });
 root.addEventListener('keydown',ev=>{
  const tab=ev.target.closest('[data-team-tab]'),step={ArrowLeft:-1,ArrowRight:1}[ev.key];
  if(!tab||!step)return;
  ev.preventDefault();
  const at=teams.findIndex(item=>item.id===active);
  select(teams[(at+step+teams.length)%teams.length].id);
 });
 return next=>{shows=next;paint();};
}
