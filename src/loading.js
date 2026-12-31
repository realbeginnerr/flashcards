// Loading components. Rules: docs/prd.md section 10.
// The skeletons have the same boxes as what is coming, so the screen does not jump when data arrives.
// skeletonWordsMarkup: 단어장. skeletonTermMarkup: one word's page. skeletonResultsMarkup: search rows.
// loadingMarkup: any other wait.
const bar=kind=>`<span class="skeleton skeleton-${kind}"></span>`;
export function skeletonWordsMarkup(count){
 const row=`<li class="word-row skeleton-row"><div class="word-text">${bar('tag')}${bar('title')}${bar('line')}${bar('line')}</div>${bar('check')}</li>`;
 return `<div class="skeleton-grid" aria-hidden="true"><div class="word-bar"><div class="word-filters">${bar('filter').repeat(3)}</div>${bar('filter')}</div><ul class="word-list">${row.repeat(count)}</ul></div>`;
}
export function skeletonTermMarkup(){
 return `<article class="flashcard back skeleton-grid" aria-hidden="true">${bar('tag')}${bar('title')}${bar('line')}${bar('media')}${bar('line').repeat(3)}</article>`;
}
export function skeletonResultsMarkup(count){
 const row=`<li><span class="home-search-result">${bar('line')}</span></li>`;
 return `<ul class="search-list skeleton-grid" aria-hidden="true">${row.repeat(count)}</ul>`;
}
// Elapsed time, not a predicted time, decides when to say more. Returns a function that stops watching.
export const SLOW_AFTER_MS=8000,STUCK_AFTER_MS=20000;
export function watchSlowLoad({status,onSlow,onStuck}){
 const view=status.ownerDocument.defaultView;
 const timers=[[onSlow,SLOW_AFTER_MS],[onStuck,STUCK_AFTER_MS]].map(([run,delay])=>view.setTimeout(()=>{if(status.isConnected)run();},delay));
 return ()=>timers.forEach(timer=>view.clearTimeout(timer));
}
// Spinner with a short message. Put the result inside the element that announces status (role="status").
export function loadingMarkup(message){
 return `<span class="loading-box"><span class="spinner" aria-hidden="true"></span><span class="loading-text">${message}</span></span>`;
}
