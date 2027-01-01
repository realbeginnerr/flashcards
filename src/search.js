// The search results screen (docs/prd.md 6장 ‘검색창 정책’): teammates, guides and words,
// shown as groups with a heading each, the group of the page the search came from first.
// Names are looked at first, then the text inside: a guide's step page, a word's meaning and questions.
import {skeletonResultsMarkup,watchSlowLoad} from './loading.js';
import {loadDiary} from './grapes.js';
import {isDisbanded,loadLeave,teamsFor} from './team.js';

export const SEARCH_LIMIT=5;
const normalize=value=>String(value||'').trim().normalize('NFKC').toLocaleLowerCase();
// Menu order: 목표, 가이드, 단어장.
// 학습 현황 is put away for now, so its group (teammates) is not shown in the results.
const PROGRESS_HIDDEN=true;
const GROUPS=[['goal','학습 현황'],['guide','학습 가이드'],['study','단어장']];

export function searchHash(query,from){return `#/search?q=${encodeURIComponent(query)}&from=${from}`;}
export function parseSearch(hash){
 const params=new URLSearchParams(hash.split('?')[1]||''),from=params.get('from');
 return {query:(params.get('q')||'').trim(),from:GROUPS.some(([id])=>id===from)?from:'goal'};
}

// A few words around the first match, so the reader sees why the row is there.
export function snippet(text,needle){
 const plain=String(text||'').normalize('NFKC').replace(/\s+/g,' ').trim(),at=plain.toLocaleLowerCase().indexOf(needle);
 if(at<0||!needle)return '';
 const start=Math.max(0,at-20),end=Math.min(plain.length,at+needle.length+40);
 return `${start?'…':''}${plain.slice(start,end)}${end<plain.length?'…':''}`;
}

const row=(e,href,title,detail,extra='',inside='')=>`<li><a class="home-search-result" href="${href}"${extra}><span class="search-term">${e(title)}</span>${detail?`<span class="search-english">${e(detail)}</span>`:''}<span class="search-open" aria-hidden="true">→</span>${inside?`<span class="search-snippet">${e(inside)}</span>`:''}</a></li>`;

