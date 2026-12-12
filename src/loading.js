// Loading components. Rules: docs/prd.md section 10.
// skeletonCardsMarkup: a card or list screen is loading. loadingMarkup: any other wait.
// Skeleton cards have the same box as the guide cards, so the screen does not jump when data arrives.
export function skeletonCardsMarkup(count){
 const card='<li><div class="ai-task-card skeleton-card"><span class="skeleton skeleton-icon"></span><span class="skeleton skeleton-title"></span><span class="skeleton skeleton-line"></span></div></li>';
 return `<ul class="ai-task-grid skeleton-grid" aria-hidden="true">${card.repeat(count)}</ul>`;
}
// Elapsed time, not a predicted time, decides when to say more. Returns a function that stops watching.
export const SLOW_AFTER_MS=5000,FAIL_AFTER_MS=30000;
export function watchSlowLoad({status,onSlow}){
 const view=status.ownerDocument.defaultView;
 const timer=view.setTimeout(()=>{if(status.isConnected)onSlow();},SLOW_AFTER_MS);
 return ()=>view.clearTimeout(timer);
}
// A request that never answers would wait forever, so no answer within the limit counts as a failure.
// The original request is not cancelled; whatever it returns later is ignored.
export function withTimeout(request,ms=FAIL_AFTER_MS){
 let timer;
 const limit=new Promise((_,reject)=>{timer=setTimeout(()=>reject(new Error('응답이 없어 불러오지 못했어요.')),ms);});
 return Promise.race([request,limit]).finally(()=>clearTimeout(timer));
}
// Spinner with a short message. Put the result inside the element that announces status (role="status").
export function loadingMarkup(message){
 return `<span class="loading-box"><span class="spinner" aria-hidden="true"></span><span class="loading-text">${message}</span></span>`;
}
