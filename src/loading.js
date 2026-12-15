// Loading components. Rules: docs/prd.md section 10.
// skeletonCardsMarkup: a card or list screen is loading. loadingMarkup: any other wait.
// Skeleton cards have the same box as the guide cards, so the screen does not jump when data arrives.
export function skeletonCardsMarkup(count){
 const card='<li><div class="card ai-task-card skeleton-card"><span class="skeleton skeleton-icon"></span><span class="skeleton skeleton-title"></span><span class="skeleton skeleton-line"></span></div></li>';
 return `<ul class="ai-task-grid skeleton-grid" aria-hidden="true">${card.repeat(count)}</ul>`;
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