export function mountSearch({root,window,query,from,guides,getTerms,loadTerms,e,bilingual,teams=teamsFor(window.location?.hostname),termText=term=>[term.definition,term.explanation,term.example].join(' '),loadGuideText}){
 const needle=normalize(query),open=new Set();
 const matches=(...values)=>values.some(value=>normalize(value).includes(needle));
 // A class shows its cards only to someone whose own card it can see.
 let privateTeams=new Set();
 try{privateTeams=new Set(loadDiary(window.localStorage).goals.filter(goal=>goal.private).map(goal=>goal.team));}catch{}
 const joined=teams.filter(team=>team.status==='member');
 let storage=null;try{storage=window.localStorage;}catch{}
 const state=loadLeave(storage),{approved}=state,running=joined.filter(team=>!isDisbanded(team,state,new Date()));
 const people=running.filter(team=>!privateTeams.has(team.id)).flatMap(team=>team.members.map((member,i)=>({team,member,i})))
  .filter(({team,member,i})=>!approved.includes(`${team.id}:${i}`)&&matches(member.nickname,member.card.name))
  .map(({team,member,i})=>row(e,`#/goal/${encodeURIComponent(team.id)}/${i}`,`${member.nickname} · ${team.name}`,`${member.card.name} ${member.card.done} / ${member.card.total}`));
 const hidden=running.filter(team=>privateTeams.has(team.id)).map(team=>`<p class="team-message">${e(team.name)}은 내 카드를 공개하면 찾을 수 있어요.</p>`).join('');
 // Guides that have a page come first; the rest are listed as not ready. A match by name comes before one in the text.
 let pages={};
 const guideRow=(guide,inside)=>guide.href?row(e,guide.href,guide.title,guide.description,/^https:/.test(guide.href)?' target="_blank" rel="noopener"':'',inside):`<li><span class="home-search-result is-disabled"><span class="search-term">${e(guide.title)}</span><span class="search-english">준비 중</span></span></li>`;
 const guideList=()=>{
  const named=guides.filter(guide=>matches(guide.title,guide.description)).sort((a,b)=>Number(Boolean(b.href))-Number(Boolean(a.href)));
  const inside=guides.filter(guide=>!named.includes(guide)).map(guide=>[guide,snippet(pages[guide.href],needle)]).filter(([,found])=>found);
  return [...named.map(guide=>guideRow(guide,'')),...inside.map(([guide,found])=>guideRow(guide,found))];
 };
 let terms=getTerms(),failed=false;
 const wordRow=(term,inside)=>row(e,`./#/term/${encodeURIComponent(term.id)}`,term.term,bilingual(term),` target="_blank" rel="noopener noreferrer" aria-label="${e(term.term)} 뜻 보기 (새 창)"`,inside);
 const words=()=>{
  const named=terms.filter(term=>matches(term.term,term.englishTerm,term.synonyms));
  const inside=terms.filter(term=>!named.includes(term)).map(term=>[term,snippet(termText(term),needle)]).filter(([,found])=>found);
  return [...named.map(term=>wordRow(term,'')),...inside.map(([term,found])=>wordRow(term,found))];
 };
 const box=root.ownerDocument.createElement('div');box.className='search-results';root.append(box);
 let wait='';
 const paint=()=>{
  const found=guideList(),wordList=terms?words():[];
  const lists={goal:PROGRESS_HIDDEN?[]:people,guide:found,study:wordList};
  const order=[...GROUPS.filter(([id])=>id===from),...GROUPS.filter(([id])=>id!==from)];
  const groups=order.map(([id,name])=>{
   const list=lists[id];
   const note=id==='goal'?(PROGRESS_HIDDEN?'':hidden):id!=='study'||terms?'':failed?'<p class="team-message" role="alert">단어를 불러오지 못했어요. 다시 검색해주세요.</p>':`<div role="status">${wait?'<p class="team-message">조금 오래 걸리고 있어요.</p>':'<span class="sr-only">단어를 불러오는 중이에요.</span>'}</div>${wait==='stuck'?'<button type="button" class="btn primary" data-action="reload">다시 시도</button>':''}${skeletonResultsMarkup(3)}`;
   if(!list.length&&!note)return '';
   const shown=open.has(id)?list:list.slice(0,SEARCH_LIMIT);
   return `<section class="search-group" data-group="${id}" aria-labelledby="search-${id}"><h2 class="ai-group-title" id="search-${id}">${name}${list.length?` <span class="muted">${list.length}</span>`:''}</h2>${list.length?`<ul class="search-list">${shown.join('')}</ul>`:''}${note}${list.length>shown.length?`<button type="button" class="btn secondary" data-search-more="${id}">${name} 더 보기</button>`:''}</section>`;
  }).join('');
  const total=lists.goal.length+found.length+wordList.length;
  const status=total?`${total}개를 찾았어요.`:terms||failed?'검색 결과가 없어요. 다른 단어로 검색해보세요.':'';
  box.innerHTML=`<p class="muted search-status" role="status">${status}</p>${groups}`;
 };
 box.addEventListener('click',ev=>{
  const more=ev.target.closest('[data-search-more]');
  if(!more)return;
  const id=more.dataset.searchMore;open.add(id);paint();
  // Focus moves to the first row that was just opened.
  box.querySelectorAll(`[data-group="${id}"] li`)[SEARCH_LIMIT]?.querySelector('a')?.focus({preventScroll:true});
 });
 paint();
 if(!terms){
  const more=step=>()=>{wait=step;paint();};
  const stop=watchSlowLoad({status:box,onSlow:more('slow'),onStuck:more('stuck')});
  loadTerms().then(list=>{terms=list;},()=>{failed=true;}).then(()=>{stop();if(box.isConnected)paint();});
 }
 // Without the page texts the guides are still found by name.
 loadGuideText?.().then(text=>{pages=text;if(box.isConnected)paint();},()=>{});
}
