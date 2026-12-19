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
// Which page a search comes from: its group is listed first on the results screen.
const searchFrom=hash=>{
 if(hash.startsWith('#/search'))return new URLSearchParams(hash.split('?')[1]||'').get('from')||'goal';
 if(hash.startsWith('#/goal'))return 'goal';
 return hash.startsWith('#/study')||hash.startsWith('#/term')?'study':'guide';
};
// navigate: how to reach the results screen. Pages outside the app (the step pages) load the app.
export function initHeader({document,window,loadAccount,navigate=hash=>window.location.assign('./'+hash)}){
 if(document.querySelector('.header-search'))return;
 const cached=cachedAccount(window);
 renderHeaderAccount(document,cached);
 if(cached&&loadAccount)window.setTimeout(()=>{loadAccount().then(account=>setHeaderAccount(document,window,account)).catch(()=>{});},1500);
const headerSearch=document.querySelector('.header-login');
headerSearch.insertAdjacentHTML('beforebegin',`<div class="header-search"><button class="header-search-toggle" type="button" aria-label="검색 열기" aria-controls="home-search-form" aria-expanded="false"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></svg></button><div class="header-search-sheet"><button class="header-search-back" type="button" aria-label="검색 닫기"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button><form id="home-search-form" role="search" aria-label="사이트 검색"><label class="sr-only" for="home-term-search">팀원, 가이드, 단어 검색</label><input id="home-term-search" type="search" placeholder="팀원, 가이드, 단어 검색" autocomplete="off"><button type="submit" aria-label="검색"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></svg></button></form></div></div>`);
// Submitting opens the results screen; an empty search stays where it is.
document.querySelector('#home-search-form').addEventListener('submit',ev=>{
 ev.preventDefault();
 const query=document.querySelector('#home-term-search').value.trim();
 if(!query)return;
 closeHeaderSearch();
 navigate(`#/search?q=${encodeURIComponent(query)}&from=${searchFrom(window.location.hash)}`);
});
function closeHeaderSearch(){document.documentElement.classList.remove('header-search-active');document.querySelector('.header-search').classList.remove('is-open');document.querySelector('.header-search-toggle').setAttribute('aria-expanded','false');}
document.addEventListener('click',ev=>{if(!ev.target.closest('.header-search'))closeHeaderSearch();});
document.querySelector('.header-search-toggle').addEventListener('click',()=>{const wrapper=document.querySelector('.header-search'),toggle=wrapper.querySelector('.header-search-toggle');if(wrapper.classList.contains('is-open')){closeHeaderSearch();return;}wrapper.classList.add('is-open');document.documentElement.classList.add('header-search-active');toggle.setAttribute('aria-expanded','true');wrapper.querySelector('input').focus();});
document.querySelector('.header-search').addEventListener('keydown',ev=>{if(ev.key==='Escape'){closeHeaderSearch();document.querySelector(window.matchMedia('(max-width:760px)').matches?'.header-search-toggle':'#home-term-search').focus();closeHeaderSearch();}});
document.querySelector('.header-search-back').addEventListener('click',()=>{closeHeaderSearch();document.querySelector('.header-search-toggle').focus();});
document.querySelector('.header-search').addEventListener('focusout',ev=>{if(!ev.currentTarget.contains(ev.relatedTarget))closeHeaderSearch();});

}
