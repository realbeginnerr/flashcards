import {loadingMarkup} from './loading.js';
// Account button in the nav, like most websites: 로그인 text when logged out; the profile picture
// (or a default placeholder picture) when logged in. The last known state is cached so every page can
// show it right away without loading the login SDK; loadAccount() then confirms it in the background.
const ACCOUNT_KEY='jarvist-header-account';
const placeholderAvatar='<svg class="header-avatar-placeholder" viewBox="0 0 32 32" aria-hidden="true"><rect class="avatar-bg" width="32" height="32"/><circle class="avatar-person" cx="16" cy="12.5" r="5.5"/><path class="avatar-person" d="M4 32c0-7 5.4-11.5 12-11.5S28 25 28 32z"/></svg>';
const safePhoto=url=>typeof url==='string'&&/^https:\/\//.test(url)?url:'';
export function renderHeaderAccount(document,account){
 const link=document.querySelector('.header-login');if(!link)return;
 if(!account){link.classList.remove('header-avatar');link.removeAttribute('aria-label');link.textContent='로그인';return;}
 link.classList.add('header-avatar');
 link.setAttribute('aria-label',account.isAdmin?'관리자 계정':'내 계정');
 link.textContent='';
 const photo=safePhoto(account.photoURL);
 if(!photo){link.insertAdjacentHTML('beforeend',placeholderAvatar);return;}
 const img=document.createElement('img');img.src=photo;img.alt='';img.width=32;img.height=32;img.referrerPolicy='no-referrer';
 img.addEventListener('error',()=>{img.remove();link.insertAdjacentHTML('beforeend',placeholderAvatar);},{once:true});
 link.append(img);
}
export function setHeaderAccount(document,window,account){
 const value=account?{photoURL:safePhoto(account.photoURL),isAdmin:Boolean(account.isAdmin)}:null;
 try{if(value)window.localStorage.setItem(ACCOUNT_KEY,JSON.stringify(value));else window.localStorage.removeItem(ACCOUNT_KEY);}catch{}
 renderHeaderAccount(document,value);
}
function cachedAccount(window){
 try{const value=JSON.parse(window.localStorage.getItem(ACCOUNT_KEY)||'null');return value&&typeof value==='object'?{photoURL:safePhoto(value.photoURL),isAdmin:value.isAdmin===true}:null;}catch{return null;}
}
export function initHeader({document,window,getTerms,loadTerms,e,bilingual,loadAccount}){
 if(document.querySelector('.header-search'))return;
 const cached=cachedAccount(window);
 renderHeaderAccount(document,cached);
 if(cached&&loadAccount)window.setTimeout(()=>{loadAccount().then(account=>setHeaderAccount(document,window,account)).catch(()=>{});},1500);
async function updateHomeSearch(){
 const input=document.querySelector('#home-term-search'),results=document.querySelector('#home-search-results'),status=document.querySelector('#home-search-status');
 if(!input||!results)return;
 const query=input.value.trim().normalize('NFKC').toLocaleLowerCase();
 const panel=document.querySelector('#header-search-panel');
 panel.hidden=!query;input.setAttribute('aria-expanded',String(Boolean(query)));
 if(!query){results.innerHTML='';status.textContent='';return;}
 let terms=getTerms();
 if(!terms){
  results.innerHTML='';status.innerHTML=loadingMarkup('단어를 불러오는 중이에요.');
  try{terms=await loadTerms();}
  catch{if(!panel.hidden&&input.value.trim().normalize('NFKC').toLocaleLowerCase()===query)status.textContent='단어를 불러오지 못했어요. 다시 검색해주세요.';return;}
  if(panel.hidden||input.value.trim().normalize('NFKC').toLocaleLowerCase()!==query)return;
 }
 const found=terms.filter(term=>[term.term,term.englishTerm,term.synonyms].some(value=>String(value||'').normalize('NFKC').toLocaleLowerCase().includes(query)));
 status.textContent=found.length?`${found.length}개의 단어를 찾았어요.`:'검색 결과가 없어요. 다른 단어로 검색해보세요.';
 results.innerHTML=found.map(term=>`<a class="home-search-result" href="./#/term/${encodeURIComponent(term.id)}" target="_blank" rel="noopener noreferrer" aria-label="${e(term.term)} 뜻 보기 (새 창)"><span class="search-term">${e(term.term)}</span>${bilingual(term)?`<span class="search-english">${e(bilingual(term))}</span>`:''}<span class="search-open" aria-hidden="true">↗</span></a>`).join('');
}
const headerSearch=document.querySelector('.header-login');
headerSearch.insertAdjacentHTML('beforebegin',`<div class="header-search"><button class="header-search-toggle" type="button" aria-label="단어 검색 열기" aria-controls="home-search-form" aria-expanded="false"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></svg></button><div class="header-search-sheet"><button class="header-search-back" type="button" aria-label="검색 닫기"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button><form id="home-search-form" role="search" aria-label="단어 검색"><label class="sr-only" for="home-term-search">저장된 단어 검색</label><input id="home-term-search" type="search" placeholder="검색어를 입력해주세요" autocomplete="off" aria-controls="header-search-panel" aria-expanded="false"><button type="submit" aria-label="단어 검색"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></svg></button></form><section id="header-search-panel" class="header-search-panel" aria-label="단어 검색 결과" hidden><p id="home-search-status" role="status"></p><div id="home-search-results"></div></section></div></div>`);
document.querySelector('#home-term-search').addEventListener('input',updateHomeSearch);
document.querySelector('#home-term-search').addEventListener('focus',updateHomeSearch);
document.querySelector('#home-search-form').addEventListener('submit',ev=>{ev.preventDefault();updateHomeSearch();});
function closeHeaderSearch(){document.documentElement.classList.remove('header-search-active');document.querySelector('#header-search-panel').hidden=true;document.querySelector('#home-term-search').setAttribute('aria-expanded','false');document.querySelector('.header-search').classList.remove('is-open');document.querySelector('.header-search-toggle').setAttribute('aria-expanded','false');}
document.addEventListener('click',ev=>{if(!ev.target.closest('.header-search'))closeHeaderSearch();});
document.querySelector('.header-search-toggle').addEventListener('click',()=>{const wrapper=document.querySelector('.header-search'),toggle=wrapper.querySelector('.header-search-toggle');if(wrapper.classList.contains('is-open')){closeHeaderSearch();return;}wrapper.classList.add('is-open');document.documentElement.classList.add('header-search-active');toggle.setAttribute('aria-expanded','true');wrapper.querySelector('input').focus();});
document.querySelector('.header-search').addEventListener('keydown',ev=>{if(ev.key==='Escape'){closeHeaderSearch();document.querySelector(window.matchMedia('(max-width:760px)').matches?'.header-search-toggle':'#home-term-search').focus();closeHeaderSearch();}});
document.querySelector('.header-search-back').addEventListener('click',()=>{closeHeaderSearch();document.querySelector('.header-search-toggle').focus();});
document.querySelector('.header-search').addEventListener('focusout',ev=>{if(!ev.currentTarget.contains(ev.relatedTarget))closeHeaderSearch();});

}
